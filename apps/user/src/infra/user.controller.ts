import { Body, Controller, Get, HttpCode, Post, UseFilters } from '@nestjs/common';
import { LoginUserService } from '../application/login-user.service.js';
import { InvalidCredentialsFilter } from './invalid-credentials.filter.js';

@Controller('users')
export class UserController {
  constructor(private readonly loginService: LoginUserService) {}

  // adicionar um dto com pipe validators

  @UseFilters(InvalidCredentialsFilter)
  @HttpCode(200)
  @Post('login')
  async login(@Body() body: { email: string, password: string }) {
    const { email, password } = body

    return this.loginService.execute({
      email,
      password
    })
  }
}
