import { type ExecutionContext, Inject, Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  JwtBearerProvider,
  type JwtClaims,
} from '@nestjs/authentication';
import type { User } from '../../../users/domain/entities/user.entity.js';
import {
  USER_REPOSITORY,
  type IUserRepository,
} from '../../../users/domain/repositories/user.repository.interface.js';
import {
  ACCESS_TOKEN_COOKIE_NAME,
  extractCookieValue,
} from '../../presentation/cookies/auth.cookies.js';

@Injectable()
export class JwtAuthProvider extends JwtBearerProvider<User> {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this, { order: 1 });
  }

  protected override header(
    context: ExecutionContext,
    name: string,
  ): string | undefined {
    const existing = super.header(context, name);
    if (existing !== undefined || name.toLowerCase() !== 'authorization') {
      return existing;
    }

    const cookieHeader = super.header(context, 'cookie');
    const accessToken = extractCookieValue(
      cookieHeader,
      ACCESS_TOKEN_COOKIE_NAME,
    );
    return accessToken ? `Bearer ${accessToken}` : undefined;
  }

  async validate({ sub }: JwtClaims): Promise<User | null> {
    if (!sub) {
      return null;
    }

    const userId = Number(sub);
    if (!Number.isInteger(userId) || userId <= 0) {
      return null;
    }

    const user = await this.userRepository.findById(userId);
    if (!user || !user.isActive) {
      return null;
    }

    return user;
  }
}
