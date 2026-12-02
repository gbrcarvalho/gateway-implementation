import type { CreateUserInput } from '../../application/create-user.service.js'
import { IsEmail, IsNotEmpty, IsString } from 'class-validator'

export class CreateUserDto implements CreateUserInput {
  @IsEmail()
  email: string

  @IsString()
  @IsNotEmpty()
  password: string
}

export class CreateUserResDto {
  id: string
  email: string
}
