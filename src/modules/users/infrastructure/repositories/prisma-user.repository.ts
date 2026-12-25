import { Injectable } from '@nestjs/common';
import { Prisma } from '../../../../generated/prisma/client.js';
import {
  ConflictDomainError,
  EntityNotFoundError,
} from '../../../../shared/domain/domain.error.js';
import { PrismaService } from '../../../../shared/infrastructure/database/prisma.service.js';
import type { User } from '../../domain/entities/user.entity.js';
import type {
  CreateUserInput,
  IUserRepository,
  UserCredentials,
} from '../../domain/repositories/user.repository.interface.js';
import { UserMapper, userWithRolesInclude } from '../mappers/user.mapper.js';

@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: number): Promise<User | null> {
    const raw = await this.prisma.user.findUnique({
      where: { id },
      include: userWithRolesInclude,
    });
    return raw ? UserMapper.toDomain(raw) : null;
  }

  async findCredentialsByIdentifier(
    identifier: string,
  ): Promise<UserCredentials | null> {
    const normalized = identifier.trim().toLowerCase();
    const raw = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email: { equals: normalized, mode: 'insensitive' } },
          { username: { equals: normalized, mode: 'insensitive' } },
        ],
      },
      include: userWithRolesInclude,
    });

    if (!raw) {
      return null;
    }

    return {
      user: UserMapper.toDomain(raw),
      passwordHash: raw.passwordHash,
    };
  }

  async create(input: CreateUserInput): Promise<User> {
    try {
      const raw = await this.prisma.user.create({
        data: {
          username: input.username.value,
          email: input.email.value,
          passwordHash: input.passwordHash,
          userRoles: {
            create: {
              role: {
                connect: { code: input.roleCode },
              },
            },
          },
        },
        include: userWithRolesInclude,
      });

      return UserMapper.toDomain(raw);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          const target = Array.isArray(error.meta?.['target'])
            ? (error.meta['target'] as string[]).join(', ')
            : 'username or email';
          throw new ConflictDomainError(
            `Account with this ${target} already exists`,
          );
        }
        if (error.code === 'P2025') {
          throw new EntityNotFoundError('Role', input.roleCode);
        }
      }
      throw error;
    }
  }

  async updatePasswordHash(
    userId: number,
    passwordHash: string,
  ): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });
  }
}
