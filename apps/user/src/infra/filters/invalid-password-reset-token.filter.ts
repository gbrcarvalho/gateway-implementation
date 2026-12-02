import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common'
import { Request, Response } from 'express'
import { InvalidPasswordResetToken } from '../../domain/errors.js'

@Catch(InvalidPasswordResetToken)
export class InvalidPasswordResetTokenFilter implements ExceptionFilter {
  catch(exception: InvalidPasswordResetToken, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const response = ctx.getResponse<Response>()
    const request = ctx.getRequest<Request>()

    const status = 400
    response.status(status).json({
      statusCode: status,
      message: exception.message,
      path: request.url,
      timestamp: new Date().toISOString(),
    })
  }
}
