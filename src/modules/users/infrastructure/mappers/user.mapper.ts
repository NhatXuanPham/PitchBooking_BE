import type { Prisma } from '../../../../generated/prisma/client.js';
import type { RoleCode } from '../../domain/constants/role.constants.js';
import { User } from '../../domain/entities/user.entity.js';
import { Email } from '../../domain/value-objects/email.vo.js';
import { Username } from '../../domain/value-objects/username.vo.js';

export const userWithRolesInclude = {
  userRoles: {
    include: {
      role: true,
    },
  },
} satisfies Prisma.UserInclude;

export type PrismaUserWithRoles = Prisma.UserGetPayload<{
  include: typeof userWithRolesInclude;
}>;

export class UserMapper {
  static toDomain(raw: PrismaUserWithRoles): User {
    return User.reconstitute(
      {
        username: Username.create(raw.username),
        email: Email.create(raw.email),
        isActive: raw.isActive,
        isEmailVerified: raw.isEmailVerified,
        fullName: raw.fullName,
        phoneNumber: raw.phoneNumber,
        address: raw.address,
        dateOfBirth: raw.dateOfBirth,
        gender: raw.gender,
        roles: raw.userRoles
          .filter((ur) => ur.role.isActive)
          .map((ur) => ur.role.code as RoleCode),
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
      },
      raw.id,
    );
  }
}
