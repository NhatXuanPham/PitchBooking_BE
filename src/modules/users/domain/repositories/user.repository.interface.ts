import type { RoleCode } from '../constants/role.constants.js';
import type { User } from '../entities/user.entity.js';
import type { Email } from '../value-objects/email.vo.js';
import type { Username } from '../value-objects/username.vo.js';

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

export interface UserCredentials {
  user: User;
  passwordHash: string;
}

export interface CreateUserInput {
  username: Username;
  email: Email;
  passwordHash: string;
  roleCode: RoleCode;
}

export interface IUserRepository {
  findById(id: number): Promise<User | null>;
  findCredentialsByIdentifier(
    identifier: string,
  ): Promise<UserCredentials | null>;
  create(input: CreateUserInput): Promise<User>;
  updatePasswordHash(userId: number, passwordHash: string): Promise<void>;
}
