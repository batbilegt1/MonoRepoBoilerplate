import { PrismaClient } from '@prisma/client';
import { withAccelerate } from '@prisma/extension-accelerate';

function createPrismaClient() {
  return new PrismaClient().$extends(withAccelerate());
}

export type ExtendedPrismaClient = ReturnType<typeof createPrismaClient>;

// Cached on globalThis so hot-reloading dev servers (Next.js, `nest start
// --watch`) reuse one client across module re-evaluations instead of opening
// a new connection pool on every edit.
const globalForPrisma = globalThis as unknown as {
  prisma: ExtendedPrismaClient | undefined;
};

function getClient(): ExtendedPrismaClient {
  globalForPrisma.prisma ??= createPrismaClient();
  return globalForPrisma.prisma;
}

/**
 * The shared Prisma client. Construction is deferred to first property
 * access: `new PrismaClient()` validates DATABASE_URL eagerly, so building
 * it at import time would make merely importing this package fail anywhere
 * a database isn't configured (unit tests, `next build`, CI lint jobs).
 */
export const prisma: ExtendedPrismaClient = new Proxy({} as ExtendedPrismaClient, {
  get(_target, property) {
    const client = getClient();
    const value: unknown = Reflect.get(client, property);
    return typeof value === 'function'
      ? (value as (...args: unknown[]) => unknown).bind(client)
      : value;
  },
});

/** Disconnects only if a client was actually created. */
export async function disconnectPrisma(): Promise<void> {
  await globalForPrisma.prisma?.$disconnect();
  globalForPrisma.prisma = undefined;
}
