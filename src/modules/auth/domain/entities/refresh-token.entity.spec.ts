import { describe, expect, it } from 'vitest';
import { RefreshToken } from './refresh-token.entity.js';

describe('RefreshToken Entity', () => {
  const createdAt = new Date('2026-12-24T00:00:00Z');
  const expiresAt = new Date('2027-01-07T00:00:00Z');
  const familyExpiresAt = new Date('2027-01-23T00:00:00Z');

  it('is valid when active, unused, and unexpired', () => {
    const token = RefreshToken.create({
      userId: 1,
      tokenHash: 'hash-1',
      familyId: 'fam-1',
      createdAt,
      expiresAt,
      familyExpiresAt,
      claims: { amr: ['pwd'] },
    });

    const now = new Date('2026-12-25T00:00:00Z');
    expect(token.isExpired(now)).toBe(false);
    expect(token.isUsed()).toBe(false);
    expect(token.isValid(now)).toBe(true);
  });

  it('becomes invalid when revoked, used, or expired', () => {
    const token = RefreshToken.create({
      userId: 1,
      tokenHash: 'hash-2',
      familyId: 'fam-1',
      createdAt,
      expiresAt,
      familyExpiresAt,
      claims: null,
    });

    expect(token.isExpired(new Date('2027-01-08T00:00:00Z'))).toBe(true);
    expect(token.isValid(new Date('2027-01-08T00:00:00Z'))).toBe(false);

    const revokedAt = new Date('2026-12-25T01:00:00Z');
    token.revoke(revokedAt);
    expect(token.revoked).toBe(true);
    expect(token.revokedAt).toEqual(revokedAt);
    expect(token.isValid(new Date('2026-12-25T00:00:00Z'))).toBe(false);
  });
});
