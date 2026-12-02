# AGENTS.md

Guia de referência para agentes de IA (OpenCode e afins) trabalharem neste repositório.
Mantenha este arquivo curto e atualizado: ele é lido automaticamente no início de cada sessão.

## Visão geral

Monorepo **sem workspaces npm** com dois serviços NestJS independentes, em ESM (`"type": "module"`):

| App            | Porta padrão | Responsabilidade                                              |
| -------------- | ------------ | ------------------------------------------------------------- |
| `apps/gateway` | 4001         | API gateway: expõe rotas, faz proxy e revoga tokens           |
| `apps/user`    | 4002         | Serviço de usuários: cadastro, login e emissão de JWT         |

`utils/` contém helpers compartilhados (`joinUrl`, classe `Requests`), sem build próprio.

### Fluxo principal

```
cliente -> gateway (4001) -> /auth/register -> user (4002) /user/register -> { id, email }
cliente -> gateway (4001) -> /auth/login -> user (4002) /user/login -> JWT
cliente -> gateway (4001) -> /auth/logout (AuthGuard + revogação local) -> 200
```

As rotas do gateway ficam centralizadas em `apps/gateway/routes.ts` (raiz do app,
fora de `src/`): `destiny` = URL do serviço interno, `gateway` = URL pública. Ao
criar uma rota nova, registre-a lá em vez de espalhar strings pelo código.

### Rotas

| Serviço | Método | Rota | Protegida |
| --- | --- | --- | --- |
| gateway | GET | `/health` | não |
| gateway | POST | `/auth/login` | não |
| gateway | POST | `/auth/register` | não |
| gateway | POST | `/auth/logout` | `AuthGuard` (Bearer), revoga localmente |
| user | POST | `/user/login` | não |
| user | POST | `/user/register` | não |

Contrato do cadastro: `POST /user/register` recebe `{ email, password }` e responde
`201 { id, email }`; `400` para corpo inválido, `409` para email já cadastrado e `422`
para senha fraca (lista de requisitos não atendidos). O gateway só repassa body e status.

## Comandos

Cada app tem seu próprio `package.json` e `node_modules`. Rode os comandos **dentro do app afetado**:

```bash
cd apps/user        # ou apps/gateway
npm install         # após alterar o package.json do app
npm run start:dev   # dev com watch
npm run build       # nest build
npm test            # vitest run
npm run test:watch
npm run lint        # oxlint --type-aware src/ test/
npm run format      # prettier
```

Sempre que alterar código, rode no app alterado: `npm run lint`, `npm test` e `npm run build`.
Não há script de teste na raiz que agregue os dois apps. Cada app tem seu próprio
`package-lock.json`: ao adicionar dependência, rode `npm install` no app afetado e versione o lock.

O `tsconfig.json` da raiz cobre apenas arquivos da raiz (`vitest.config.*`, `utils/`) e **exclui
`apps/`**: cada app tem seu próprio `tsconfig.json` e `node_modules`. Não inclua `apps/` no
tsconfig da raiz — isso coloca duas cópias do NestJS no mesmo programa e quebra os tipos
(ex.: `INestApplication` de um app não é atribuível ao do outro).

## Arquitetura

### `apps/gateway` (ports & adapters leve)

- `routes.ts` (raiz do app) -> mapa de rotas (`destiny`/`gateway`); importado como
  `../../../routes.js` a partir de `src/infra/auth/`.
- `src/main.ts` -> bootstrap, porta via `PORT` (fallback 4001); importa
  `./infra/gateway.module.js`.
- `src/domain/outbound-ports.ts` -> portas `TokenVerificator` e `RevokedTokenRepository`
  (abstratas) e o tipo `TokenPayload`.
- `src/application/logout.service.ts` -> `LogoutService`, revoga o token no repositório.
- `src/infra/token-verificator.service.ts` -> `TokenVerificatorService`, implementa
  `TokenVerificator` usando `JwtService.verify`.
- `src/infra/in-memory-token-repository.ts` -> `InMemoryTokenRepository`, guarda os `jti`
  revogados em memória e agenda a limpeza com `setTimeout` usando `exp`.
- `src/infra/auth/auth.guard.ts` -> `AuthGuard` (CanActivate): extrai o Bearer token, valida
  via `TokenVerificator`, rejeita token revogado e injeta o payload em `request.user`.
- `src/infra/gateway.module.ts` -> módulo raiz; registra `GatewayController`, `AuthController`,
  `HttpModule`, `JwtModule` (mesmo segredo do `user`), `AuthGuard`, `LogoutService` e os
  providers `TokenVerificator`/`RevokedTokenRepository`, além do `GatewayExceptionFilter`.
- `src/infra/gateway.controller.ts` -> `GET /health`.
- `src/infra/auth/auth.controller.ts` -> proxy de `/auth/login` e `/auth/register`;
  `/auth/logout` é protegido pelo `AuthGuard` e revoga o token localmente (não chama o `user`).
- `src/infra/gateway-exception.filter.ts` -> normaliza erros remotos
  (`{ statusCode, message }`) e `HttpException` para o mesmo formato de resposta, com
  `timestamp`.
- `src/mocks/` -> `MockRevokedTokenRepository` (usado nos testes).
- O gateway é **fino**: faz proxy do login/cadastro e mantém só a autenticação (validação +
  revogação de token). Separa porta (`domain/`) de adapter (`infra/`), com uma camada de
  aplicação mínima (`LogoutService`); o controller orquestra o proxy e o logout.

### `apps/user` (hexagonal / ports & adapters)

- `src/domain/` -> entidades (`user.ts`), erros de domínio (`errors.ts`), política de senha
  (`password-policy.ts`: 8–72 caracteres, maiúscula, minúscula, número e caractere especial)
  e portas abstratas (`outbound-ports.ts`: `UserRepository`, `TokenGenerator`,
  `PasswordHasher`).
- `src/application/` -> casos de uso de login (`login-user.service.ts` + spec) e cadastro
  (`create-user.service.ts` + spec). Depende apenas das portas do domínio, nunca de
  infraestrutura.
- `src/infra/` -> adapters: controller (login e cadastro), DTOs (`class-validator`), filtros
  (credenciais inválidas, email em uso, senha fraca), `TokenGeneratorService` (JWT via
  `JwtModule`), `BcryptPasswordHasher` (bcryptjs atrás da porta `PasswordHasher`),
  `user.module.ts`.
- `src/mocks/` -> implementações fake usadas no módulo e nos testes:
  `MockUserRepository` (persistência em memória, seed com bcrypt), `MockTokenGenerator`,
  `MockPasswordHasher`.
- `src/main.ts` -> habilita `ValidationPipe` global; porta via `PORT` (fallback 4002).

Regra: dependências apontam para dentro (`infra -> application -> domain`). Serviços de
aplicação não importam `@nestjs/*` de infraestrutura além de `@Injectable`, nem dependem do
algoritmo de hashing: usam a porta `PasswordHasher`. O campo `password` de `User` guarda
somente o hash.

O `user` **emite** o JWT; validação e revogação ficam no gateway.

### Testes

| Feature | Spec |
| --- | --- |
| Login (caso de uso) | `apps/user/src/application/login-user.service.spec.ts` |
| Cadastro (caso de uso) | `apps/user/src/application/create-user.service.spec.ts` |
| Contrato HTTP do `user` (login e cadastro) | `apps/user/src/infra/user.module.spec.ts` |
| Geração de token JWT | `apps/user/src/infra/token-generator.service.spec.ts` |
| Hash de senha (bcrypt) | `apps/user/src/infra/password-hasher.service.spec.ts` |
| Logout (gateway) | `apps/gateway/src/application/logout.service.spec.ts` |
| `AuthGuard` (Bearer, 401, payload, revogação) | `apps/gateway/src/infra/auth/auth.guard.spec.ts` |
| Health, proxy de login/cadastro e revogação no gateway | `apps/gateway/src/infra/gateway.module.spec.ts` |

## Convenções

- **ESM**: todo import relativo termina em `.js` (ex.: `./gateway.module.js`), mesmo em `.ts`.
- **TypeScript strict** (`tsconfig.json` de cada app), `target: ES2023`, `module: nodenext`.
- **Prettier**: `singleQuote: true`, `trailingComma: all`.
- **Lint**: oxlint com `typescript/no-floating-promises: error` — sempre `await` ou trate promises.
  `typescript/no-explicit-any` está desligado.
- **Erros**: no `user`, crie exceções de domínio em `domain/errors.ts` e trate com um
  `ExceptionFilter` específico (`@UseFilters`); no `gateway`, o `GatewayExceptionFilter`
  traduz erros remotos e `HttpException` para o mesmo formato. Não retorne erro manualmente.
- **Rotas protegidas**: use `@UseGuards(AuthGuard)`; o payload do token fica em
  `request.user` (tipo `AuthenticatedRequest`). Em assinaturas decoradas, importe tipos com
  `import type` — `isolatedModules` + `emitDecoratorMetadata` exigem isso.
- **Testes**: Vitest, arquivos `*.spec.ts` ao lado do código testado, `globals: true`.
  O app `user` usa `unplugin-swc` para suportar decorators; mantenha esse setup.
- **Nomes/commits**: histórico segue Conventional Commits com escopo (`feat(user): ...`,
  `fix(gateway): ...`).
- **Não edite** `node_modules/`, `dist/` nem `package-lock.json` manualmente.

## Pontos de atenção (dívida técnica conhecida)

- A rota de destino em `routes.ts` precisa espelhar o path real do controller do `user`
  (`/user/login`, `/user/register`); o logout é local no gateway. Há teste de contrato em
  `apps/gateway/src/infra/gateway.module.spec.ts`.
- Portas e URLs estão hardcoded em `apps/gateway/routes.ts`; `PORT` só afeta o listen.
- `routes.ts` fica na raiz do app (fora de `src/`), então não é coberto por
  `oxlint --type-aware src/ test/` nem pela cobertura do Vitest (`src/**/*.ts`).
- Segredo JWT hardcoded nos dois apps (`apps/user/src/infra/user.module.ts` e
  `apps/gateway/src/infra/gateway.module.ts`) e precisa ser o mesmo — não usar em produção.
- O `TokenPayload` do gateway inclui `exp` porque `InMemoryTokenRepository.revoke` usa
  `exp * 1000` para agendar a limpeza; `exp` é claim padrão do JWT, devolvido por
  `JwtService.verify`.
- A lista de revogados é **em memória e por instância** do gateway: reiniciar ou escalar
  horizontalmente perde a revogação. Para produção, usar store compartilhado (Redis/DB).
- O repositório de usuários em uso é o `MockUserRepository` (em memória): reiniciar o
  serviço perde os cadastros e a unicidade de email é um check-then-create sem constraint.
  Em produção, troque por um adapter real com unique constraint/transação.
- O `bcrypt` limita a senha a 72 bytes; a política de senha do `user` limita a 72 caracteres.
- `utils/requests.ts` contém `console.log` de debug.
- `apps/user/dist/` está versionado/gerado no diretório do app.
