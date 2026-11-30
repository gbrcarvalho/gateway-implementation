import { Body, Controller, Get, HttpCode, Post, UseFilters } from '@nestjs/common';
import { AppService } from './app.service.js';
import { InvalidCredentialsFilter } from './invalid-credentials.filter.js';

@Controller('users')
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @UseFilters(InvalidCredentialsFilter)
  @HttpCode(200)
  @Post('login')
  async login(@Body() body: { email: string, password: string }) {
    const { email, password } = body

    return this.appService.login({
      email,
      password
    })
  }
}
