import { Injectable } from '@nestjs/common';
import { Prisma } from '../../../../generated/prisma/client.js';
import { PrismaService } from '../../../../shared/infrastructure/database/prisma.service.js';
import type { RefreshToken } from '../../domain/entities/refresh-token.entity.js';
import type { IRefreshTokenRepository } from '../../domain/repositories/refresh-token.repository.interface.js';
import { RefreshTokenMapper } from '../mappers/refresh-token.mapper.js';

@Injectable()
export class PrismaRefreshTokenRepository implements IRefreshTokenRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByTokenHash(tokenHash: string): Promise<RefreshToken | null> {
    const raw = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
    });
    return raw ? RefreshTokenMapper.toDomain(raw) : null;
  }

  async save(token: RefreshToken): Promise<void> {
    await this.prisma.refreshToken.create({
      data: {
        userId: token.userId,
        tokenHash: token.tokenHash,
        familyId: token.familyId,
        revoked: token.revoked,
        revokedAt: token.revokedAt,
        usedAt: token.usedAt,
        expiresAt: token.expiresAt,
        familyExpiresAt: token.familyExpiresAt,
        claims: token.claims
          ? (token.claims as Prisma.InputJsonValue)
          : Prisma.JsonNull,
        createdAt: token.createdAt,
      },
    });
  }

  async markUsed(tokenHash: string, at: Date): Promise<boolean> {
    const result = await this.prisma.refreshToken.updateMany({
      where: {
        tokenHash,
        usedAt: null,
      },
      data: {
        usedAt: at,
      },
    });
    return result.count === 1;
  }

  async revokeFamily(familyId: string, at: Date = new Date()): Promise<void> {
    await this.prisma.$transaction([
      this.prisma.revokedTokenFamily.upsert({
        where: { familyId },
        create: { familyId, revokedAt: at },
        update: {},
      }),
      this.prisma.refreshToken.updateMany({
        where: { familyId, revoked: false },
        data: { revoked: true, revokedAt: at },
      }),
    ]);
  }

  async isFamilyRevoked(familyId: string): Promise<boolean> {
    const found = await this.prisma.revokedTokenFamily.findUnique({
      where: { familyId },
      select: { familyId: true },
    });
    return found !== null;
  }

  async revokeAllByUserId(
    userId: number,
    at: Date = new Date(),
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const families = await tx.refreshToken.findMany({
        where: { userId },
        select: { familyId: true },
        distinct: ['familyId'],
      });

      if (families.length > 0) {
        await tx.revokedTokenFamily.createMany({
          data: families.map(({ familyId }) => ({
            familyId,
            revokedAt: at,
          })),
          skipDuplicates: true,
        });
      }

      await tx.refreshToken.updateMany({
        where: { userId, revoked: false },
        data: { revoked: true, revokedAt: at },
      });
    });
  }

  async deleteExpiredFamilies(before: Date): Promise<number> {
    const expiredFamilies = await this.prisma.refreshToken.findMany({
      where: { familyExpiresAt: { lte: before } },
      select: { familyId: true },
      distinct: ['familyId'],
    });

    if (expiredFamilies.length === 0) {
      return 0;
    }

    const familyIds = expiredFamilies.map((f) => f.familyId);
    const [deletedTokens] = await this.prisma.$transaction([
      this.prisma.refreshToken.deleteMany({
        where: { familyId: { in: familyIds } },
      }),
      this.prisma.revokedTokenFamily.deleteMany({
        where: { familyId: { in: familyIds } },
      }),
    ]);

    return deletedTokens.count;
  }
}
