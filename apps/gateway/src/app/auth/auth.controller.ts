import { Body, Controller, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { routes } from '../routes.js';
import { AuthGuard, type AuthenticatedRequest } from './auth.guard.js';

@Controller(routes.auth.$)
export class AuthController {
  constructor(private readonly http: HttpService) {}

  @HttpCode(200)
  @Post(routes.auth.login.$)
  async login(@Body() body: { email: string, password: string }) {
    const { data } = await firstValueFrom(
      this.http.post(routes.auth.login.destiny, body)
    )

    return data
  }

  @UseGuards(AuthGuard)
  @HttpCode(200)
  @Post(routes.auth.logout.$)
  async logout(@Req() request: AuthenticatedRequest) {
    const { jti, exp } = request.user

    const { data } = await firstValueFrom(
      this.http.post(routes.auth.logout.destiny, { jti, exp })
    )

    return data
  }
}
