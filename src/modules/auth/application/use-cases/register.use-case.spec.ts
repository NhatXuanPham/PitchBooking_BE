import { PasswordHasher } from '@nestjs/authentication';
import { describe, expect, it, vi } from 'vitest';
import { ROLE_CODES } from '../../../users/domain/constants/role.constants.js';
import { User } from '../../../users/domain/entities/user.entity.js';
import type { IUserRepository } from '../../../users/domain/repositories/user.repository.interface.js';
import { Email } from '../../../users/domain/value-objects/email.vo.js';
import { Username } from '../../../users/domain/value-objects/username.vo.js';
import { RegisterUseCase } from './register.use-case.js';

function makeUser(): User {
  const now = new Date('2026-12-20T00:00:00Z');
  return User.reconstitute(
    {
      username: Username.create('jane.doe'),
      email: Email.create('jane@example.com'),
      isActive: true,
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

describe('RegisterUseCase', () => {
  it('hashes password, normalizes username/email, and assigns CUSTOMER role', async () => {
    const createdUser = makeUser();
    const createMock = vi.fn().mockResolvedValue(createdUser);
    const userRepository: IUserRepository = {
      findById: vi.fn(),
      findCredentialsByIdentifier: vi.fn(),
      create: createMock,
      updatePasswordHash: vi.fn(),
    };
    const passwordHasher = new PasswordHasher({ logN: 10 });
    const useCase = new RegisterUseCase(userRepository, passwordHasher);

    const result = await useCase.execute({
      username: '  Jane.Doe ',
      email: '  JANE@Example.COM ',
      password: 'Password123!',
    });

    expect(createMock).toHaveBeenCalledTimes(1);
    const createCall = createMock.mock.calls[0]?.[0];
    expect(createCall?.username.value).toBe('jane.doe');
    expect(createCall?.email.value).toBe('jane@example.com');
    expect(createCall?.roleCode).toBe(ROLE_CODES.CUSTOMER);
    expect(createCall?.passwordHash).toBeDefined();
    expect(createCall?.passwordHash).not.toBe('Password123!');
    expect(
      await passwordHasher.verify('Password123!', createCall?.passwordHash),
    ).toBe(true);

    expect(result).toEqual({
      id: 1,
      username: 'jane.doe',
      email: 'jane@example.com',
      isActive: true,
      isEmailVerified: false,
      fullName: null,
      phoneNumber: null,
      address: null,
      dateOfBirth: null,
      gender: null,
      roles: [ROLE_CODES.CUSTOMER],
      createdAt: createdUser.createdAt,
      updatedAt: createdUser.updatedAt,
    });
  });
});
