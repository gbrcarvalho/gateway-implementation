import { Module } from '@nestjs/common';
import { UserController } from './user.controller.js';
import { LoginUserService } from '../application/login-user.service.js';

@Module({
  imports: [],
  controllers: [UserController],
  providers: [LoginUserService],
})
export class UserModule {}
