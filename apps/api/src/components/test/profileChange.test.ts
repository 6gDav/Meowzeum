import './mockEnv'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { verify } from 'hono/jwt'
import { callApi, makeCookie } from './sessionHelper'

const mockExecute = vi.hoisted(() => vi.fn())
const mockFetch = vi.fn()

vi.mock('@libsql/client', () => ({
  createClient: () => ({ execute: mockExecute })
}))
vi.stubGlobal('fetch', mockFetch)

const validChange = {
  firstName: 'Janet',
  lastName: 'Smith',
  email: 'Janet.Smith@Company.com'
}

const dbRow = { id: 3, firstName: 'Janet', lastName: 'Smith', email: 'janet.smith@company.com' }

const getToken = (res: Response) => res.headers.get('set-cookie')?.match(/token=([^;]+)/)?.[1] ?? ''

//first query is the email check, the second one is the update
const mockSuccessfulUpdate = () => {
  mockExecute.mockResolvedValueOnce({ rows: [] })
  mockExecute.mockResolvedValueOnce({ rows: [dbRow] })
}

beforeEach(() => {
  mockExecute.mockReset()
  mockFetch.mockReset()
  mockFetch.mockResolvedValue({ ok: true, text: async () => '' })
})

///session and validation
describe('PATCH /auth/profileChange validation', () => {
  it('Returns 401 without a token cookie', async () => {
    const res = await callApi('PATCH', '/auth/profileChange', { body: validChange })

    expect(res.status).toBe(401)
    expect(mockExecute).not.toHaveBeenCalled()
  })

  it('Returns 400 if the body is not a valid JSON', async () => {
    const res = await callApi('PATCH', '/auth/profileChange', { body: '{bad json', cookie: await makeCookie() })

    expect(res.status).toBe(400)
    expect(await res.json()).toEqual({ success: false, error: 'Invalid JSON body' })
  })

  it('Returns 400 if the fields are missing', async () => {
    const res = await callApi('PATCH', '/auth/profileChange', { body: {}, cookie: await makeCookie() })

    expect(res.status).toBe(400)
    const body = (await res.json()) as { error: string; issues: Record<string, string[]> }
    expect(body.error).toBe('Validation failed')
    expect(Object.keys(body.issues)).toEqual(expect.arrayContaining(['firstName', 'lastName', 'email']))
    expect(mockExecute).not.toHaveBeenCalled()
  })

  it('Returns 400 if the email is invalid', async () => {
    const res = await callApi('PATCH', '/auth/profileChange', { body: { ...validChange, email: 'not-an-email' }, cookie: await makeCookie() })

    expect(res.status).toBe(400)
    expect(mockExecute).not.toHaveBeenCalled()
  })

  it('Returns 400 if the new password is too short', async () => {
    const res = await callApi('PATCH', '/auth/profileChange', { body: { ...validChange, password: '1234' }, cookie: await makeCookie() })

    expect(res.status).toBe(400)
    expect(mockExecute).not.toHaveBeenCalled()
  })
})

///update
describe('PATCH /auth/profileChange update', () => {
  it('Successfully updates the profile', async () => {
    mockSuccessfulUpdate()

    const res = await callApi('PATCH', '/auth/profileChange', { body: validChange, cookie: await makeCookie('3') })

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({
      success: true,
      data: { firstName: 'Janet', lastName: 'Smith', email: 'janet.smith@company.com' }
    })
  })

  it('Checks the email of the other users with the lowercase email', async () => {
    mockSuccessfulUpdate()

    await callApi('PATCH', '/auth/profileChange', { body: validChange, cookie: await makeCookie('3') })

    expect(mockExecute.mock.calls[0]![0].args).toEqual(['janet.smith@company.com', 3])
  })

  it('Updates only the user from the token', async () => {
    mockSuccessfulUpdate()

    await callApi('PATCH', '/auth/profileChange', { body: validChange, cookie: await makeCookie('3') })

    const update = mockExecute.mock.calls[1]![0]
    expect(update.args).toEqual(['Janet', 'Smith', 'janet.smith@company.com', 3])
    expect(update.sql).not.toContain('password_hash')
  })

  it('Saves the hashed password if there is a new one', async () => {
    mockSuccessfulUpdate()

    await callApi('PATCH', '/auth/profileChange', { body: { ...validChange, password: 'N3wP@ssw0rd!' }, cookie: await makeCookie('3') })

    const update = mockExecute.mock.calls[1]![0]
    expect(update.sql).toContain('password_hash')
    expect(update.args).toEqual(['Janet', 'Smith', 'janet.smith@company.com', 'hashed:N3wP@ssw0rd!', 3])
  })

  it('Sets a new token cookie with the new email', async () => {
    mockSuccessfulUpdate()

    const res = await callApi('PATCH', '/auth/profileChange', { body: validChange, cookie: await makeCookie('3') })
    const cookie = res.headers.get('set-cookie')!
    const payload = await verify(getToken(res), 'test-secret', 'HS256')

    expect(cookie).toContain('HttpOnly')
    expect(cookie).toContain('Secure')
    expect(payload.sub).toBe('3')
    expect(payload.email).toBe('janet.smith@company.com')
  })

  it('Does not return the password in the response', async () => {
    mockSuccessfulUpdate()

    const res = await callApi('PATCH', '/auth/profileChange', { body: { ...validChange, password: 'N3wP@ssw0rd!' }, cookie: await makeCookie('3') })
    const text = await res.text()

    expect(text).not.toContain('N3wP@ssw0rd!')
    expect(text).not.toContain('hashed')
  })

  it('Sends a notification email only if the password changed', async () => {
    mockSuccessfulUpdate()
    await callApi('PATCH', '/auth/profileChange', { body: validChange, cookie: await makeCookie('3') })
    expect(mockFetch).not.toHaveBeenCalled()

    mockSuccessfulUpdate()
    await callApi('PATCH', '/auth/profileChange', { body: { ...validChange, password: 'N3wP@ssw0rd!' }, cookie: await makeCookie('3') })

    expect(mockFetch).toHaveBeenCalledTimes(1)
    const emailBody = JSON.parse(mockFetch.mock.calls[0]![1].body)
    expect(emailBody.template_params.to_email).toBe('janet.smith@company.com')
    expect(emailBody.template_params.title).toBe('Password changed')
  })

  it('Still returns 200 if the notification email fails', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => { })
    mockFetch.mockRejectedValue(new Error('emailjs down'))
    mockSuccessfulUpdate()

    const res = await callApi('PATCH', '/auth/profileChange', { body: { ...validChange, password: 'N3wP@ssw0rd!' }, cookie: await makeCookie('3') })

    expect(res.status).toBe(200)
    error.mockRestore()
  })
})

///errors
describe('PATCH /auth/profileChange errors', () => {
  it('Returns 409 if the email belongs to another user', async () => {
    mockExecute.mockResolvedValueOnce({ rows: [{ id: 9 }] })

    const res = await callApi('PATCH', '/auth/profileChange', { body: validChange, cookie: await makeCookie('3') })

    expect(res.status).toBe(409)
    expect(await res.json()).toEqual({ success: false, error: 'Email is already in use' })
    expect(mockExecute).toHaveBeenCalledTimes(1)
  })

  it('Returns 404 if the user does not exist anymore', async () => {
    mockExecute.mockResolvedValueOnce({ rows: [] })
    mockExecute.mockResolvedValueOnce({ rows: [] })

    const res = await callApi('PATCH', '/auth/profileChange', { body: validChange, cookie: await makeCookie('3') })

    expect(res.status).toBe(404)
    expect(await res.json()).toEqual({ success: false, error: 'User not found' })
  })

  it('Returns 500 if the email check fails', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => { })
    mockExecute.mockRejectedValueOnce(new Error('connection lost'))

    const res = await callApi('PATCH', '/auth/profileChange', { body: validChange, cookie: await makeCookie('3') })

    expect(res.status).toBe(500)
    expect(await res.json()).toEqual({ success: false, error: 'Internal server error' })
    error.mockRestore()
  })

  it('Returns 500 if the update fails', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => { })
    mockExecute.mockResolvedValueOnce({ rows: [] })
    mockExecute.mockRejectedValueOnce(new Error('connection lost'))

    const res = await callApi('PATCH', '/auth/profileChange', { body: validChange, cookie: await makeCookie('3') })

    expect(res.status).toBe(500)
    expect(await res.json()).toEqual({ success: false, error: 'Internal server error' })
    error.mockRestore()
  })
})
