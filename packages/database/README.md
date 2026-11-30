# @repo/database

Shared Prisma schema, migrations, and a singleton Prisma Client extended with [Prisma Accelerate](https://www.prisma.io/docs/accelerate), reused by both `apps/api` and (if ever needed) `apps/web`.

## Why Prisma Postgres + Accelerate

This project uses **Prisma Postgres**, Prisma's managed cloud Postgres, instead of a local/Dockerized database. There is nothing to start locally - you connect to a real, hosted database from day one, in every environment (dev, CI, prod).

Prisma Postgres is accessed through **Accelerate**, Prisma's connection-pooling/caching proxy, via a `prisma+postgres://` connection string. `src/client.ts` wraps `PrismaClient` with the `@prisma/extension-accelerate` extension and exports a single, process-wide singleton (`prisma`) so every app shares one client instead of exhausting connections.

## Getting a database

You need a Prisma Postgres database before anything here will actually connect. Either:

1. Run `npx prisma init --db` from this directory (`packages/database`) - it provisions a database on the Prisma Data Platform (browser login required) and prints connection strings, **or**
2. Create one from the [Prisma Postgres dashboard](https://console.prisma.io).

Then set, in the **repo root** `.env` (see `.env.example`):

- `DATABASE_URL` - the Accelerate connection string (`prisma+postgres://accelerate.prisma-data.net/?api_key=...`). Used by `PrismaClient` at runtime.
- `DIRECT_URL` - a direct, non-pooled `postgresql://...` connection string. Used only by the Prisma CLI for migrations/introspection, which cannot go through the Accelerate proxy.

## Schema

One model, `User` (`id`, `email`, `name`, `createdAt`, `updatedAt`), mapped to a `users` table - see `prisma/schema.prisma`.

## Scripts

Run from the repo root with `pnpm --filter database <script>`, or `cd packages/database`:

| Script        | What it does                                                                                                      |
| ------------- | ----------------------------------------------------------------------------------------------------------------- |
| `db:generate` | Regenerates the Prisma Client from `schema.prisma`.                                                               |
| `db:migrate`  | Runs `prisma migrate dev` against `DIRECT_URL` (creates a migration if the schema changed, applies pending ones). |
| `db:deploy`   | Runs `prisma migrate deploy` - applies pending migrations without prompting (CI/production).                      |
| `db:push`     | Pushes the schema directly without creating a migration (prototyping only).                                       |
| `db:studio`   | Opens Prisma Studio against your database.                                                                        |
| `build`       | `prisma generate` then compiles `src/` to `dist/` with `tsc`.                                                     |

`db:migrate` / `db:deploy` / `db:push` / `db:studio` load environment variables from the repo-root `.env` via `dotenv-cli`, so you only ever need one `.env` file.

## Usage from an app

```ts
import { prisma, type User } from '@repo/database';

const users: User[] = await prisma.user.findMany();
```

Never instantiate `PrismaClient` directly in an app - always import the shared `prisma` singleton from this package.
