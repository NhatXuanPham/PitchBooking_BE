import { Injectable } from '@nestjs/common';
import { TokenService } from '@nestjs/authentication';
import type { IUseCase } from '../../../../shared/application/use-case.interface.js';
import type { RefreshTokenInput } from '../dtos/auth.schemas.js';

@Injectable()
export class LogoutUseCase implements IUseCase<RefreshTokenInput, void> {
  constructor(private readonly tokenService: TokenService) {}

  async execute(input: RefreshTokenInput): Promise<void> {
    await this.tokenService.revoke(input.refreshToken);
  }
}
