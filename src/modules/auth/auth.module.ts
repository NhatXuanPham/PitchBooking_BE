import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module.js';
import { LoginUseCase } from './application/use-cases/login.use-case.js';
import { LogoutAllUseCase } from './application/use-cases/logout-all.use-case.js';
import { LogoutUseCase } from './application/use-cases/logout.use-case.js';
import { RefreshTokenUseCase } from './application/use-cases/refresh-token.use-case.js';
import { RegisterUseCase } from './application/use-cases/register.use-case.js';
import { REFRESH_TOKEN_REPOSITORY } from './domain/repositories/refresh-token.repository.interface.js';
import { JwtAuthProvider } from './infrastructure/providers/jwt-auth.provider.js';
import { PrismaRefreshTokenRepository } from './infrastructure/repositories/prisma-refresh-token.repository.js';
import { PrismaRefreshTokenStore } from './infrastructure/stores/prisma-refresh-token.store.js';
import { AuthController } from './presentation/controllers/auth.controller.js';

@Module({
  imports: [UsersModule],
  controllers: [AuthController],
  providers: [
    {
      provide: REFRESH_TOKEN_REPOSITORY,
      useClass: PrismaRefreshTokenRepository,
    },
    PrismaRefreshTokenStore,
    JwtAuthProvider,
    RegisterUseCase,
    LoginUseCase,
    RefreshTokenUseCase,
    LogoutUseCase,
    LogoutAllUseCase,
  ],
})
export class AuthModule {}
