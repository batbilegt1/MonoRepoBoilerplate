# @repo/database

Shared Prisma schema, migrations, and a singleton Prisma Client, reused by `apps/api` and (if ever needed) `apps/web`.

## Database architecture

This project uses **PostgreSQL** as its database and **Prisma ORM** to interact with it.

For local development, PostgreSQL runs in Docker using the repository-root `compose.yaml` file. Docker Compose manages the database container and a named volume so your data persists even when the container is stopped or recreated.

The database package uses the standard `PrismaClient` without Prisma Accelerate or any external database proxy.

The shared client in `src/client.ts` exports a single, process-wide Prisma Client instance. This prevents unnecessary database connections when the application reloads during development.

## Getting started

### 1. Start PostgreSQL

From the repository root:

```bash
docker compose up -d
```

Check that the database is running:

```bash
docker compose ps
```

### 2. Configure environment variables

Set the following values in the **repository-root** `.env` file:

```env
DATABASE_URL="postgresql://app:app_password@localhost:5432/myapp?schema=public"
DIRECT_URL="postgresql://app:app_password@localhost:5432/myapp?schema=public"
```

- `DATABASE_URL` - PostgreSQL connection string used by Prisma Client at runtime.
- `DIRECT_URL` - Direct PostgreSQL connection used by Prisma CLI for migrations and introspection.

Both URLs point to the same local database during development.

### 3. Generate Prisma Client

```bash
pnpm --filter @repo/database db:generate
```

### 4. Run database migrations

```bash
pnpm --filter @repo/database db:migrate
```

This applies pending migrations and keeps the database schema synchronized with `schema.prisma`.

## Schema

The database schema is defined in `prisma/schema.prisma`.

Currently, it contains one model:

**User**

- `id`
- `email`
- `name`
- `createdAt`
- `updatedAt`

The model maps to the PostgreSQL `users` table.

## Scripts

Run from the repository root using `pnpm --filter @repo/database <script>`.

| Script        | Description                                                                                               |
| ------------- | --------------------------------------------------------------------------------------------------------- |
| `db:generate` | Generates Prisma Client from `schema.prisma`.                                                             |
| `db:migrate`  | Runs `prisma migrate dev` and applies pending migrations.                                                 |
| `db:deploy`   | Runs `prisma migrate deploy` without creating new migrations. Intended for CI and production deployments. |
| `db:push`     | Pushes schema changes directly without creating migration files. Useful for prototyping only.             |
| `db:studio`   | Opens Prisma Studio to inspect and manage database records.                                               |
| `build`       | Generates Prisma Client and compiles `src/` to `dist/` using TypeScript.                                  |

Database commands load environment variables from the repository-root `.env` file through `dotenv-cli`. You only need one `.env` file for the monorepo.

## Usage from an app

Import the shared Prisma Client from `@repo/database`:

```ts
import { prisma } from '@repo/database';

const users = await prisma.user.findMany();
```

Never instantiate `PrismaClient` directly inside an application. Always use the shared `prisma` singleton from this package.

## Data persistence

PostgreSQL data is stored in a Docker named volume.

Useful commands:

```bash
# Start the database
docker compose up -d

# Stop containers (database data is preserved)
docker compose down

# Restart the database
docker compose restart postgres

# Open PostgreSQL shell
docker exec -it monorepo-postgres psql -U app -d myapp

# View database logs
docker compose logs -f postgres
```

**Warning:** The following command permanently deletes the database volume and its data:

```bash
docker compose down -v
```

## Production

For production, use a managed PostgreSQL service such as AWS RDS or another PostgreSQL-compatible provider.

Set `DATABASE_URL` and `DIRECT_URL` to the production database connection strings through your deployment environment or secrets manager. Do not commit database credentials or production secrets to Git.

The application can continue using Prisma Client without changing its database access logic when moving from local PostgreSQL to a managed PostgreSQL instance.
