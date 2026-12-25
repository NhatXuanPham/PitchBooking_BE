import { Injectable } from '@nestjs/common';
import type { IUseCase } from '../../../../shared/application/use-case.interface.js';
import type { User } from '../../domain/entities/user.entity.js';
import { toUserResponse, type UserResponse } from '../dtos/user.response.js';

@Injectable()
export class GetMeUseCase implements IUseCase<User, UserResponse> {
  execute(user: User): UserResponse {
    return toUserResponse(user);
  }
}
