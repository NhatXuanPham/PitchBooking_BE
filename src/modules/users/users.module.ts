import { Module } from '@nestjs/common';
import { GetMeUseCase } from './application/use-cases/get-me.use-case.js';
import { USER_REPOSITORY } from './domain/repositories/user.repository.interface.js';
import { PrismaUserRepository } from './infrastructure/repositories/prisma-user.repository.js';
import { UsersController } from './presentation/controllers/users.controller.js';

@Module({
  controllers: [UsersController],
  providers: [
    {
      provide: USER_REPOSITORY,
      useClass: PrismaUserRepository,
    },
    GetMeUseCase,
  ],
  exports: [USER_REPOSITORY],
})
export class UsersModule { }
