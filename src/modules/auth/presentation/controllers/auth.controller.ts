import {
  Body,
  Controller,
  Header,
  HttpCode,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CurrentUser, Public } from '@nestjs/authentication';
import {
  ApiBearerAuth,
  ApiCookieAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { UnauthorizedDomainError } from '../../../../shared/domain/domain.error.js';
import type { UserResponse } from '../../../users/application/dtos/user.response.js';
import {
  loginSchema,
  registerSchema,
  type LoginHttpResponse,
  type LoginInput,
  type RefreshHttpResponse,
  type RegisterInput,
} from '../../application/dtos/auth.schemas.js';
import { LoginUseCase } from '../../application/use-cases/login.use-case.js';
import { LogoutAllUseCase } from '../../application/use-cases/logout-all.use-case.js';
import { LogoutUseCase } from '../../application/use-cases/logout.use-case.js';
import { RefreshTokenUseCase } from '../../application/use-cases/refresh-token.use-case.js';
import { RegisterUseCase } from '../../application/use-cases/register.use-case.js';
import {
  ACCESS_TOKEN_COOKIE_NAME,
  clearAuthCookies,
  extractRefreshTokenFromCookie,
  parseDurationToMs,
  REFRESH_TOKEN_COOKIE_NAME,
  setAuthCookies,
} from '../cookies/auth.cookies.js';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  private readonly isProduction: boolean;
  private readonly refreshCookieMaxAgeMs: number;

  constructor(
    private readonly registerUseCase: RegisterUseCase,
    private readonly loginUseCase: LoginUseCase,
    private readonly refreshTokenUseCase: RefreshTokenUseCase,
    private readonly logoutUseCase: LogoutUseCase,
    private readonly logoutAllUseCase: LogoutAllUseCase,
    configService: ConfigService,
  ) {
    this.isProduction = configService.get<string>('NODE_ENV') === 'production';
    this.refreshCookieMaxAgeMs = parseDurationToMs(
      configService.get<string>('JWT_REFRESH_TTL'),
    );
  }

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Register a new account' })
  register(
    @Body({ schema: registerSchema }) body: RegisterInput,
  ): Promise<UserResponse> {
    return this.registerUseCase.execute(body);
  }

  @Public()
  @Post('login')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  @ApiOperation({ summary: 'Log in' })
  async login(
    @Body({ schema: loginSchema }) body: LoginInput,
    @Res({ passthrough: true }) res: Response,
  ): Promise<LoginHttpResponse> {
    const result = await this.loginUseCase.execute(body);
    setAuthCookies(
      res,
      {
        accessToken: result.accessToken,
        accessExpiresInSec: result.expiresIn,
        refreshToken: result.refreshToken,
        refreshMaxAgeMs: this.refreshCookieMaxAgeMs,
      },
      this.isProduction,
    );

    return {
      expiresIn: result.expiresIn,
      user: result.user,
    };
  }

  @Public()
  @Post('refresh')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  @ApiCookieAuth(REFRESH_TOKEN_COOKIE_NAME)
  @ApiOperation({ summary: 'Refresh access token' })
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<RefreshHttpResponse> {
    const refreshToken = extractRefreshTokenFromCookie(req);
    if (!refreshToken) {
      throw new UnauthorizedDomainError('Refresh token cookie is missing');
    }

    const tokens = await this.refreshTokenUseCase.execute({ refreshToken });
    setAuthCookies(
      res,
      {
        accessToken: tokens.accessToken,
        accessExpiresInSec: tokens.expiresIn,
        refreshToken: tokens.refreshToken,
        refreshMaxAgeMs: this.refreshCookieMaxAgeMs,
      },
      this.isProduction,
    );

    return {
      expiresIn: tokens.expiresIn,
    };
  }

  @Public()
  @Post('logout')
  @HttpCode(204)
  @ApiCookieAuth(REFRESH_TOKEN_COOKIE_NAME)
  @ApiOperation({ summary: 'Log out current session' })
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    const refreshToken = extractRefreshTokenFromCookie(req);
    if (refreshToken) {
      await this.logoutUseCase.execute({ refreshToken });
    }
    clearAuthCookies(res, this.isProduction);
  }

  @Post('logout-all')
  @HttpCode(204)
  @ApiCookieAuth(ACCESS_TOKEN_COOKIE_NAME)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Log out all sessions' })
  async logoutAll(
    @CurrentUser('id') userId: number,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    await this.logoutAllUseCase.execute(userId);
    clearAuthCookies(res, this.isProduction);
  }
}
