import { Controller, Get } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import {
  ApiBearerAuth,
  ApiCookieAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ACCESS_TOKEN_COOKIE_NAME } from '../../../auth/presentation/cookies/auth.cookies.js';
import type { UserResponse } from '../../application/dtos/user.response.js';
import { GetMeUseCase } from '../../application/use-cases/get-me.use-case.js';
import type { User } from '../../domain/entities/user.entity.js';

@ApiTags('Users')
@ApiCookieAuth(ACCESS_TOKEN_COOKIE_NAME)
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly getMeUseCase: GetMeUseCase) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  getMe(@CurrentUser() user: User): UserResponse {
    return this.getMeUseCase.execute(user);
  }
}
