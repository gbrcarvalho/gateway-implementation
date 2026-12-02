import { Body, Controller, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { routes } from '../../../routes.js';
import { AuthGuard, type AuthenticatedRequest } from './auth.guard.js';
import { LogoutService } from '../../application/logout.service.js';

@Controller(routes.auth.$)
export class AuthController {
  constructor(
    private readonly http: HttpService,
    private readonly logoutService: LogoutService,
  ) {}

  @HttpCode(200)
  @Post(routes.auth.login.$)
  async login(@Body() body: { email: string, password: string }) {
    const { data } = await firstValueFrom(
      this.http.post(routes.auth.login.destiny, body)
    )

    return data
  }

  @HttpCode(201)
  @Post(routes.auth.register.$)
  async register(@Body() body: { email: string, password: string }) {
    const { data } = await firstValueFrom(
      this.http.post(routes.auth.register.destiny, body)
    )

    return data
  }

  @HttpCode(202)
  @Post(routes.auth.forgotPassword.$)
  async forgotPassword(@Body() body: { email: string }) {
    const { data } = await firstValueFrom(
      this.http.post(routes.auth.forgotPassword.destiny, body)
    )

    return data
  }

  @HttpCode(200)
  @Post(routes.auth.resetPassword.$)
  async resetPassword(@Body() body: { token: string, password: string }) {
    const { data } = await firstValueFrom(
      this.http.post(routes.auth.resetPassword.destiny, body)
    )

    return data
  }

  @UseGuards(AuthGuard)
  @HttpCode(200)
  @Post(routes.auth.logout.$)
  async logout(@Req() request: AuthenticatedRequest) {
    const { jti, exp } = request.user

    this.logoutService.execute(jti, exp)
  }
}
