# Monorepo Boilerplate

A full-stack TypeScript monorepo built with **pnpm workspaces + Turborepo**, featuring a **NestJS** backend, a **Next.js** frontend, and **PostgreSQL** managed through Prisma ORM.

The project provides a working end-to-end example: a `User` model, complete CRUD operations in the API, and a frontend page that lists and creates users. It is designed as a maintainable foundation for building and extending real-world applications.

## Stack

| Concern       | Technology                            |
| ------------- | ------------------------------------- |
| Monorepo      | pnpm workspaces + Turborepo 2         |
| Backend       | NestJS 11 + TypeScript                |
| Frontend      | Next.js 16 (App Router) + React 19    |
| Database      | PostgreSQL 17 (Docker)                |
| ORM           | Prisma 6, shared via `@repo/database` |
| Styling       | Tailwind CSS v4 + shadcn/ui           |
| Validation    | Zod, class-validator                  |
| Lint / Format | ESLint 9 + Prettier                   |
| Git hooks     | Husky + lint-staged + commitlint      |
| Testing       | Jest (API) + Vitest (web)             |
| CI            | GitHub Actions                        |

## Starting a new project from this template

This repository is intended to be used as a **GitHub template repository**.

Click **Use this template** on GitHub to create a new repository with clean Git history.

Alternatively, use:

```bash
npx degit <owner>/<repo> my-project
cd my-project
```

After creating your project:

1. **Rename the application.** Update the site name and description in `apps/web/src/config/site.ts`.

2. **Customize the database schema.** The template currently includes a `User` model and an initial migration. If your application has a different domain model, update `packages/database/prisma/schema.prisma` and create a new migration.

3. **Adapt the example feature.** The user CRUD implementation in `apps/api/src/modules/user/` and `apps/web/src/features/users/` serves as a reference. Keep it while developing, then replace or extend it.

4. **Configure the environment and start developing.** Follow the setup instructions below.

If you want to completely reset the migration history for a new project, remove the existing migration directory before creating your first migration:

```bash
rm -rf packages/database/prisma/migrations
```

Only do this when starting with a fresh database. Do not delete migration history from an application that already has important data.

Dependencies are maintained by [Renovate](renovate.json), which opens grouped dependency update PRs for CI to verify. Renovate requires installing its GitHub App on your repository.

## Prerequisites

- **Node.js 22+**
- **pnpm 9+**
- **Docker Engine** and **Docker Compose**

## Setup

### 1. Clone the repository

```bash
git clone <repository-url>
cd MonoRepoBoilerplate
```

### 2. Configure environment variables

Copy the example environment file:

```bash
cp .env.example .env
```

Configure the root `.env` file:

```env
DATABASE_URL="postgresql://app:app_password@localhost:5432/myapp?schema=public"
DIRECT_URL="postgresql://app:app_password@localhost:5432/myapp?schema=public"

PORT="4000"
CORS_ORIGIN="http://localhost:3000"
NEXT_PUBLIC_API_URL="http://localhost:4000"
```

- `DATABASE_URL` - PostgreSQL connection used by Prisma Client at runtime.
- `DIRECT_URL` - Direct PostgreSQL connection used by Prisma CLI for migrations and introspection.
- `PORT` - NestJS API port.
- `CORS_ORIGIN` - Allowed frontend origin.
- `NEXT_PUBLIC_API_URL` - API URL used by the frontend.

Both database URLs point to the same local PostgreSQL database during development.

One root `.env` file serves the entire monorepo.

**Important:** Do not commit `.env` or production credentials to Git. The example credentials above are for local development only.

Do not set `NODE_ENV` in `.env`. Each tool manages its own environment.

### 3. Install dependencies

```bash
pnpm install
```

### 4. Start PostgreSQL

Start the local PostgreSQL container:

```bash
docker compose up -d
```

Verify that the database is running:

```bash
docker compose ps
```

The database is available at `localhost:5432`.

### 5. Initialize the database

Generate Prisma Client:

```bash
pnpm --filter @repo/database db:generate
```

Apply the existing migrations:

```bash
pnpm --filter @repo/database db:migrate
```

### 6. Start the applications

```bash
pnpm dev
```

The applications are available at:

| Service          | URL                            |
| ---------------- | ------------------------------ |
| Frontend         | http://localhost:3000          |
| Backend API      | http://localhost:4000          |
| Swagger API Docs | http://localhost:4000/api/docs |
| PostgreSQL       | localhost:5432                 |

## Project structure

```text
apps/
  api/                        NestJS backend
    src/
      common/                 Guards, interceptors, filters, decorators, pipes
      config/                 Zod environment schema + ConfigModule
      modules/user/           User feature module
        controller
        service
        dto/
        entities/
      prisma/                 PrismaModule and PrismaService
      main.ts                 Application bootstrap
    test/                     API end-to-end tests

  web/                        Next.js frontend
    app/                      App Router pages and layouts
    src/
      components/ui/          shadcn/ui primitives
      components/             Shared components
      features/users/         User feature components and API integration
      lib/                    Shared utilities and API client
      hooks/                  React hooks
      types/                  Shared frontend types
      config/                 Site name and description
      env.ts                  Zod-validated frontend environment

packages/
  database/                   Prisma schema, migrations, shared client
  eslint-config/              Shared ESLint configuration
  tsconfig/                   Shared TypeScript configurations

.github/
  workflows/                  GitHub Actions CI

compose.yaml                  Local PostgreSQL infrastructure
turbo.json                    Turborepo task pipeline
pnpm-workspace.yaml           Workspace configuration
package.json                  Root scripts and dependencies
```

Each package has its own `README.md` explaining its responsibilities.

## Scripts

Run these commands from the repository root.

| Command             | Description                             |
| ------------------- | --------------------------------------- |
| `pnpm dev`          | Starts API and frontend in parallel     |
| `pnpm build`        | Builds all packages in dependency order |
| `pnpm lint`         | Runs ESLint across the monorepo         |
| `pnpm typecheck`    | Runs TypeScript checks                  |
| `pnpm test`         | Runs API and frontend tests             |
| `pnpm format`       | Formats files with Prettier             |
| `pnpm format:check` | Checks formatting                       |

Target a specific workspace using `--filter`:

```bash
pnpm --filter @repo/api dev
pnpm --filter @repo/web dev
pnpm --filter @repo/database build
```

## Database management

PostgreSQL runs locally in Docker. Prisma manages the schema, migrations, and database queries.

### Prisma commands

```bash
# Generate Prisma Client
pnpm --filter @repo/database db:generate

# Create and apply a migration
pnpm --filter @repo/database db:migrate

# Apply existing migrations (CI/production)
pnpm --filter @repo/database db:deploy

# Push schema changes without creating a migration
pnpm --filter @repo/database db:push

# Open Prisma Studio
pnpm --filter @repo/database db:studio
```

### Docker commands

```bash
# Start PostgreSQL
docker compose up -d

# Stop containers (data is preserved)
docker compose down

# Restart PostgreSQL
docker compose restart postgres

# View database logs
docker compose logs -f postgres

# Open PostgreSQL shell
docker exec -it monorepo-postgres psql -U app -d myapp
```

### Data persistence

PostgreSQL data is stored in a Docker named volume.

Stopping or recreating the container does not delete the database data.

**Warning:** This command removes the database volume and permanently deletes its data:

```bash
docker compose down -v
```

For more details, see [`packages/database/README.md`](packages/database/README.md).

## Production deployment

The local Docker PostgreSQL setup is intended for development.

For production, use a managed PostgreSQL service such as:

- AWS RDS
- Amazon Aurora PostgreSQL
- Another PostgreSQL-compatible managed database

Configure `DATABASE_URL` and `DIRECT_URL` through your deployment environment or secrets manager.

The application can continue using Prisma Client without changing its database access logic when moving from local PostgreSQL to a managed PostgreSQL instance.

Use `db:deploy` to apply committed migrations during production deployment.

## Adding a shared package

Use Turborepo's workspace generator:

```bash
pnpm turbo gen workspace
```

Choose `package`, name it `@repo/<name>`, and optionally copy an existing package as a starting point.

New packages should:

- Extend shared TypeScript and ESLint configurations.
- Include `build`, `lint`, and `typecheck` scripts.
- Be added to application dependencies using workspace references.

Example:

```json
{
  "dependencies": {
    "@repo/<name>": "workspace:*"
  }
}
```

## Conventions

- **kebab-case** for file and folder names.
- **PascalCase** for components and classes.
- **camelCase** for variables and functions.
- Prefer named exports, except for Next.js route files that require default exports.
- Use path aliases instead of deeply nested relative imports.
  - Web: `@/*`
  - API: `~/*`
- Use `"use client"` only when client-side interactivity is required.
- Keep feature-specific code inside `features/` (web) and `modules/` (API).
- Move code into shared packages only when it genuinely needs to be reused.

## Git hooks

Husky installs Git hooks automatically during dependency installation.

- **pre-commit:** lint-staged runs ESLint and Prettier on staged files.
- **commit-msg:** commitlint enforces Conventional Commits.

Examples:

```text
feat: add authentication
fix: handle invalid user input
chore: update dependencies
refactor: simplify user service
```

See [Conventional Commits](https://www.conventionalcommits.org/) for the specification.

## Notes

- The Prisma Client is created lazily on first use.
- A shared Prisma singleton is used by the applications through `@repo/database`.
- `PrismaService` exposes the client through `.client`, for example:

  ```typescript
  this.prisma.client.user.findMany();
  ```

- The API validates environment variables with Zod at startup and fails fast when required configuration is invalid.
- The frontend and backend run as separate applications and communicate through HTTP.
- PostgreSQL is an independent service managed by Docker Compose.
