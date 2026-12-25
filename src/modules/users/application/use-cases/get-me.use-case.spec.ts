import { describe, expect, it } from 'vitest';
import { ROLE_CODES } from '../../domain/constants/role.constants.js';
import { User } from '../../domain/entities/user.entity.js';
import { Email } from '../../domain/value-objects/email.vo.js';
import { Username } from '../../domain/value-objects/username.vo.js';
import { GetMeUseCase } from './get-me.use-case.js';

describe('GetMeUseCase', () => {
  it('maps the authenticated user entity to UserResponse', () => {
    const now = new Date('2026-12-20T00:00:00Z');
    const user = User.reconstitute(
      {
        username: Username.create('jane.doe'),
        email: Email.create('jane@example.com'),
        isActive: true,
        isEmailVerified: true,
        fullName: 'Jane Doe',
        phoneNumber: '0901234567',
        address: null,
        dateOfBirth: null,
        gender: null,
        roles: [ROLE_CODES.CUSTOMER],
        createdAt: now,
        updatedAt: now,
      },
      7,
    );

    const useCase = new GetMeUseCase();
    const result = useCase.execute(user);

    expect(result).toEqual({
      id: 7,
      username: 'jane.doe',
      email: 'jane@example.com',
      isActive: true,
      isEmailVerified: true,
      fullName: 'Jane Doe',
      phoneNumber: '0901234567',
      address: null,
      dateOfBirth: null,
      gender: null,
      roles: [ROLE_CODES.CUSTOMER],
      createdAt: now,
      updatedAt: now,
    });
  });
});
