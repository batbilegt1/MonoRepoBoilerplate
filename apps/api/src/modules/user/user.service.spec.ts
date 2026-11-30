import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from '~/prisma/prisma.service';
import { UserService } from './user.service';

describe('UserService', () => {
  let service: UserService;

  const now = new Date('2026-01-01T00:00:00.000Z');
  const user = {
    id: 'user_1',
    email: 'ada@example.com',
    name: 'Ada',
    createdAt: now,
    updatedAt: now,
  };

  const userMock = {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };
  const prismaMock = { client: { user: userMock } };

  beforeEach(async () => {
    jest.clearAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [UserService, { provide: PrismaService, useValue: prismaMock }],
    }).compile();

    service = moduleRef.get(UserService);
  });

  it('returns all users ordered by createdAt desc', async () => {
    userMock.findMany.mockResolvedValue([user]);

    await expect(service.findAll()).resolves.toEqual([user]);
    expect(userMock.findMany).toHaveBeenCalledWith({ orderBy: { createdAt: 'desc' } });
  });

  it('returns a single user by id', async () => {
    userMock.findUnique.mockResolvedValue(user);

    await expect(service.findOne(user.id)).resolves.toEqual(user);
  });

  it('throws NotFoundException when the user does not exist', async () => {
    userMock.findUnique.mockResolvedValue(null);

    await expect(service.findOne('missing')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('creates a user', async () => {
    userMock.create.mockResolvedValue(user);

    await expect(service.create({ email: user.email, name: user.name })).resolves.toEqual(user);
    expect(userMock.create).toHaveBeenCalledWith({
      data: { email: user.email, name: user.name },
    });
  });
});
