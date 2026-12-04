import './mockEnv'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { callApi, makeCookie } from './sessionHelper'

const mockExecute = vi.hoisted(() => vi.fn())
const mockFetch = vi.fn()

vi.mock('@libsql/client', () => ({
  createClient: () => ({ execute: mockExecute })
}))
vi.stubGlobal('fetch', mockFetch)

const dbRow = { firstName: 'Jane', lastName: 'Doe', email: 'jane.doe@company.com' }

beforeEach(() => {
  mockExecute.mockReset()
  mockFetch.mockReset()
  mockFetch.mockResolvedValue({ ok: true, text: async () => '' })
})

///delete
describe('DELETE /auth/profileDelete', () => {
  it('Successfully deletes the account', async () => {
    mockExecute.mockResolvedValue({ rows: [dbRow] })

    const res = await callApi('DELETE', '/auth/profileDelete', { cookie: await makeCookie('3') })

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ success: true })
  })

  it('Deletes only the user from the token', async () => {
    mockExecute.mockResolvedValue({ rows: [dbRow] })

    await callApi('DELETE', '/auth/profileDelete', { cookie: await makeCookie('3') })

    expect(mockExecute.mock.calls[0]![0].args).toEqual([3])
  })

  it('Expires the token cookie', async () => {
    mockExecute.mockResolvedValue({ rows: [dbRow] })

    const res = await callApi('DELETE', '/auth/profileDelete', { cookie: await makeCookie('3') })
    const cookie = res.headers.get('set-cookie')!

    expect(cookie).toContain('token=;')
    expect(cookie).toContain('Max-Age=0')
    expect(cookie).toContain('HttpOnly')
    expect(cookie).toContain('Secure')
    expect(cookie).toContain('SameSite=None')
  })

  it('Sends a notification email to the deleted user', async () => {
    mockExecute.mockResolvedValue({ rows: [dbRow] })

    await callApi('DELETE', '/auth/profileDelete', { cookie: await makeCookie('3') })

    expect(mockFetch).toHaveBeenCalledTimes(1)
    const emailBody = JSON.parse(mockFetch.mock.calls[0]![1].body)
    expect(emailBody.template_params.to_email).toBe('jane.doe@company.com')
    expect(emailBody.template_params.title).toBe('Account deleted')
  })

  it('Still returns 200 if the notification email fails', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => { })
    mockExecute.mockResolvedValue({ rows: [dbRow] })
    mockFetch.mockRejectedValue(new Error('emailjs down'))

    const res = await callApi('DELETE', '/auth/profileDelete', { cookie: await makeCookie('3') })

    expect(res.status).toBe(200)
    error.mockRestore()
  })

  it('Returns 401 without a token cookie', async () => {
    const res = await callApi('DELETE', '/auth/profileDelete')

    expect(res.status).toBe(401)
    expect(mockExecute).not.toHaveBeenCalled()
    expect(mockFetch).not.toHaveBeenCalled()
  })

  it('Returns 404 if the user does not exist anymore', async () => {
    mockExecute.mockResolvedValue({ rows: [] })

    const res = await callApi('DELETE', '/auth/profileDelete', { cookie: await makeCookie('3') })

    expect(res.status).toBe(404)
    expect(await res.json()).toEqual({ success: false, error: 'User not found' })
    expect(mockFetch).not.toHaveBeenCalled()
  })

  it('Returns 500 if the database fails', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => { })
    mockExecute.mockRejectedValue(new Error('connection lost'))

    const res = await callApi('DELETE', '/auth/profileDelete', { cookie: await makeCookie('3') })

    expect(res.status).toBe(500)
    expect(await res.json()).toEqual({ success: false, error: 'Internal server error' })
    expect(mockFetch).not.toHaveBeenCalled()
    error.mockRestore()
  })
})
