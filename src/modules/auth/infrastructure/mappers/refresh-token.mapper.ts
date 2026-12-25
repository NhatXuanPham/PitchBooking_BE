import type { RefreshToken as PrismaRefreshToken } from '../../../../generated/prisma/client.js';
import { RefreshToken } from '../../domain/entities/refresh-token.entity.js';

export class RefreshTokenMapper {
  static toDomain(raw: PrismaRefreshToken): RefreshToken {
    const claims =
      raw.claims &&
      typeof raw.claims === 'object' &&
      !Array.isArray(raw.claims)
        ? (raw.claims as Record<string, unknown>)
        : null;

    return RefreshToken.reconstitute(
      {
        userId: raw.userId,
        tokenHash: raw.tokenHash,
        familyId: raw.familyId,
        revoked: raw.revoked,
        revokedAt: raw.revokedAt,
        usedAt: raw.usedAt,
        expiresAt: raw.expiresAt,
        familyExpiresAt: raw.familyExpiresAt,
        claims,
        createdAt: raw.createdAt,
      },
      raw.id,
    );
  }
}
