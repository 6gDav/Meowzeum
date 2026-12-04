import './mockEnv'
import { describe, it, expect, vi } from 'vitest'
import { callApi } from './sessionHelper'

vi.mock('@libsql/client', () => ({
  createClient: () => ({ execute: vi.fn() })
}))

///logout
describe('POST /auth/logout', () => {
  it('Successfully logs out the user', async () => {
    const res = await callApi('POST', '/auth/logout')

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ success: true, data: null })
  })

  it('Expires the token cookie with the same attributes as the login', async () => {
    const res = await callApi('POST', '/auth/logout')
    const cookie = res.headers.get('set-cookie')!

    expect(cookie).toContain('token=;')
    expect(cookie).toContain('Max-Age=0')
    expect(cookie).toContain('HttpOnly')
    expect(cookie).toContain('Secure')
    expect(cookie).toContain('SameSite=None')
    expect(cookie).toContain('Path=/')
  })

  it('Works without a session', async () => {
    const res = await callApi('POST', '/auth/logout', { cookie: 'token=garbage' })

    expect(res.status).toBe(200)
  })

  it('Returns 403 without the internal key', async () => {
    const res = await callApi('POST', '/auth/logout', { headers: { 'x-internal-key': 'wrong-key' } })

    expect(res.status).toBe(403)
    expect(res.headers.get('set-cookie')).toBeNull()
  })

  it('Returns 429 after too many requests from the same IP', async () => {
    const sameIp = { 'x-forwarded-for': '98.98.98.98' }

    for (let i = 0; i < 5; i++) {
      const res = await callApi('POST', '/auth/logout', { headers: sameIp })
      expect(res.status).toBe(200)
    }
    const res = await callApi('POST', '/auth/logout', { headers: sameIp })

    expect(res.status).toBe(429)
  })
})
