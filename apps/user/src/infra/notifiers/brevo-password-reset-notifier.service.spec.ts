import { Logger } from '@nestjs/common'
import { BrevoPasswordResetNotifier } from './brevo-password-reset-notifier.service.js'

const ENV_KEYS = [
  'BREVO_API_KEY',
  'MAIL_FROM_EMAIL',
  'MAIL_FROM_NAME',
  'PASSWORD_RESET_URL',
] as const

const originalEnv = Object.fromEntries(
  ENV_KEYS.map((key) => [key, process.env[key]]),
)

describe('Brevo password reset notifier', () => {
  const notifier = new BrevoPasswordResetNotifier()
  const message = {
    to: 'user@email.com',
    token: 'reset-token',
    expiresAt: new Date('2026-01-01T00:00:00.000Z'),
  }

  beforeEach(() => {
    process.env.BREVO_API_KEY = 'api-key'
    process.env.MAIL_FROM_EMAIL = 'sender@email.com'
    process.env.MAIL_FROM_NAME = 'Users'
    process.env.PASSWORD_RESET_URL = 'https://app.test/reset'
  })

  afterEach(() => {
    for (const key of ENV_KEYS) {
      const value = originalEnv[key]

      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }

    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('should send the reset email through the Brevo API', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 201 }))
    vi.stubGlobal('fetch', fetchMock)

    await notifier.send(message)

    expect(fetchMock).toHaveBeenCalledTimes(1)

    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('https://api.brevo.com/v3/smtp/email')
    expect(init.method).toBe('POST')
    expect(init.headers).toMatchObject({
      'api-key': 'api-key',
      'Content-Type': 'application/json',
    })

    const body = JSON.parse(init.body as string)
    expect(body).toMatchObject({
      sender: { email: 'sender@email.com', name: 'Users' },
      to: [{ email: message.to }],
    })
    expect(body.subject).toBeTruthy()
    expect(body.htmlContent).toContain(
      'https://app.test/reset?token=reset-token',
    )
    expect(body.textContent).toContain(
      'https://app.test/reset?token=reset-token',
    )
  })

  it('should append the token with & when the base URL already has a query', async () => {
    process.env.PASSWORD_RESET_URL = 'https://app.test/reset?lang=pt'

    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 201 }))
    vi.stubGlobal('fetch', fetchMock)

    await notifier.send(message)

    const body = JSON.parse(fetchMock.mock.calls[0][1].body as string)
    expect(body.textContent).toContain(
      'https://app.test/reset?lang=pt&token=reset-token',
    )
  })

  it('should fail when the provider configuration is missing', async () => {
    delete process.env.BREVO_API_KEY
    delete process.env.MAIL_FROM_EMAIL

    await expect(notifier.send(message)).rejects.toThrow(
      'BREVO_API_KEY and MAIL_FROM_EMAIL must be set when MAIL_PROVIDER=brevo',
    )
  })

  it('should fail when Brevo rejects the request', async () => {
    vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined)
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response('invalid key', { status: 401 }))
    vi.stubGlobal('fetch', fetchMock)

    await expect(notifier.send(message)).rejects.toThrow(
      'Brevo request failed with status 401',
    )
  })
})
