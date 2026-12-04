import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { sendEmail } from '../auth/helper/sendEmail'

const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

const email = {
  to: 'jane.doe@company.com',
  name: 'Jane Doe',
  title: 'Welcome!',
  message: 'Hello Jane'
}

beforeEach(() => {
  mockFetch.mockReset()
  mockFetch.mockResolvedValue({ ok: true, text: async () => '' })
  vi.stubEnv('EMAILJS_SERVICE_ID', 'service-id')
  vi.stubEnv('EMAILJS_TEMPLATE_ID', 'default-template')
  vi.stubEnv('EMAILJS_PUBLIC_KEY', 'public-key')
  vi.stubEnv('EMAILJS_PRIVATE_KEY', 'private-key')
})

afterEach(() => {
  vi.unstubAllEnvs()
})

///emailjs
describe('sendEmail', () => {
  it('Posts a JSON to the emailjs api', async () => {
    await sendEmail(email)

    const [url, options] = mockFetch.mock.calls[0]!
    expect(url).toBe('https://api.emailjs.com/api/v1.0/email/send')
    expect(options.method).toBe('POST')
    expect(options.headers['Content-Type']).toBe('application/json')
  })

  it('Sends the keys from the environment', async () => {
    await sendEmail(email)

    const body = JSON.parse(mockFetch.mock.calls[0]![1].body)
    expect(body.service_id).toBe('service-id')
    expect(body.template_id).toBe('default-template')
    expect(body.user_id).toBe('public-key')
    expect(body.accessToken).toBe('private-key')
  })

  it('Sends the email data as template params', async () => {
    await sendEmail(email)

    const body = JSON.parse(mockFetch.mock.calls[0]![1].body)
    expect(body.template_params).toEqual({
      to_email: 'jane.doe@company.com',
      from_name: 'Jane Doe',
      title: 'Welcome!',
      message: 'Hello Jane'
    })
  })

  it('Uses the given template id instead of the default', async () => {
    await sendEmail({ ...email, templateId: 'login-template' })

    const body = JSON.parse(mockFetch.mock.calls[0]![1].body)
    expect(body.template_id).toBe('login-template')
  })

  it('Throws the status and the text if emailjs returns an error', async () => {
    mockFetch.mockResolvedValue({ ok: false, status: 400, text: async () => 'The template ID not found' })

    await expect(sendEmail(email)).rejects.toThrow('EmailJS error 400: The template ID not found')
  })

  it('Throws if the request fails', async () => {
    mockFetch.mockRejectedValue(new Error('network down'))

    await expect(sendEmail(email)).rejects.toThrow('network down')
  })
})
