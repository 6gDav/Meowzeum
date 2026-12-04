import './mockEnv'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { callApi, makeCookie } from './sessionHelper'

const mockExecute = vi.hoisted(() => vi.fn())

vi.mock('@libsql/client', () => ({
  createClient: () => ({ execute: mockExecute })
}))

const dbUser = {
  id: 3,
  firstName: 'Jane',
  lastName: 'Doe',
  email: 'jane.doe@company.com',
  picture: new Uint8Array([1, 2, 3]).buffer
}

beforeEach(() => {
  mockExecute.mockReset()
})

///session
describe('GET /auth/me session', () => {
  it('Returns 401 without a token cookie', async () => {
    const res = await callApi('GET', '/auth/me')

    expect(res.status).toBe(401)
    expect(await res.json()).toEqual({ success: false, error: 'Not authenticated' })
    expect(mockExecute).not.toHaveBeenCalled()
  })

  it('Returns 401 with an invalid token', async () => {
    const res = await callApi('GET', '/auth/me', { cookie: 'token=not-a-jwt' })

    expect(res.status).toBe(401)
    expect(await res.json()).toEqual({ success: false, error: 'Invalid or expired token' })
  })

  it('Returns 401 with a token signed by another secret', async () => {
    const res = await callApi('GET', '/auth/me', { cookie: await makeCookie('3', undefined, 'other-secret') })

    expect(res.status).toBe(401)
    expect(mockExecute).not.toHaveBeenCalled()
  })

  it('Returns 401 with an expired token', async () => {
    const res = await callApi('GET', '/auth/me', { cookie: await makeCookie('3', Math.floor(Date.now() / 1000) - 10) })

    expect(res.status).toBe(401)
    expect(await res.json()).toEqual({ success: false, error: 'Invalid or expired token' })
  })

  it('Returns 401 if the user id in the token is not a positive integer', async () => {
    for (const sub of ['abc', '0', '-4', '1.5']) {
      const res = await callApi('GET', '/auth/me', { cookie: await makeCookie(sub) })

      expect(res.status).toBe(401)
      expect(await res.json()).toEqual({ success: false, error: 'Invalid token' })
    }
    expect(mockExecute).not.toHaveBeenCalled()
  })
})

///user data
describe('GET /auth/me user data', () => {
  it('Successfully returns the user with the avatar in base64', async () => {
    mockExecute.mockResolvedValue({ rows: [dbUser] })

    const res = await callApi('GET', '/auth/me', { cookie: await makeCookie('3') })

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({
      success: true,
      data: { firstName: 'Jane', lastName: 'Doe', email: 'jane.doe@company.com', avatar: 'AQID' }
    })
  })

  it('Searches the user with the id from the token', async () => {
    mockExecute.mockResolvedValue({ rows: [dbUser] })

    await callApi('GET', '/auth/me', { cookie: await makeCookie('3') })

    expect(mockExecute.mock.calls[0]![0].args).toEqual([3])
  })

  it('Returns null avatar if the picture is not a buffer', async () => {
    mockExecute.mockResolvedValue({ rows: [{ ...dbUser, picture: null }] })

    const res = await callApi('GET', '/auth/me', { cookie: await makeCookie('3') })
    const body = (await res.json()) as { data: { avatar: string | null } }

    expect(body.data.avatar).toBeNull()
  })

  it('Does not return the id or the password hash', async () => {
    mockExecute.mockResolvedValue({ rows: [{ ...dbUser, password_hash: 'hashed:secret' }] })

    const res = await callApi('GET', '/auth/me', { cookie: await makeCookie('3') })
    const text = await res.text()

    expect(text).not.toContain('password')
    expect(text).not.toContain('hashed')
    expect(text).not.toContain('"id"')
  })

  it('Returns 401 if the user does not exist anymore', async () => {
    mockExecute.mockResolvedValue({ rows: [] })

    const res = await callApi('GET', '/auth/me', { cookie: await makeCookie('3') })

    expect(res.status).toBe(401)
    expect(await res.json()).toEqual({ success: false, error: 'User not found' })
  })

  it('Returns 500 if the database fails', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => { })
    mockExecute.mockRejectedValue(new Error('connection lost'))

    const res = await callApi('GET', '/auth/me', { cookie: await makeCookie('3') })

    expect(res.status).toBe(500)
    expect(await res.json()).toEqual({ success: false, error: 'Internal server error' })
    error.mockRestore()
  })

  it('Returns 403 without the internal key', async () => {
    const res = await callApi('GET', '/auth/me', { cookie: await makeCookie('3'), headers: { 'x-internal-key': '' } })

    expect(res.status).toBe(403)
    expect(mockExecute).not.toHaveBeenCalled()
  })
})
