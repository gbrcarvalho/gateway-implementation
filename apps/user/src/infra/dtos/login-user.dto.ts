import { LoginUserCredentials } from "../../application/login-user.service.js"
import { IsEmail, IsNotEmpty, IsString } from "class-validator"

export class LoginUserDto implements LoginUserCredentials {
  @IsEmail()
  email: string

  @IsString()
  @IsNotEmpty()
  password: string
}

export class LoginUserResDto {
  type: 'Bearer'
  accessToken: string
}
