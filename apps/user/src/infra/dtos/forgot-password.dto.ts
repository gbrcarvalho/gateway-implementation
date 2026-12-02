import type { RequestPasswordResetInput } from '../../application/request-password-reset.service.js'
import { IsEmail } from 'class-validator'

export class ForgotPasswordDto implements RequestPasswordResetInput {
  @IsEmail()
  email: string
}

export class ForgotPasswordResDto {
  message: string
}
