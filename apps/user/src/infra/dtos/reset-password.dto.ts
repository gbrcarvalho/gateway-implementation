import type { ResetPasswordInput } from '../../application/reset-password.service.js'
import { IsNotEmpty, IsString } from 'class-validator'

export class ResetPasswordDto implements ResetPasswordInput {
  @IsString()
  @IsNotEmpty()
  token: string

  @IsString()
  @IsNotEmpty()
  password: string
}

export class ResetPasswordResDto {
  message: string
}
