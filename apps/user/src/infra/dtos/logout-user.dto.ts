import { IsNotEmpty, IsPositive, IsString } from "class-validator"

export class LogoutUserDto {
  @IsString()
  @IsNotEmpty()
  jti: string

  @IsPositive()
  exp: number
}
