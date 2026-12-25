import type { ExecutionContext } from '@nestjs/common';
import type { AuthenticationRegistry } from '@nestjs/authentication';
import { describe, expect, it, vi } from 'vitest';
import { ROLE_CODES } from '../../../users/domain/constants/role.constants.js';
import { User } from '../../../users/domain/entities/user.entity.js';
import type { IUserRepository } from '../../../users/domain/repositories/user.repository.interface.js';
import { Email } from '../../../users/domain/value-objects/email.vo.js';
import { Username } from '../../../users/domain/value-objects/username.vo.js';
import { ACCESS_TOKEN_COOKIE_NAME } from '../../presentation/cookies/auth.cookies.js';
import { JwtAuthProvider } from './jwt-auth.provider.js';

function makeUser(isActive = true): User {
  const now = new Date('2026-12-20T00:00:00Z');
  return User.reconstitute(
    {
      username: Username.create('jane.doe'),
      email: Email.create('jane@example.com'),
      isActive,
      isEmailVerified: false,
      fullName: null,
      phoneNumber: null,
      address: null,
      dateOfBirth: null,
      gender: null,
      roles: [ROLE_CODES.CUSTOMER],
      createdAt: now,
      updatedAt: now,
    },
    5,
  );
}

describe('JwtAuthProvider', () => {
  it('returns active user for valid numeric sub claim', async () => {
    const user = makeUser(true);
    const findByIdMock = vi.fn().mockResolvedValue(user);
    const userRepository: IUserRepository = {
      findById: findByIdMock,
      findCredentialsByIdentifier: vi.fn(),
      create: vi.fn(),
      updatePasswordHash: vi.fn(),
    };
    const registerProviderMock = vi.fn();
    const registry = {
      registerProvider: registerProviderMock,
    } as unknown as AuthenticationRegistry;

    const provider = new JwtAuthProvider(userRepository, registry);

    expect(registerProviderMock).toHaveBeenCalledWith(provider, {
      order: 1,
    });
    expect(await provider.validate({ sub: '5' })).toBe(user);
    expect(findByIdMock).toHaveBeenCalledWith(5);
  });

  it('returns null for missing, non-numeric, or inactive users', async () => {
    const inactiveUser = makeUser(false);
    const userRepository: IUserRepository = {
      findById: vi.fn().mockResolvedValue(inactiveUser),
      findCredentialsByIdentifier: vi.fn(),
      create: vi.fn(),
      updatePasswordHash: vi.fn(),
    };
    const registry = {
      registerProvider: vi.fn(),
    } as unknown as AuthenticationRegistry;

    const provider = new JwtAuthProvider(userRepository, registry);

    expect(await provider.validate({})).toBeNull();
    expect(await provider.validate({ sub: 'abc' })).toBeNull();
    expect(await provider.validate({ sub: '5' })).toBeNull();
  });

  it('falls back to access_token cookie when Authorization header is absent', () => {
    const userRepository: IUserRepository = {
      findById: vi.fn(),
      findCredentialsByIdentifier: vi.fn(),
      create: vi.fn(),
      updatePasswordHash: vi.fn(),
    };
    const registry = {
      registerProvider: vi.fn(),
    } as unknown as AuthenticationRegistry;

    const provider = new JwtAuthProvider(userRepository, registry);
    const readHeader = (
      provider as unknown as {
        header(context: ExecutionContext, name: string): string | undefined;
      }
    ).header.bind(provider);

    const makeHttpContext = (headers: Record<string, string>) =>
      ({
        getType: () => 'http',
        switchToHttp: () => ({
          getRequest: () => ({ headers }),
        }),
      }) as unknown as ExecutionContext;

    expect(
      readHeader(
        makeHttpContext({
          cookie: `theme=light; ${ACCESS_TOKEN_COOKIE_NAME}=cookie.jwt.token`,
        }),
        'authorization',
      ),
    ).toBe('Bearer cookie.jwt.token');

    expect(
      readHeader(
        makeHttpContext({
          authorization: 'Bearer header.jwt.token',
          cookie: `${ACCESS_TOKEN_COOKIE_NAME}=cookie.jwt.token`,
        }),
        'authorization',
      ),
    ).toBe('Bearer header.jwt.token');

    expect(readHeader(makeHttpContext({}), 'authorization')).toBeUndefined();
  });
});
