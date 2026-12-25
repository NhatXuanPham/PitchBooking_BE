import type { TokenService } from '@nestjs/authentication';
import { describe, expect, it, vi } from 'vitest';
import { LogoutAllUseCase } from './logout-all.use-case.js';
import { LogoutUseCase } from './logout.use-case.js';

describe('LogoutUseCase & LogoutAllUseCase', () => {
  it('revokes a single refresh token family on logout', async () => {
    const revokeMock = vi.fn().mockResolvedValue(true);
    const tokenService = { revoke: revokeMock } as unknown as TokenService;

    const useCase = new LogoutUseCase(tokenService);
    await useCase.execute({ refreshToken: 'refresh-token-1' });

    expect(revokeMock).toHaveBeenCalledWith('refresh-token-1');
  });

  it('revokes all refresh token families for user on logout-all', async () => {
    const revokeAllMock = vi.fn().mockResolvedValue(undefined);
    const tokenService = {
      revokeAll: revokeAllMock,
    } as unknown as TokenService;

    const useCase = new LogoutAllUseCase(tokenService);
    await useCase.execute(42);

    expect(revokeAllMock).toHaveBeenCalledWith('42');
  });
});
