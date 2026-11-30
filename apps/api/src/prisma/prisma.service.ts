import { Injectable, type OnModuleDestroy } from '@nestjs/common';
import { disconnectPrisma, prisma, type ExtendedPrismaClient } from '@repo/database';

/**
 * Exposes the shared @repo/database Prisma singleton through Nest's DI
 * container and ties its shutdown to the application lifecycle.
 *
 * The client is exposed as .client through composition rather than
 * extending PrismaClient. This keeps the shared client type exact
 * without requiring inheritance or declaration merging.
 *
 * Feature services inject this service and use
 * this.prisma.client.<model>. They must never construct a Prisma
 * client themselves, ensuring the process reuses one connection pool.
 */
@Injectable()
export class PrismaService implements OnModuleDestroy {
  readonly client: ExtendedPrismaClient = prisma;

  async onModuleDestroy(): Promise<void> {
    await disconnectPrisma();
  }
}
