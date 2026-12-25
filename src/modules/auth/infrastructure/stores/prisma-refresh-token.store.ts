import { Inject, Injectable } from '@nestjs/common';
import {
  AuthenticationStorage,
  type RefreshTokenRecord,
  type RefreshTokenStore,
} from '@nestjs/authentication';
import { RefreshToken } from '../../domain/entities/refresh-token.entity.js';
import {
  REFRESH_TOKEN_REPOSITORY,
  type IRefreshTokenRepository,
} from '../../domain/repositories/refresh-token.repository.interface.js';

@Injectable()
export class PrismaRefreshTokenStore implements RefreshTokenStore {
  constructor(
    @Inject(REFRESH_TOKEN_REPOSITORY)
    private readonly refreshTokenRepository: IRefreshTokenRepository,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ refreshTokens: this });
  }

  async getRefreshToken(id: string): Promise<RefreshTokenRecord | undefined> {
    const token = await this.refreshTokenRepository.findByTokenHash(id);
    if (!token) {
      return undefined;
    }

    return {
      id: token.tokenHash,
      familyId: token.familyId,
      userId: String(token.userId),
      createdAt: token.createdAt,
      expiresAt: token.expiresAt,
      familyExpiresAt: token.familyExpiresAt,
      ...(token.usedAt ? { usedAt: token.usedAt } : {}),
      ...(token.claims ? { claims: token.claims } : {}),
    };
  }

  async saveRefreshToken(record: RefreshTokenRecord): Promise<void> {
    const userId = Number(record.userId);
    if (!Number.isInteger(userId) || userId <= 0) {
      throw new Error(`Invalid userId for refresh token: ${record.userId}`);
    }

    const entity = RefreshToken.create({
      userId,
      tokenHash: record.id,
      familyId: record.familyId,
      createdAt: record.createdAt,
      expiresAt: record.expiresAt,
      familyExpiresAt: record.familyExpiresAt,
      usedAt: record.usedAt ?? null,
      claims: record.claims ?? null,
    });

    await this.refreshTokenRepository.save(entity);
    await this.refreshTokenRepository.deleteExpiredFamilies(record.createdAt);
  }

  markRefreshTokenUsed(id: string, at: Date): Promise<boolean> {
    return this.refreshTokenRepository.markUsed(id, at);
  }

  revokeRefreshTokenFamily(familyId: string): Promise<void> {
    return this.refreshTokenRepository.revokeFamily(familyId);
  }

  isRefreshTokenFamilyRevoked(familyId: string): Promise<boolean> {
    return this.refreshTokenRepository.isFamilyRevoked(familyId);
  }

  async revokeUserRefreshTokens(userId: string): Promise<void> {
    const parsedUserId = Number(userId);
    if (!Number.isInteger(parsedUserId) || parsedUserId <= 0) {
      return;
    }
    await this.refreshTokenRepository.revokeAllByUserId(parsedUserId);
  }
}

