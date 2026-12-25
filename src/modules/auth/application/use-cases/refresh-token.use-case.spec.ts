import type { TokenService } from '@nestjs/authentication';
import { describe, expect, it, vi } from 'vitest';
import { RefreshTokenUseCase } from './refresh-token.use-case.js';

describe('RefreshTokenUseCase', () => {
  it('rotates the refresh token via TokenService and returns a new token pair', async () => {
    const refreshMock = vi.fn().mockResolvedValue({
      accessToken: 'new-access',
      expiresIn: 900,
      refreshToken: 'new-refresh',
    });
    const tokenService = {
      refresh: refreshMock,
    } as unknown as TokenService;

    const useCase = new RefreshTokenUseCase(tokenService);
    const result = await useCase.execute({ refreshToken: 'old-refresh' });

    expect(refreshMock).toHaveBeenCalledWith('old-refresh');
    expect(result).toEqual({
      accessToken: 'new-access',
      expiresIn: 900,
      refreshToken: 'new-refresh',
    });
  });
});
