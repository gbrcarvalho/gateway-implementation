import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common'
import { Request, Response } from 'express'
import { WeakPassword } from '../../domain/errors.js'

@Catch(WeakPassword)
export class WeakPasswordFilter implements ExceptionFilter {
  catch(exception: WeakPassword, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const response = ctx.getResponse<Response>()
    const request = ctx.getRequest<Request>()

    const status = 422
    response.status(status).json({
      statusCode: status,
      message: exception.reasons,
      path: request.url,
      timestamp: new Date().toISOString(),
    })
  }
}
