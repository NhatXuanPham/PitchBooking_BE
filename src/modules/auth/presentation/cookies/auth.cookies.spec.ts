import type { Request, Response } from 'express';
import { describe, expect, it, vi } from 'vitest';
import {
  ACCESS_TOKEN_COOKIE_NAME,
  ACCESS_TOKEN_COOKIE_PATH,
  clearAuthCookies,
  extractCookieValue,
  extractRefreshTokenFromCookie,
  parseDurationToMs,
  REFRESH_TOKEN_COOKIE_NAME,
  REFRESH_TOKEN_COOKIE_PATH,
  setAuthCookies,
} from './auth.cookies.js';

describe('auth.cookies', () => {
  it('parses duration strings into milliseconds', () => {
    expect(parseDurationToMs('30s')).toBe(30_000);
    expect(parseDurationToMs('15m')).toBe(15 * 60 * 1_000);
    expect(parseDurationToMs('2h')).toBe(2 * 60 * 60 * 1_000);
    expect(parseDurationToMs('14d')).toBe(14 * 24 * 60 * 60 * 1_000);
    expect(parseDurationToMs(undefined, 1234)).toBe(1234);
    expect(parseDurationToMs('invalid', 1234)).toBe(1234);
  });

  it('sets HttpOnly access and refresh token cookies with expected flags', () => {
    const cookieMock = vi.fn();
    const res = { cookie: cookieMock } as unknown as Response;

    setAuthCookies(
      res,
      {
        accessToken: 'at_secret',
        accessExpiresInSec: 900,
        refreshToken: 'rt_secret',
        refreshMaxAgeMs: 60_000,
      },
      true,
    );

    expect(cookieMock).toHaveBeenNthCalledWith(
      1,
      ACCESS_TOKEN_COOKIE_NAME,
      'at_secret',
      {
        httpOnly: true,
        secure: true,
        sameSite: 'lax',
        path: ACCESS_TOKEN_COOKIE_PATH,
        maxAge: 900_000,
      },
    );
    expect(cookieMock).toHaveBeenNthCalledWith(
      2,
      REFRESH_TOKEN_COOKIE_NAME,
      'rt_secret',
      {
        httpOnly: true,
        secure: true,
        sameSite: 'lax',
        path: REFRESH_TOKEN_COOKIE_PATH,
        maxAge: 60_000,
      },
    );
  });

  it('clears both auth cookies with matching flags', () => {
    const clearCookieMock = vi.fn();
    const res = { clearCookie: clearCookieMock } as unknown as Response;

    clearAuthCookies(res, false);

    expect(clearCookieMock).toHaveBeenNthCalledWith(
      1,
      ACCESS_TOKEN_COOKIE_NAME,
      {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        path: ACCESS_TOKEN_COOKIE_PATH,
      },
    );
    expect(clearCookieMock).toHaveBeenNthCalledWith(
      2,
      REFRESH_TOKEN_COOKIE_NAME,
      {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        path: REFRESH_TOKEN_COOKIE_PATH,
      },
    );
  });

  it('extracts cookie values from Cookie header', () => {
    const cookieHeader = `theme=dark; ${ACCESS_TOKEN_COOKIE_NAME}=jwt.token; ${REFRESH_TOKEN_COOKIE_NAME}=abc%3D123`;
    expect(extractCookieValue(cookieHeader, ACCESS_TOKEN_COOKIE_NAME)).toBe(
      'jwt.token',
    );

    const req = { headers: { cookie: cookieHeader } } as unknown as Request;
    expect(extractRefreshTokenFromCookie(req)).toBe('abc=123');
    expect(
      extractRefreshTokenFromCookie({ headers: {} } as unknown as Request),
    ).toBeUndefined();
  });
});
