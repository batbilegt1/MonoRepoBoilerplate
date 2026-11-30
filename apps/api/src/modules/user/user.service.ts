import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@repo/database';
import { PrismaService } from '~/prisma/prisma.service';
import type { CreateUserDto } from './dto/create-user.dto';
import type { UpdateUserDto } from './dto/update-user.dto';

const UNIQUE_CONSTRAINT_VIOLATION = 'P2002';
const RECORD_NOT_FOUND = 'P2025';

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.client.user.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async findOne(id: string) {
    const user = await this.prisma.client.user.findUnique({ where: { id } });

    if (!user) {
      throw new NotFoundException(`User "${id}" not found`);
    }

    return user;
  }

  async create(dto: CreateUserDto) {
    try {
      return await this.prisma.client.user.create({ data: dto });
    } catch (error) {
      throw this.toHttpException(error, dto.email);
    }
  }

  async update(id: string, dto: UpdateUserDto) {
    try {
      return await this.prisma.client.user.update({ where: { id }, data: dto });
    } catch (error) {
      throw this.toHttpException(error, dto.email, id);
    }
  }

  async remove(id: string): Promise<void> {
    try {
      await this.prisma.client.user.delete({ where: { id } });
    } catch (error) {
      throw this.toHttpException(error, undefined, id);
    }
  }

  private toHttpException(error: unknown, email?: string, id?: string): Error {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === UNIQUE_CONSTRAINT_VIOLATION) {
        return new ConflictException(`A user with email "${email}" already exists`);
      }
      if (error.code === RECORD_NOT_FOUND) {
        return new NotFoundException(`User "${id}" not found`);
      }
    }
    return error instanceof Error ? error : new Error('Unknown error');
  }
}
