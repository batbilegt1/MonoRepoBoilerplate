import { PrismaClient } from '@prisma/client';

function createPrismaClient() {
  return new PrismaClient();
}

export type ExtendedPrismaClient = ReturnType<typeof createPrismaClient>;

// Reuse one Prisma client during development hot reloads.
const globalForPrisma = globalThis as unknown as {
  prisma: ExtendedPrismaClient | undefined;
};

function getClient(): ExtendedPrismaClient {
  globalForPrisma.prisma ??= createPrismaClient();
  return globalForPrisma.prisma;
}

// Defer client construction until first use.
export const prisma: ExtendedPrismaClient = new Proxy({} as ExtendedPrismaClient, {
  get(_target, property) {
    const client = getClient();
    const value: unknown = Reflect.get(client, property);

    return typeof value === 'function'
      ? (value as (...args: unknown[]) => unknown).bind(client)
      : value;
  },
});

// Disconnect the client during application shutdown.
export async function disconnectPrisma(): Promise<void> {
  await globalForPrisma.prisma?.$disconnect();
  globalForPrisma.prisma = undefined;
}
