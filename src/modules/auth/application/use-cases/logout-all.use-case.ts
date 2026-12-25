import { Injectable } from '@nestjs/common';
import { TokenService } from '@nestjs/authentication';
import type { IUseCase } from '../../../../shared/application/use-case.interface.js';

@Injectable()
export class LogoutAllUseCase implements IUseCase<number, void> {
  constructor(private readonly tokenService: TokenService) {}

  async execute(userId: number): Promise<void> {
    await this.tokenService.revokeAll(String(userId));
  }
}
