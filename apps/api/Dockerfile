# syntax=docker/dockerfile:1.7

# Lightweight Prisma migration runner
FROM node:24-bookworm-slim AS migrator

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

RUN npm install --global prisma@6.19.3

COPY packages/database/prisma ./prisma


# Full monorepo build environment
FROM node:24-bookworm-slim AS builder

WORKDIR /repo

RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

RUN npm install --global pnpm@11.17.0

COPY . .

RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store,sharing=locked \
    pnpm install --frozen-lockfile

RUN pnpm --filter @repo/database build \
    && pnpm --filter api build


# Production API dependencies
FROM builder AS production

RUN pnpm --filter api deploy --prod --legacy /prod/api \
    && SRC="$(find /repo/node_modules/.pnpm -type d -path '*/node_modules/.prisma/client' -print -quit)" \
    && DST="$(find /prod/api/node_modules/.pnpm -type d -path '*/node_modules/.prisma/client' -print -quit)" \
    && test -n "$SRC" \
    && test -n "$DST" \
    && cp -a "$SRC/." "$DST/"


# Minimal API runtime
FROM node:24-bookworm-slim AS runner

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

ENV NODE_ENV=production

COPY --from=production --chown=node:node /prod/api ./

USER node

EXPOSE 4000

CMD ["node", "dist/main.js"]
