import { Injectable } from '@nestjs/common';
import { TokenService } from '@nestjs/authentication';
import type { IUseCase } from '../../../../shared/application/use-case.interface.js';
import type {
  RefreshTokenInput,
  TokenPairResponse,
} from '../dtos/auth.schemas.js';

@Injectable()
export class RefreshTokenUseCase
  implements IUseCase<RefreshTokenInput, TokenPairResponse>
{
  constructor(private readonly tokenService: TokenService) {}

  async execute(input: RefreshTokenInput): Promise<TokenPairResponse> {
    const tokens = await this.tokenService.refresh(input.refreshToken);
    return {
      accessToken: tokens.accessToken,
      expiresIn: tokens.expiresIn,
      refreshToken: tokens.refreshToken,
    };
  }
}
