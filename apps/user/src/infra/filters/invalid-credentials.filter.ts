import { ArgumentsHost, Catch, ExceptionFilter, } from '@nestjs/common';
import { Request, Response } from 'express';
import { InvalidCredentials } from '../../domain/errors.js';

@Catch(InvalidCredentials)
export class InvalidCredentialsFilter implements ExceptionFilter {
  catch(exception: InvalidCredentials, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>()

    const status = 401
    response.status(status).json({
      statusCode: status,
      message: exception.message,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}
