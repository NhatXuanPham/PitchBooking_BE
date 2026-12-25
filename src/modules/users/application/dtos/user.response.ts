import type { Gender } from '../../../../generated/prisma/enums.js';
import type { RoleCode } from '../../domain/constants/role.constants.js';
import type { User } from '../../domain/entities/user.entity.js';

export interface UserResponse {
  id: number;
  username: string;
  email: string;
  isActive: boolean;
  isEmailVerified: boolean;
  fullName: string | null;
  phoneNumber: string | null;
  address: string | null;
  dateOfBirth: Date | null;
  gender: Gender | null;
  roles: readonly RoleCode[];
  createdAt: Date;
  updatedAt: Date;
}

export function toUserResponse(user: User): UserResponse {
  return {
    id: user.id,
    username: user.username.value,
    email: user.email.value,
    isActive: user.isActive,
    isEmailVerified: user.isEmailVerified,
    fullName: user.fullName,
    phoneNumber: user.phoneNumber,
    address: user.address,
    dateOfBirth: user.dateOfBirth,
    gender: user.gender,
    roles: user.roles,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}
