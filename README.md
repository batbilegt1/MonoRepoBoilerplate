# Monorepo Boilerplate

Production-ready starting point for full-stack TypeScript projects: **pnpm workspaces + Turborepo**, a **NestJS** API, a **Next.js** (App Router) frontend, and **Prisma Postgres** (Prisma's managed cloud database) shared through a workspace package.

Every layer ships one real, working example wired end to end -a `User` model, full CRUD in the API, and a page that lists and creates users from the frontend -so you can clone this and start extending immediately.

## Stack

| Concern       | Choice                                                            |
| ------------- | ----------------------------------------------------------------- |
| Monorepo      | pnpm workspaces + Turborepo 2                                     |
| Backend       | NestJS 11 (TypeScript)                                            |
| Frontend      | Next.js 16 (App Router) + React 19                                |
| Database      | Prisma Postgres (managed cloud) via Prisma Accelerate             |
| ORM           | Prisma 6, shared via `@repo/database`                             |
| Styling       | Tailwind CSS v4 + shadcn/ui (`cn()` via clsx + tailwind-merge)    |
| Validation    | Zod (env vars, server actions), class-validator (NestJS DTOs)     |
| Lint / Format | ESLint 9 flat config + Prettier, shared via `@repo/eslint-config` |
| Git hooks     | Husky + lint-staged + commitlint (conventional commits)           |
| Testing       | Jest (API, idiomatic for Nest) + Vitest (web)                     |
| CI            | GitHub Actions: install → lint → typecheck → test → build         |

## Starting a new project from this template

This repo is a **GitHub template repository** - click **"Use this template"** rather than `git clone`, so your new project starts with clean history and no remote pointing back here. (`npx degit <owner>/<repo> my-project` does the same from the CLI.)

Then:

1. **Rename.** Edit `name` in [`apps/web/src/config/site.ts`](apps/web/src/config/site.ts) - that's the only user-facing name. The root `package.json` `name` is `private` and never published, so it can stay as-is.
2. **Reset the schema** if your domain isn't users. The template ships a migration that creates a `users` table:

   ```bash
   rm -rf packages/database/prisma/migrations
   # edit packages/database/prisma/schema.prisma, then:
   pnpm --filter @repo/database db:migrate
   ```

   Skip this if you want `User` as a starting point - the existing migration applies cleanly to a fresh database.

3. **Delete or adapt the example feature.** `apps/api/src/modules/user/` and `apps/web/src/features/users/` exist as a working reference. Keep them while you find your footing, then replace them.
4. Follow **Setup** below.

Dependencies are kept current by [Renovate](renovate.json), which opens grouped PRs that CI verifies - so a template pulled months from now isn't far behind. Two version holds are encoded there deliberately (ESLint pinned to 9 until `eslint-plugin-react` supports 10; TypeScript pinned below 6 until `typescript-eslint` does). Renovate requires installing its GitHub App once on the repo; swap in `.github/dependabot.yml` if you'd rather not.

## Prerequisites

- **Node.js 22+** (`.nvmrc` pins 22)
- **pnpm 9+** (`npm i -g pnpm`, or `corepack enable`)
- **A Prisma Postgres database** -there is no local database and **no Docker required**.

## Setup

**1. Create a Prisma Postgres database.** Either run:

```bash
cd packages/database
npx prisma init --db     # provisions a database (browser login) and prints connection strings
```

…or create one from the [Prisma Postgres dashboard](https://console.prisma.io). For a throwaway database with no sign-up, `npx create-db@latest` also works.

**2. Configure environment variables.**

```bash
cp .env.example .env
```

Fill in:

- `DATABASE_URL` -the Accelerate connection string (`prisma+postgres://accelerate.prisma-data.net/?api_key=…`), used by `PrismaClient` at runtime.
- `DIRECT_URL` -a direct `postgresql://…` connection string, used **only** by the Prisma CLI for migrations (these cannot run through the Accelerate proxy).

One root `.env` serves the whole monorepo; both apps load it via `dotenv-cli`.

> Do **not** set `NODE_ENV` in `.env`. Each tool sets it itself, and forcing a value breaks `next build`.

**3. Install and run.**

```bash
pnpm install
pnpm --filter @repo/database db:migrate   # apply the initial migration to your database
pnpm dev
```

- Web → <http://localhost:3000>
- API → <http://localhost:4000>
- Swagger → <http://localhost:4000/api/docs>

## Project structure

```
apps/
  api/                NestJS API
    src/
      common/         guards, interceptors, filters, decorators, pipes
      config/         Zod env schema + ConfigModule
      modules/user/   feature module: controller, service, dto/, entities/
      prisma/         PrismaModule/PrismaService -the only place the client is touched
      main.ts         bootstrap only: pipes, CORS, Swagger
    test/             supertest e2e (Prisma faked in-memory, runs without a DB)
  web/                Next.js App Router frontend
    app/              routes only: layout, page, loading, error, globals.css
    src/
      components/ui/  shadcn primitives (Button, Card, Input, Label)
      components/     shared non-primitive components
      features/users/ feature components, server actions, API calls, types
      lib/            cn() helper, API client wrapper
      hooks/          shared React hooks
      types/          shared types (ApiError)
      config/         site name/description - the one place to rename
      env.ts          Zod-validated frontend env
packages/
  database/           Prisma schema, migrations, Accelerate-extended client singleton
  eslint-config/      shared flat ESLint config (base / nest / next)
  tsconfig/           shared tsconfigs (base / nestjs / nextjs)
.github/workflows/    CI
turbo.json            task pipeline
```

Each package has its own `README.md` explaining what lives there.

## Scripts

Run from the repo root:

| Command             | What it does                             |
| ------------------- | ---------------------------------------- |
| `pnpm dev`          | Runs API + web in parallel (Turborepo)   |
| `pnpm build`        | Builds every package in dependency order |
| `pnpm lint`         | ESLint across all packages               |
| `pnpm typecheck`    | `tsc --noEmit` across all packages       |
| `pnpm test`         | Jest (API) + Vitest (web)                |
| `pnpm format`       | Prettier write                           |
| `pnpm format:check` | Prettier check (what CI runs)            |

Target one package with `--filter`, e.g. `pnpm --filter api dev`, `pnpm --filter web test`.

## Database migrations

```bash
pnpm --filter @repo/database db:migrate    # create + apply a migration in development
pnpm --filter @repo/database db:deploy     # apply pending migrations (CI/production)
pnpm --filter @repo/database db:generate   # regenerate the Prisma Client
pnpm --filter @repo/database db:studio     # open Prisma Studio
```

Migrations run against `DIRECT_URL`; the app queries through `DATABASE_URL` (Accelerate). See [`packages/database/README.md`](packages/database/README.md).

## Adding a new shared package

Use Turborepo's built-in generator - it scaffolds the workspace, copies an existing package as a starting point, and wires up dependencies:

```bash
pnpm turbo gen workspace
```

Answer the prompts (choose "package", name it `@repo/<name>`, and copy from an existing package such as `@repo/database`), then `pnpm install`.

Whatever you generate, make sure it:

- extends the shared configs:

  ```json
  // tsconfig.json
  { "extends": "@repo/tsconfig/base.json", "compilerOptions": { "outDir": "./dist" } }
  ```

  ```js
  // eslint.config.mjs
  import { base } from '@repo/eslint-config/base';
  export default base;
  ```

- has `build`, `lint`, and `typecheck` scripts, so Turborepo picks it up in the root pipeline.

Then depend on it from an app with `"@repo/<name>": "workspace:*"`.

## Conventions

- **kebab-case** file and folder names; **PascalCase** components/classes; **camelCase** variables/functions.
- **Named exports everywhere**, except Next.js `page`/`layout`/`loading`/`error` files, which must default-export.
- **Absolute imports** via path aliases -`@/*` in web, `~/*` in api -never `../../../`.
- Server/client boundaries in web are explicit: `"use client"` only where interactivity is genuinely needed.
- Feature code lives in `src/features/<feature>/` (web) and `src/modules/<domain>/` (api); only genuinely shared code moves up.

## Git hooks

Installed automatically by `pnpm install` (Husky):

- **pre-commit** → `lint-staged`: `eslint --fix` + `prettier --write` on staged files. Each app/package has its own `.lintstagedrc.json` so ESLint resolves the right flat config.
- **commit-msg** → `commitlint` with [conventional commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `chore:`, …).

## Notes

- The Prisma client is created **lazily** on first property access, so importing `@repo/database` never requires a live database -unit tests, `next build`, and CI lint jobs work without one.
- `PrismaService` exposes the client as `.client` (`this.prisma.client.user.findMany()`), which keeps the Accelerate-extended type exact without declaration-merging hacks.
- The API's env is validated by Zod at bootstrap and **fails fast** with a readable message listing every invalid variable.
