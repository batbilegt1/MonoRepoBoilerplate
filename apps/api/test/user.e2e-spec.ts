import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

type FakeUser = {
  id: string;
  email: string;
  name: string | null;
  createdAt: Date;
  updatedAt: Date;
};

/**
 * In-memory stand-in for PrismaService so this e2e suite runs without a
 * real Prisma Postgres connection - useful for CI. Swap in the real
 * PrismaService (and a test database) once one is available.
 */
class InMemoryPrismaService {
  private users: FakeUser[] = [];
  private idCounter = 0;

  readonly client = {
    user: {
      findMany: () =>
        Promise.resolve(
          [...this.users].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
        ),
      findUnique: ({ where: { id } }: { where: { id: string } }) =>
        Promise.resolve(this.users.find((u) => u.id === id) ?? null),
      create: ({ data }: { data: { email: string; name?: string } }) => {
        const now = new Date();
        const user: FakeUser = {
          id: `user_${++this.idCounter}`,
          email: data.email,
          name: data.name ?? null,
          createdAt: now,
          updatedAt: now,
        };
        this.users.push(user);
        return Promise.resolve(user);
      },
    },
  };
}

describe('UserController (e2e)', () => {
  let app: INestApplication;

  const httpServer = () => app.getHttpServer() as App;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useClass(InMemoryPrismaService)
      .compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /users creates a user, GET /users lists it', async () => {
    const created = await request(httpServer())
      .post('/users')
      .send({ email: 'ada@example.com', name: 'Ada Lovelace' })
      .expect(201);

    expect(created.body).toMatchObject({ email: 'ada@example.com', name: 'Ada Lovelace' });

    const list = await request(httpServer()).get('/users').expect(200);
    expect(list.body).toHaveLength(1);
  });

  it('POST /users rejects an invalid email', async () => {
    await request(httpServer()).post('/users').send({ email: 'not-an-email' }).expect(400);
  });
});
