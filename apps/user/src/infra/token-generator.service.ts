import { Injectable } from "@nestjs/common";
import { TokenGenerator } from "../domain/outbound-ports.js";
import { JwtService } from "@nestjs/jwt";
import { TokenGenerationData, TokenPayload } from "../domain/user.js";
import { randomUUID } from "node:crypto";

@Injectable()
export class TokenGeneratorService implements TokenGenerator {
  constructor(private readonly jwt: JwtService) {}

  generate(tokenData: TokenGenerationData): string {
    const { email, userId } = tokenData
    const payload: TokenPayload = {
      email,
      sub: userId,
      type: 'admin',
      jti: randomUUID()
    }

    return this.jwt.sign(payload)
  }
}
