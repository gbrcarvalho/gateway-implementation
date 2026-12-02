import { Injectable } from '@nestjs/common'
import { PasswordResetMessage } from '../domain/password-reset.js'
import { PasswordResetNotifier } from '../domain/outbound-ports.js'

@Injectable()
export class MockPasswordResetNotifier implements PasswordResetNotifier {
  readonly messages: PasswordResetMessage[] = []

  async send(message: PasswordResetMessage): Promise<void> {
    this.messages.push(message)
  }
}
