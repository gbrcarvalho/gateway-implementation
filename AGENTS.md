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
cliente -> user (4002) -> /user/logout -> revogação do token (o gateway ainda não expõe logout)
```

As rotas do gateway ficam centralizadas em `apps/gateway/src/app/routes.ts`
(`destiny` = URL do serviço interno, `gateway` = URL pública). Ao criar uma rota
nova, registre-a lá em vez de espalhar strings pelo código.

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

### `apps/gateway`

- `src/main.ts` -> bootstrap, porta via `PORT` (fallback 4001).
- `src/app/gateway.module.ts` -> módulo raiz; registra `GatewayController`,
  `AuthController`, `HttpModule` e o `GatewayExceptionFilter` global.
- `src/app/gateway.controller.ts` -> rota `GET /health`.
- `src/app/auth/auth.controller.ts` -> proxy de login com `HttpService` + `firstValueFrom`.
- `src/app/gateway-exception.filter.ts` -> normaliza erros remotos (`{ statusCode, message }`)
  e `HttpException` para o mesmo formato de resposta, com `timestamp`.
- O gateway é **fino**: sem regra de negócio. Ele valida pouco, repassa e traduz erros.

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
| Health e contrato do proxy do gateway | `apps/gateway/src/app/gateway.module.spec.ts` |

## Convenções

- **ESM**: todo import relativo termina em `.js` (ex.: `./gateway.module.js`), mesmo em `.ts`.
- **TypeScript strict** (`tsconfig.json` de cada app), `target: ES2023`, `module: nodenext`.
- **Prettier**: `singleQuote: true`, `trailingComma: all`.
- **Lint**: oxlint com `typescript/no-floating-promises: error` — sempre `await` ou trate promises.
  `typescript/no-explicit-any` está desligado.
- **Erros**: crie exceções de domínio em `domain/errors.ts` e trate com um
  `ExceptionFilter` específico no controller (`@UseFilters`). Não retorne erro manualmente.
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
- O gateway expõe apenas `/auth/login`; `POST /user/logout` é chamado direto no serviço
  `user` (porta 4002) — falta adicionar a rota de proxy.
- Segredo JWT hardcoded em `apps/user/src/infra/user.module.ts` (não usar em produção).
- `apps/user/src/infra/in-memory-token-repository.ts` perde estado ao reiniciar.
- `utils/requests.ts` contém `console.log` de debug.
- `apps/user/dist/` está versionado/gerado no diretório do app.
