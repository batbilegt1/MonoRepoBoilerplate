import { Injectable, type OnModuleDestroy } from '@nestjs/common';
import { disconnectPrisma, prisma, type ExtendedPrismaClient } from '@repo/database';

/**
 * Exposes the shared `@repo/database` Prisma singleton through Nest's DI
 * container and ties its shutdown to the application lifecycle.
 *
 * The client is exposed as `.client` rather than by extending PrismaClient:
 * the Accelerate extension produces a dynamically extended type that class
 * inheritance cannot express, and composition keeps the type exact without
 * declaration-merging tricks. Feature services inject this service and call
 * `this.prisma.client.<model>` - they must never construct a client
 * themselves, so the process keeps exactly one connection pool.
 */
@Injectable()
export class PrismaService implements OnModuleDestroy {
  readonly client: ExtendedPrismaClient = prisma;

  async onModuleDestroy(): Promise<void> {
    await disconnectPrisma();
  }
}
