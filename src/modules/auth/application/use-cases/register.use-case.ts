import { Inject, Injectable } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import type { IUseCase } from '../../../../shared/application/use-case.interface.js';
import {
  toUserResponse,
  type UserResponse,
} from '../../../users/application/dtos/user.response.js';
import { ROLE_CODES } from '../../../users/domain/constants/role.constants.js';
import {
  USER_REPOSITORY,
  type IUserRepository,
} from '../../../users/domain/repositories/user.repository.interface.js';
import { Email } from '../../../users/domain/value-objects/email.vo.js';
import { Username } from '../../../users/domain/value-objects/username.vo.js';
import type { RegisterInput } from '../dtos/auth.schemas.js';

@Injectable()
export class RegisterUseCase implements IUseCase<RegisterInput, UserResponse> {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async execute(input: RegisterInput): Promise<UserResponse> {
    const username = Username.create(input.username);
    const email = Email.create(input.email);
    const passwordHash = await this.passwordHasher.hash(input.password);
    const user = await this.userRepository.create({
      username,
      email,
      passwordHash,
      roleCode: ROLE_CODES.CUSTOMER,
    });

    return toUserResponse(user);
  }
}
