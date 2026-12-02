import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import { Request } from 'express'
import { TokenPayload, TokenVerificator } from '../../domain/outbound-ports.js'

export type AuthenticatedRequest = Request & { user: TokenPayload }

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly tokenVerificator: TokenVerificator) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>()
    const [scheme, token] = request.headers.authorization?.split(' ') ?? []

    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedException('Missing or invalid Authorization header')
    }

    try {
      request.user = this.tokenVerificator.verify(token)
    } catch {
      throw new UnauthorizedException('Invalid or expired token')
    }

    return true
  }
}
