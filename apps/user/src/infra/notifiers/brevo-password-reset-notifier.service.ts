import { Injectable, Logger } from '@nestjs/common'
import { PasswordResetMessage } from '../../domain/password-reset.js'
import { PasswordResetNotifier } from '../../domain/outbound-ports.js'
import { buildPasswordResetLink } from '../password-reset-link.js'

const BREVO_API_URL = 'https://api.brevo.com/v3/smtp/email'

@Injectable()
export class BrevoPasswordResetNotifier implements PasswordResetNotifier {
  private readonly logger = new Logger(BrevoPasswordResetNotifier.name)

  async send(message: PasswordResetMessage): Promise<void> {
    const apiKey = process.env.BREVO_API_KEY
    const fromEmail = process.env.MAIL_FROM_EMAIL
    const fromName = process.env.MAIL_FROM_NAME ?? 'Users'

    if (!apiKey || !fromEmail) {
      throw new Error('BREVO_API_KEY and MAIL_FROM_EMAIL must be set when MAIL_PROVIDER=brevo')
    }

    const link = buildPasswordResetLink(message.token)
    const expiresAt = message.expiresAt.toISOString()

    const response = await fetch(BREVO_API_URL, {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        sender: { email: fromEmail, name: fromName },
        to: [{ email: message.to }],
        subject: 'Redefinição de senha',
        htmlContent: [
          '<p>Recebemos uma solicitação para redefinir a senha da sua conta.</p>',
          `<p><a href="${link}">Redefinir senha</a></p>`,
          `<p>O link expira em ${expiresAt}.</p>`,
          '<p>Se você não solicitou, ignore este email.</p>',
        ].join(''),
        textContent: [
          'Recebemos uma solicitação para redefinir a senha da sua conta.',
          '',
          `Acesse: ${link}`,
          '',
          `O link expira em ${expiresAt}.`,
          'Se você não solicitou, ignore este email.',
        ].join('\n'),
      }),
    })

    if (!response.ok) {
      const body = await response.text()
      this.logger.error(`Brevo rejected the password reset email (${response.status}): ${body}`)
      throw new Error(`Brevo request failed with status ${response.status}`)
    }
  }
}
