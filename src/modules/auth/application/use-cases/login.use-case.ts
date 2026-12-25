import { Inject, Injectable } from '@nestjs/common';
import { PasswordHasher, TokenService } from '@nestjs/authentication';
import type { IUseCase } from '../../../../shared/application/use-case.interface.js';
import {
  ForbiddenDomainError,
  UnauthorizedDomainError,
} from '../../../../shared/domain/domain.error.js';
import { toUserResponse } from '../../../users/application/dtos/user.response.js';
import {
  USER_REPOSITORY,
  type IUserRepository,
} from '../../../users/domain/repositories/user.repository.interface.js';
import type { AuthTokensResponse, LoginInput } from '../dtos/auth.schemas.js';

@Injectable()
export class LoginUseCase implements IUseCase<LoginInput, AuthTokensResponse> {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenService: TokenService,
  ) {}

  async execute(input: LoginInput): Promise<AuthTokensResponse> {
    const found = await this.userRepository.findCredentialsByIdentifier(
      input.identifier,
    );

    const isValid = await this.passwordHasher.verify(
      input.password,
      found?.passwordHash,
    );
    if (!isValid || !found) {
      throw new UnauthorizedDomainError('Invalid username/email or password');
    }

    if (!found.user.isActive) {
      throw new ForbiddenDomainError('Account is deactivated');
    }

    if (this.passwordHasher.needsRehash(found.passwordHash)) {
      const updatedHash = await this.passwordHasher.hash(input.password);
      await this.userRepository.updatePasswordHash(found.user.id, updatedHash);
    }

    const tokens = await this.tokenService.issue(String(found.user.id), {
      method: 'password',
    });

    return {
      accessToken: tokens.accessToken,
      expiresIn: tokens.expiresIn,
      refreshToken: tokens.refreshToken,
      user: toUserResponse(found.user),
    };
  }
}
