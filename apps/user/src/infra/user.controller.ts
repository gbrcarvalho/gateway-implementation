import { Body, Controller, HttpCode, Post, UseFilters } from '@nestjs/common';
import { LoginUserService } from '../application/login-user.service.js';
import { CreateUserService } from '../application/create-user.service.js';
import { RequestPasswordResetService } from '../application/request-password-reset.service.js';
import { ResetPasswordService } from '../application/reset-password.service.js';
import { InvalidCredentialsFilter } from './filters/invalid-credentials.filter.js';
import { EmailAlreadyInUseFilter } from './filters/email-already-in-use.filter.js';
import { WeakPasswordFilter } from './filters/weak-password.filter.js';
import { InvalidPasswordResetTokenFilter } from './filters/invalid-password-reset-token.filter.js';
import { LoginUserDto, LoginUserResDto } from './dtos/login-user.dto.js';
import { CreateUserDto, CreateUserResDto } from './dtos/create-user.dto.js';
import { ForgotPasswordDto, ForgotPasswordResDto } from './dtos/forgot-password.dto.js';
import { ResetPasswordDto, ResetPasswordResDto } from './dtos/reset-password.dto.js';

const FORGOT_PASSWORD_MESSAGE = 'If the email exists, a reset link has been sent.';
const RESET_PASSWORD_MESSAGE = 'Password updated successfully.';

@Controller('user')
export class UserController {
  constructor(
    private readonly loginService: LoginUserService,
    private readonly createUserService: CreateUserService,
    private readonly requestPasswordResetService: RequestPasswordResetService,
    private readonly resetPasswordService: ResetPasswordService,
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

  @HttpCode(202)
  @Post('forgot-password')
  async forgotPassword(@Body() body: ForgotPasswordDto): Promise<ForgotPasswordResDto> {
    await this.requestPasswordResetService.execute({ email: body.email })

    return { message: FORGOT_PASSWORD_MESSAGE }
  }

  @UseFilters(InvalidPasswordResetTokenFilter, WeakPasswordFilter)
  @HttpCode(200)
  @Post('reset-password')
  async resetPassword(@Body() body: ResetPasswordDto): Promise<ResetPasswordResDto> {
    await this.resetPasswordService.execute({
      token: body.token,
      password: body.password,
    })

    return { message: RESET_PASSWORD_MESSAGE }
  }
}
