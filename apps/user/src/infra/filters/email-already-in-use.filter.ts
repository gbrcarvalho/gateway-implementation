import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common'
import { Request, Response } from 'express'
import { EmailAlreadyInUse } from '../../domain/errors.js'

@Catch(EmailAlreadyInUse)
export class EmailAlreadyInUseFilter implements ExceptionFilter {
  catch(exception: EmailAlreadyInUse, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const response = ctx.getResponse<Response>()
    const request = ctx.getRequest<Request>()

    const status = 409
    response.status(status).json({
      statusCode: status,
      message: exception.message,
      path: request.url,
      timestamp: new Date().toISOString(),
    })
  }
}
