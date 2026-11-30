import { Controller, Get } from '@nestjs/common';

@Controller()
export class GatewayController {
  constructor() {}

  @Get('health')
  checkHealth() {
    return {
      health: 'ok'
    }
  }
}
