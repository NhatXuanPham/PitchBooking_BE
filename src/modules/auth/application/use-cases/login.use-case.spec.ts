import { PasswordHasher, type TokenService } from '@nestjs/authentication';
import { describe, expect, it, vi } from 'vitest';
import {
  ForbiddenDomainError,
  UnauthorizedDomainError,
} from '../../../../shared/domain/domain.error.js';
import { ROLE_CODES } from '../../../users/domain/constants/role.constants.js';
import { User } from '../../../users/domain/entities/user.entity.js';
import type { IUserRepository } from '../../../users/domain/repositories/user.repository.interface.js';
import { Email } from '../../../users/domain/value-objects/email.vo.js';
import { Username } from '../../../users/domain/value-objects/username.vo.js';
import { LoginUseCase } from './login.use-case.js';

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
    1,
  );
}

describe('LoginUseCase', () => {
  it('issues tokens and returns user on valid credentials', async () => {
    const passwordHasher = new PasswordHasher({ logN: 10 });
    const passwordHash = await passwordHasher.hash('Password123!');
    const user = makeUser(true);

    const userRepository: IUserRepository = {
      findById: vi.fn(),
      findCredentialsByIdentifier: vi
        .fn()
        .mockResolvedValue({ user, passwordHash }),
      create: vi.fn(),
      updatePasswordHash: vi.fn(),
    };
    const issueMock = vi.fn().mockResolvedValue({
      accessToken: 'access-jwt',
      expiresIn: 900,
      refreshToken: 'refresh-opaque',
    });
    const tokenService = {
      issue: issueMock,
    } as unknown as TokenService;

    const useCase = new LoginUseCase(
      userRepository,
      passwordHasher,
      tokenService,
    );

    const result = await useCase.execute({
      identifier: 'jane@example.com',
      password: 'Password123!',
    });

    expect(issueMock).toHaveBeenCalledWith('1', {
      method: 'password',
    });
    expect(result.accessToken).toBe('access-jwt');
    expect(result.refreshToken).toBe('refresh-opaque');
    expect(result.expiresIn).toBe(900);
    expect(result.user.email).toBe('jane@example.com');
    expect(result.user.roles).toEqual([ROLE_CODES.CUSTOMER]);
  });

  it('throws UnauthorizedDomainError and still runs verify when account does not exist', async () => {
    const passwordHasher = new PasswordHasher({ logN: 10 });
    const verifySpy = vi.spyOn(passwordHasher, 'verify');

    const userRepository: IUserRepository = {
      findById: vi.fn(),
      findCredentialsByIdentifier: vi.fn().mockResolvedValue(null),
      create: vi.fn(),
      updatePasswordHash: vi.fn(),
    };
    const issueMock = vi.fn();
    const tokenService = { issue: issueMock } as unknown as TokenService;

    const useCase = new LoginUseCase(
      userRepository,
      passwordHasher,
      tokenService,
    );

    await expect(
      useCase.execute({
        identifier: 'missing@example.com',
        password: 'Password123!',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedDomainError);

    expect(verifySpy).toHaveBeenCalledWith('Password123!', undefined);
    expect(issueMock).not.toHaveBeenCalled();
  });

  it('throws UnauthorizedDomainError on wrong password', async () => {
    const passwordHasher = new PasswordHasher({ logN: 10 });
    const passwordHash = await passwordHasher.hash('CorrectPassword123!');
    const user = makeUser(true);

    const userRepository: IUserRepository = {
      findById: vi.fn(),
      findCredentialsByIdentifier: vi
        .fn()
        .mockResolvedValue({ user, passwordHash }),
      create: vi.fn(),
      updatePasswordHash: vi.fn(),
    };
    const tokenService = { issue: vi.fn() } as unknown as TokenService;

    const useCase = new LoginUseCase(
      userRepository,
      passwordHasher,
      tokenService,
    );

    await expect(
      useCase.execute({
        identifier: 'jane.doe',
        password: 'WrongPassword!',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedDomainError);
  });

  it('throws ForbiddenDomainError when account is deactivated', async () => {
    const passwordHasher = new PasswordHasher({ logN: 10 });
    const passwordHash = await passwordHasher.hash('Password123!');
    const user = makeUser(false);

    const userRepository: IUserRepository = {
      findById: vi.fn(),
      findCredentialsByIdentifier: vi
        .fn()
        .mockResolvedValue({ user, passwordHash }),
      create: vi.fn(),
      updatePasswordHash: vi.fn(),
    };
    const tokenService = { issue: vi.fn() } as unknown as TokenService;

    const useCase = new LoginUseCase(
      userRepository,
      passwordHasher,
      tokenService,
    );

    await expect(
      useCase.execute({
        identifier: 'jane.doe',
        password: 'Password123!',
      }),
    ).rejects.toBeInstanceOf(ForbiddenDomainError);
  });
});
