# AGENTS.md

Guia de referência para agentes de IA (OpenCode e afins) trabalharem neste repositório.
Mantenha este arquivo curto e atualizado: ele é lido automaticamente no início de cada sessão.

## Visão geral

Monorepo **sem workspaces npm** com dois serviços NestJS independentes, em ESM (`"type": "module"`):

| App            | Porta padrão | Responsabilidade                                              |
| -------------- | ------------ | ------------------------------------------------------------- |
| `apps/gateway` | 4001         | API gateway: expõe rotas e faz proxy HTTP para os serviços    |
| `apps/user`    | 4002         | Serviço de usuários: login/logout, JWT e revogação de token   |

`utils/` contém helpers compartilhados (`joinUrl`, classe `Requests`), sem build próprio.

### Fluxo principal

```
cliente -> gateway (4001) -> /auth/login -> user (4002) /user/login -> JWT
cliente -> gateway (4001) -> /auth/logout (AuthGuard) -> user (4002) /user/logout -> revogação
```

As rotas do gateway ficam centralizadas em `apps/gateway/src/app/routes.ts`
(`destiny` = URL do serviço interno, `gateway` = URL pública). Ao criar uma rota
nova, registre-a lá em vez de espalhar strings pelo código.

### Rotas

| Serviço | Método | Rota | Protegida |
| --- | --- | --- | --- |
| gateway | GET | `/health` | não |
| gateway | POST | `/auth/login` | não |
| gateway | POST | `/auth/logout` | `AuthGuard` (Bearer) |
| user | POST | `/user/login` | não |
| user | POST | `/user/logout` | não |

## Comandos

Cada app tem seu próprio `package.json` e `node_modules`. Rode os comandos **dentro do app afetado**:

```bash
cd apps/user        # ou apps/gateway
npm run start:dev   # dev com watch
npm run build       # nest build
npm test            # vitest run
npm run test:watch
npm run lint        # oxlint --type-aware src/ test/
npm run format      # prettier
```

Sempre que alterar código, rode no app alterado: `npm run lint`, `npm test` e `npm run build`.
Não há script de teste na raiz que agregue os dois apps.

O `tsconfig.json` da raiz cobre apenas arquivos da raiz (`vitest.config.*`, `utils/`) e **exclui
`apps/`**: cada app tem seu próprio `tsconfig.json` e `node_modules`. Não inclua `apps/` no
tsconfig da raiz — isso coloca duas cópias do NestJS no mesmo programa e quebra os tipos
(ex.: `INestApplication` de um app não é atribuível ao do outro).

## Arquitetura

### `apps/gateway` (ports & adapters leve)

- `src/main.ts` -> bootstrap, porta via `PORT` (fallback 4001).
- `src/domain/outbound-ports.ts` -> porta `TokenVerificator` (abstrata) e o tipo `TokenPayload`.
- `src/infra/token-verificator.service.ts` -> `TokenVerificatorService`, implementa
  `TokenVerificator` usando `JwtService.verify`.
- `src/app/auth/auth.guard.ts` -> `AuthGuard` (CanActivate): extrai o Bearer token, valida via
  `TokenVerificator` e injeta o payload em `request.user`; responde 401 se ausente/inválido.
- `src/app/gateway.module.ts` -> módulo raiz; registra `GatewayController`,
  `AuthController`, `HttpModule`, `JwtModule` (mesmo segredo do `user`), `AuthGuard`,
  o provider `TokenVerificator` e o `GatewayExceptionFilter` global.
- `src/app/gateway.controller.ts` -> `GET /health`.
- `src/app/auth/auth.controller.ts` -> proxies de `/auth/login` e `/auth/logout` com
  `HttpService` + `firstValueFrom`; o logout é protegido pelo `AuthGuard` e encaminha
  `{ jti, exp }` do token para o serviço `user`.
- `src/app/gateway-exception.filter.ts` -> normaliza erros remotos (`{ statusCode, message }`)
  e `HttpException` para o mesmo formato de resposta, com `timestamp`.
- O gateway é **fino**: sem regra de negócio. Ele valida pouco, repassa e traduz erros.
  Também separa porta (`domain/`) de adapter (`infra/`), mas sem camada de aplicação — o
  controller orquestra o proxy.

### `apps/user` (hexagonal / ports & adapters)

- `src/domain/` -> entidades (`user.ts`), erros de domínio (`errors.ts`) e portas
  abstratas (`outbound-ports.ts`: `UserRepository`, `TokenGenerator`, `RevokedTokenRepository`).
- `src/application/` -> casos de uso (`login-user.service.ts`, `logout-user.service.ts`),
  com specs ao lado (`login-user.service.spec.ts`, `logout-user.service.spec.ts`).
  Dependem apenas das portas do domínio, nunca de infraestrutura.
- `src/infra/` -> adapters: controller, DTOs (`class-validator`), filtros de exceção,
  `TokenGeneratorService` (JWT via `JwtModule`), `InMemoryTokenRepository`, `user.module.ts`.
- `src/mocks/` -> implementações fake usadas no módulo e nos testes:
  `MockUserRepository`, `MockTokenGenerator`, `MockRevokedTokenRepository`.
- `src/main.ts` -> habilita `ValidationPipe` global; porta via `PORT` (fallback 4002).

Regra: dependências apontam para dentro (`infra -> application -> domain`). Serviços de
aplicação não importam `@nestjs/*` de infraestrutura além de `@Injectable`.

### Testes

| Feature | Spec |
| --- | --- |
| Login (caso de uso) | `apps/user/src/application/login-user.service.spec.ts` |
| Logout (caso de uso) | `apps/user/src/application/logout-user.service.spec.ts` |
| Contrato HTTP do `user` (login) | `apps/user/src/infra/user.module.spec.ts` |
| Geração de token JWT | `apps/user/src/infra/token-generator.service.spec.ts` |
| `AuthGuard` (Bearer, 401, payload) | `apps/gateway/src/app/auth/auth.guard.spec.ts` |
| Health e contratos de proxy do gateway (login/logout) | `apps/gateway/src/app/gateway.module.spec.ts` |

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
  (`@Controller('user')` -> `/user/login`, `/user/logout`); há teste de contrato em
  `apps/gateway/src/app/gateway.module.spec.ts`.
- Portas e URLs estão hardcoded em `routes.ts`; `PORT` só afeta o listen.
- Segredo JWT hardcoded nos dois apps (`apps/user/src/infra/user.module.ts` e
  `apps/gateway/src/app/gateway.module.ts`) e precisa ser o mesmo — não usar em produção.
- O `TokenPayload` do gateway inclui `exp` porque o logout encaminha `{ jti, exp }` para o
  `user`, que valida `exp` com `@IsPositive` e usa `exp * 1000` para expirar a revogação.
  `exp` é claim padrão do JWT, devolvido por `JwtService.verify`.
- O `AuthGuard` valida assinatura/expiração localmente, mas **não consulta a lista de
  revogação** do `user`: um token revogado continua aceito no gateway até expirar.
- `apps/user/src/infra/in-memory-token-repository.ts` perde estado ao reiniciar.
- `utils/requests.ts` contém `console.log` de debug.
- `apps/user/dist/` está versionado/gerado no diretório do app.
