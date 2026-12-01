import { Body, Controller, Get, HttpCode, Post, UseFilters, ValidationPipe } from '@nestjs/common';
import { LoginUserService } from '../application/login-user.service.js';
import { InvalidCredentialsFilter } from './invalid-credentials.filter.js';
import { LoginUserDto, LoginUserResDto } from './dtos/login-user.dto.js';

@Controller('user')
export class UserController {
  constructor(private readonly loginService: LoginUserService) {}

  @UseFilters(InvalidCredentialsFilter)
  @HttpCode(200)
  @Post('login')
  async login(@Body() body: LoginUserDto): Promise<LoginUserResDto> {
    const { email, password } = body

    return await this.loginService.execute({
      email,
      password
    })
  }
}
