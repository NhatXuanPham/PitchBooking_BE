import type { AuthenticationStorage } from '@nestjs/authentication';
import { describe, expect, it, vi } from 'vitest';
import { RefreshToken } from '../../domain/entities/refresh-token.entity.js';
import type { IRefreshTokenRepository } from '../../domain/repositories/refresh-token.repository.interface.js';
import { PrismaRefreshTokenStore } from './prisma-refresh-token.store.js';

describe('PrismaRefreshTokenStore', () => {
  const createdAt = new Date('2026-12-24T00:00:00Z');
  const expiresAt = new Date('2027-01-07T00:00:00Z');
  const familyExpiresAt = new Date('2027-01-23T00:00:00Z');

  it('registers itself in AuthenticationStorage and maps optional fields as undefined', async () => {
    const entity = RefreshToken.reconstitute(
      {
        userId: 42,
        tokenHash: 'sha256-hash',
        familyId: 'family-1',
        revoked: false,
        revokedAt: null,
        usedAt: null,
        expiresAt,
        familyExpiresAt,
        claims: null,
        createdAt,
      },
      10,
    );

    const findByTokenHashMock = vi.fn().mockResolvedValue(entity);
    const repo: IRefreshTokenRepository = {
      findByTokenHash: findByTokenHashMock,
      save: vi.fn(),
      markUsed: vi.fn(),
      revokeFamily: vi.fn(),
      isFamilyRevoked: vi.fn(),
      revokeAllByUserId: vi.fn(),
      deleteExpiredFamilies: vi.fn(),
    };
    const registerSourceMock = vi.fn();
    const storage = {
      registerSource: registerSourceMock,
    } as unknown as AuthenticationStorage;

    const store = new PrismaRefreshTokenStore(repo, storage);

    expect(registerSourceMock).toHaveBeenCalledWith({ refreshTokens: store });

    const record = await store.getRefreshToken('sha256-hash');
    expect(record).toEqual({
      id: 'sha256-hash',
      familyId: 'family-1',
      userId: '42',
      createdAt,
      expiresAt,
      familyExpiresAt,
    });
    expect(record).not.toHaveProperty('usedAt');
    expect(record).not.toHaveProperty('claims');
  });

  it('saves refresh token entity and cleans expired families', async () => {
    const saveMock = vi.fn().mockResolvedValue(undefined);
    const deleteExpiredMock = vi.fn().mockResolvedValue(0);
    const repo: IRefreshTokenRepository = {
      findByTokenHash: vi.fn(),
      save: saveMock,
      markUsed: vi.fn(),
      revokeFamily: vi.fn(),
      isFamilyRevoked: vi.fn(),
      revokeAllByUserId: vi.fn(),
      deleteExpiredFamilies: deleteExpiredMock,
    };
    const storage = {
      registerSource: vi.fn(),
    } as unknown as AuthenticationStorage;

    const store = new PrismaRefreshTokenStore(repo, storage);
    await store.saveRefreshToken({
      id: 'sha256-hash',
      familyId: 'family-1',
      userId: '42',
      createdAt,
      expiresAt,
      familyExpiresAt,
      claims: { amr: ['pwd'] },
    });

    expect(saveMock).toHaveBeenCalledTimes(1);
    const saved = saveMock.mock.calls[0]?.[0] as RefreshToken;
    expect(saved.userId).toBe(42);
    expect(saved.tokenHash).toBe('sha256-hash');
    expect(saved.familyId).toBe('family-1');
    expect(deleteExpiredMock).toHaveBeenCalledWith(createdAt);
  });
});

