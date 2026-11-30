import { Controller, Post, Body, HttpCode } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { routes } from '../routes.js';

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
}
