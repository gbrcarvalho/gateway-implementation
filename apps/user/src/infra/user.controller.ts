import { Body, Controller, Get, HttpCode, Post, UseFilters, ValidationPipe } from '@nestjs/common';
import { LoginUserService } from '../application/login-user.service.js';
import { InvalidCredentialsFilter } from './filters/invalid-credentials.filter.js';
import { LoginUserDto, LoginUserResDto } from './dtos/login-user.dto.js';
import { LogoutUserDto } from './dtos/logout-user.dto.js';
import { LogoutUserService } from '../application/logout-user.service.js';
import { TokenRevokedFilter } from './filters/token-revoked.filter.js';

@Controller('user')
export class UserController {
  constructor(
    private readonly loginService: LoginUserService,
    private readonly logoutService: LogoutUserService
  ) {}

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

  @UseFilters(TokenRevokedFilter)
  @HttpCode(200)
  @Post('logout')
  async logout(@Body() body: LogoutUserDto): Promise<void> {
    const { jti, exp } = body
    this.logoutService.execute(jti, exp)
  }
}
