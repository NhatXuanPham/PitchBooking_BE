import type { CookieOptions, Request, Response } from 'express';

export const ACCESS_TOKEN_COOKIE_NAME = 'access_token';
export const ACCESS_TOKEN_COOKIE_PATH = '/';

export const REFRESH_TOKEN_COOKIE_NAME = 'refresh_token';
export const REFRESH_TOKEN_COOKIE_PATH = '/auth';

const DEFAULT_REFRESH_TTL_MS = 14 * 24 * 60 * 60 * 1000;

const DURATION_MULTIPLIERS_MS: Record<string, number> = {
  s: 1_000,
  m: 60 * 1_000,
  h: 60 * 60 * 1_000,
  d: 24 * 60 * 60 * 1_000,
};

export function parseDurationToMs(
  duration: string | undefined,
  fallbackMs = DEFAULT_REFRESH_TTL_MS,
): number {
  if (!duration) {
    return fallbackMs;
  }

  const match = /^(\d+)([smhd])$/i.exec(duration.trim());
  if (!match) {
    return fallbackMs;
  }

  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multiplier = DURATION_MULTIPLIERS_MS[unit];

  if (!Number.isFinite(amount) || amount <= 0 || !multiplier) {
    return fallbackMs;
  }

  return amount * multiplier;
}

function buildCookieOptions(
  path: string,
  isProduction: boolean,
  maxAgeMs?: number,
): CookieOptions {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path,
    ...(maxAgeMs !== undefined ? { maxAge: maxAgeMs } : {}),
  };
}

export function setAuthCookies(
  res: Response,
  tokens: {
    accessToken: string;
    accessExpiresInSec: number;
    refreshToken: string;
    refreshMaxAgeMs: number;
  },
  isProduction: boolean,
): void {
  res.cookie(
    ACCESS_TOKEN_COOKIE_NAME,
    tokens.accessToken,
    buildCookieOptions(
      ACCESS_TOKEN_COOKIE_PATH,
      isProduction,
      tokens.accessExpiresInSec * 1_000,
    ),
  );
  res.cookie(
    REFRESH_TOKEN_COOKIE_NAME,
    tokens.refreshToken,
    buildCookieOptions(
      REFRESH_TOKEN_COOKIE_PATH,
      isProduction,
      tokens.refreshMaxAgeMs,
    ),
  );
}

export function clearAuthCookies(res: Response, isProduction: boolean): void {
  res.clearCookie(
    ACCESS_TOKEN_COOKIE_NAME,
    buildCookieOptions(ACCESS_TOKEN_COOKIE_PATH, isProduction),
  );
  res.clearCookie(
    REFRESH_TOKEN_COOKIE_NAME,
    buildCookieOptions(REFRESH_TOKEN_COOKIE_PATH, isProduction),
  );
}

export function extractCookieValue(
  cookieHeader: string | undefined,
  cookieName: string,
): string | undefined {
  if (!cookieHeader) {
    return undefined;
  }

  for (const part of cookieHeader.split(';')) {
    const separatorIndex = part.indexOf('=');
    if (separatorIndex === -1) {
      continue;
    }

    const name = part.slice(0, separatorIndex).trim();
    if (name !== cookieName) {
      continue;
    }

    const rawValue = part.slice(separatorIndex + 1).trim();
    if (!rawValue) {
      return undefined;
    }

    try {
      return decodeURIComponent(rawValue);
    } catch {
      return rawValue;
    }
  }

  return undefined;
}

export function extractRefreshTokenFromCookie(
  req: Request,
): string | undefined {
  return extractCookieValue(req.headers.cookie, REFRESH_TOKEN_COOKIE_NAME);
}
