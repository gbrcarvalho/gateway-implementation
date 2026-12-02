import { Body, Controller, HttpCode, Post, UseFilters } from '@nestjs/common';
import { LoginUserService } from '../application/login-user.service.js';
import { CreateUserService } from '../application/create-user.service.js';
import { InvalidCredentialsFilter } from './filters/invalid-credentials.filter.js';
import { EmailAlreadyInUseFilter } from './filters/email-already-in-use.filter.js';
import { WeakPasswordFilter } from './filters/weak-password.filter.js';
import { LoginUserDto, LoginUserResDto } from './dtos/login-user.dto.js';
import { CreateUserDto, CreateUserResDto } from './dtos/create-user.dto.js';

@Controller('user')
export class UserController {
  constructor(
    private readonly loginService: LoginUserService,
    private readonly createUserService: CreateUserService,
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

  @UseFilters(EmailAlreadyInUseFilter, WeakPasswordFilter)
  @HttpCode(201)
  @Post('register')
  async register(@Body() body: CreateUserDto): Promise<CreateUserResDto> {
    const { email, password } = body

    return await this.createUserService.execute({
      email,
      password
    })
  }
}
