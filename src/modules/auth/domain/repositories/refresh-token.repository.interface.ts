import type { RefreshToken } from '../entities/refresh-token.entity.js';

export const REFRESH_TOKEN_REPOSITORY = Symbol('REFRESH_TOKEN_REPOSITORY');

export interface IRefreshTokenRepository {
  findByTokenHash(tokenHash: string): Promise<RefreshToken | null>;
  save(token: RefreshToken): Promise<void>;
  markUsed(tokenHash: string, at: Date): Promise<boolean>;
  revokeFamily(familyId: string, at?: Date): Promise<void>;
  isFamilyRevoked(familyId: string): Promise<boolean>;
  revokeAllByUserId(userId: number, at?: Date): Promise<void>;
  deleteExpiredFamilies(before: Date): Promise<number>;
}
