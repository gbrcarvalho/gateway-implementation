import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from '@nestjs/common';
import { Response } from 'express';

type RemoteError = {
  response: {
    data: {
      statusCode: number,
      message: string | string[]
    }
  }
}

function isRemoteError(e: any): e is RemoteError {
  const data = e?.response?.data
  return Number.isInteger(data?.statusCode) &&
    data.statusCode >= 400 && data.statusCode < 600 &&
    data.message !== undefined;
}

@Catch()
export class GatewayExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    let statusCode: number = 500
    let message: string | string[] = 'Something went wrong'

    if (isRemoteError(exception)) {
      statusCode = exception.response.data.statusCode
      message = exception.response.data.message
    } else if (exception instanceof HttpException) {
      statusCode = exception.getStatus()
      const body = exception.getResponse()
      message = typeof body === 'string' ? body : (body as any).message
    }

    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    response.status(statusCode).json({
      statusCode,
      message,
      timestamp: new Date().toISOString(),
    });
  }
}
