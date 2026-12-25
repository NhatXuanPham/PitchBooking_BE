import type { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { describe, expect, it, vi } from 'vitest';
import { UnauthorizedDomainError } from '../../../../shared/domain/domain.error.js';
import type { LoginUseCase } from '../../application/use-cases/login.use-case.js';
import type { LogoutAllUseCase } from '../../application/use-cases/logout-all.use-case.js';
import type { LogoutUseCase } from '../../application/use-cases/logout.use-case.js';
import type { RefreshTokenUseCase } from '../../application/use-cases/refresh-token.use-case.js';
import type { RegisterUseCase } from '../../application/use-cases/register.use-case.js';
import {
  ACCESS_TOKEN_COOKIE_NAME,
  ACCESS_TOKEN_COOKIE_PATH,
  REFRESH_TOKEN_COOKIE_NAME,
  REFRESH_TOKEN_COOKIE_PATH,
} from '../cookies/auth.cookies.js';
import { AuthController } from './auth.controller.js';

function createController() {
  const registerExecute = vi.fn();
  const loginExecute = vi.fn();
  const refreshExecute = vi.fn();
  const logoutExecute = vi.fn();
  const logoutAllExecute = vi.fn();

  const registerUseCase = {
    execute: registerExecute,
  } as unknown as RegisterUseCase;
  const loginUseCase = { execute: loginExecute } as unknown as LoginUseCase;
  const refreshTokenUseCase = {
    execute: refreshExecute,
  } as unknown as RefreshTokenUseCase;
  const logoutUseCase = { execute: logoutExecute } as unknown as LogoutUseCase;
  const logoutAllUseCase = {
    execute: logoutAllExecute,
  } as unknown as LogoutAllUseCase;
  const configService = {
    get: vi.fn((key: string) => {
      if (key === 'NODE_ENV') return 'development';
      if (key === 'JWT_REFRESH_TTL') return '7d';
      return undefined;
    }),
  } as unknown as ConfigService;

  const controller = new AuthController(
    registerUseCase,
    loginUseCase,
    refreshTokenUseCase,
    logoutUseCase,
    logoutAllUseCase,
    configService,
  );

  return {
    controller,
    loginExecute,
    refreshExecute,
    logoutExecute,
    logoutAllExecute,
  };
}

describe('AuthController (HttpOnly access & refresh cookies)', () => {
  it('sets both cookies on login and omits tokens from response body', async () => {
    const { controller, loginExecute } = createController();
    const user = { id: 1, email: 'nhat@example.com' };
    loginExecute.mockResolvedValue({
      accessToken: 'access-jwt',
      expiresIn: 900,
      refreshToken: 'refresh-secret',
      user: user as never,
    });

    const cookieMock = vi.fn();
    const res = { cookie: cookieMock } as unknown as Response;

    const body = await controller.login(
      { identifier: 'nhat@example.com', password: 'Password123!' },
      res,
    );

    expect(cookieMock).toHaveBeenNthCalledWith(
      1,
      ACCESS_TOKEN_COOKIE_NAME,
      'access-jwt',
      {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        path: ACCESS_TOKEN_COOKIE_PATH,
        maxAge: 900_000,
      },
    );
    expect(cookieMock).toHaveBeenNthCalledWith(
      2,
      REFRESH_TOKEN_COOKIE_NAME,
      'refresh-secret',
      {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        path: REFRESH_TOKEN_COOKIE_PATH,
        maxAge: 7 * 24 * 60 * 60 * 1_000,
      },
    );
    expect(body).toEqual({ expiresIn: 900, user });
    expect('accessToken' in body).toBe(false);
    expect('refreshToken' in body).toBe(false);
  });

  it('rotates both cookies on refresh and rejects when refresh cookie is missing', async () => {
    const { controller, refreshExecute } = createController();
    refreshExecute.mockResolvedValue({
      accessToken: 'new-access',
      expiresIn: 900,
      refreshToken: 'new-refresh',
    });

    const cookieMock = vi.fn();
    const res = { cookie: cookieMock } as unknown as Response;
    const req = {
      headers: { cookie: `${REFRESH_TOKEN_COOKIE_NAME}=old-refresh` },
    } as unknown as Request;

    const body = await controller.refresh(req, res);

    expect(refreshExecute).toHaveBeenCalledWith({
      refreshToken: 'old-refresh',
    });
    expect(cookieMock).toHaveBeenNthCalledWith(
      1,
      ACCESS_TOKEN_COOKIE_NAME,
      'new-access',
      expect.objectContaining({ httpOnly: true, path: ACCESS_TOKEN_COOKIE_PATH }),
    );
    expect(cookieMock).toHaveBeenNthCalledWith(
      2,
      REFRESH_TOKEN_COOKIE_NAME,
      'new-refresh',
      expect.objectContaining({
        httpOnly: true,
        path: REFRESH_TOKEN_COOKIE_PATH,
      }),
    );
    expect(body).toEqual({ expiresIn: 900 });

    await expect(
      controller.refresh({ headers: {} } as unknown as Request, res),
    ).rejects.toBeInstanceOf(UnauthorizedDomainError);
  });

  it('revokes token from cookie and clears both cookies on logout', async () => {
    const { controller, logoutExecute } = createController();
    const clearCookieMock = vi.fn();
    const res = { clearCookie: clearCookieMock } as unknown as Response;
    const req = {
      headers: { cookie: `${REFRESH_TOKEN_COOKIE_NAME}=active-refresh` },
    } as unknown as Request;

    await controller.logout(req, res);

    expect(logoutExecute).toHaveBeenCalledWith({
      refreshToken: 'active-refresh',
    });
    expect(clearCookieMock).toHaveBeenNthCalledWith(
      1,
      ACCESS_TOKEN_COOKIE_NAME,
      expect.objectContaining({ httpOnly: true, path: ACCESS_TOKEN_COOKIE_PATH }),
    );
    expect(clearCookieMock).toHaveBeenNthCalledWith(
      2,
      REFRESH_TOKEN_COOKIE_NAME,
      expect.objectContaining({
        httpOnly: true,
        path: REFRESH_TOKEN_COOKIE_PATH,
      }),
    );
  });

  it('revokes all sessions and clears both cookies on logoutAll', async () => {
    const { controller, logoutAllExecute } = createController();
    const clearCookieMock = vi.fn();
    const res = { clearCookie: clearCookieMock } as unknown as Response;

    await controller.logoutAll(42, res);

    expect(logoutAllExecute).toHaveBeenCalledWith(42);
    expect(clearCookieMock).toHaveBeenNthCalledWith(
      1,
      ACCESS_TOKEN_COOKIE_NAME,
      expect.objectContaining({ httpOnly: true, path: ACCESS_TOKEN_COOKIE_PATH }),
    );
    expect(clearCookieMock).toHaveBeenNthCalledWith(
      2,
      REFRESH_TOKEN_COOKIE_NAME,
      expect.objectContaining({
        httpOnly: true,
        path: REFRESH_TOKEN_COOKIE_PATH,
      }),
    );
  });
});
