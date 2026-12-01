import { Injectable } from "@nestjs/common"
import { TokenGenerator } from "../domain/outbound-ports.js"
import { TokenGenerationData } from "../domain/user.js"

@Injectable()
export class MockTokenGenerator implements TokenGenerator {
  generate(tokenData: TokenGenerationData): string {
    return 'fucking-token'
  }
}
