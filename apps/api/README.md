# api

NestJS backend. Feature-module structure under `src/modules/<domain>`, Prisma access isolated behind `PrismaModule`, env validated with Zod at bootstrap.

## Layout

```
src/
  common/           cross-cutting guards/interceptors/filters/decorators/pipes
  config/           env schema (Zod) + ConfigModule wiring
  modules/
    user/           feature module: controller, service, dto/, entities/
  prisma/           PrismaModule/PrismaService - the only place @repo/database's
                     client is touched; feature services inject PrismaService
  app.module.ts
  main.ts           bootstrap only: pipes, CORS, Swagger, listen
test/
  user.e2e-spec.ts  supertest e2e example (PrismaService overridden with an
                     in-memory fake so it runs without a live database)
```

## Env vars

Validated at bootstrap via `src/config/env.schema.ts` (Zod) - the app refuses to start if one is missing or malformed:

- `NODE_ENV`, `PORT`, `CORS_ORIGIN`
- `DATABASE_URL`, `DIRECT_URL` (consumed by `@repo/database`, but the API process needs them in its own env since Prisma reads `process.env` directly)

Loaded from the repo-root `.env` by default (see `src/config/config.module.ts`).

## Scripts

```bash
pnpm --filter api dev        # nest start --watch
pnpm --filter api build      # nest build -> dist/
pnpm --filter api test       # unit tests (jest)
pnpm --filter api test:e2e   # e2e tests (supertest, in-memory Prisma fake)
pnpm --filter api lint
pnpm --filter api typecheck
```

## Endpoints

- `GET/POST /users`, `GET/PATCH/DELETE /users/:id` - full User CRUD, DTOs validated with `class-validator` via a global `ValidationPipe`.
- `GET /api/docs` - Swagger UI.

CORS is restricted to `CORS_ORIGIN` (the web app's origin).
