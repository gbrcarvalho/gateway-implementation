import { Controller, Get, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { routes } from './routes.js';
import { AuthGuard, type AuthenticatedRequest } from './auth/auth.guard.js';

@Controller()
export class GatewayController {
  constructor(private readonly http: HttpService) {}

  @Get('health')
  checkHealth() {
    return {
      health: 'ok'
    }
  }

  @UseGuards(AuthGuard)
  @HttpCode(200)
  @Post(`${routes.auth.$}/${routes.auth.logout.$}`)
  async logout(@Req() request: AuthenticatedRequest) {
    const { jti, exp } = request.user

    const { data } = await firstValueFrom(
      this.http.post(routes.auth.logout.destiny, { jti, exp })
    )

    return data
  }
}
