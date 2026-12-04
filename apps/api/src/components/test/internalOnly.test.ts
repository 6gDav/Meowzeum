import { describe, it, expect, vi, afterEach } from 'vitest'
import { Hono } from 'hono'
import internalOnly from '../middlewares/internalOnly'

const makeApp = () => {
  const app = new Hono()
  app.use('*', internalOnly)
  app.get('/', (c) => c.text('ok'))
  return app
}

afterEach(() => {
  vi.unstubAllEnvs()
})

///internal key
describe('internalOnly middleware', () => {
  it('Lets the request through with the right key', async () => {
    vi.stubEnv('INTERNAL_API_KEY', 'test-key')

    const res = await makeApp().request('/', { headers: { 'x-internal-key': 'test-key' } })

    expect(res.status).toBe(200)
    expect(await res.text()).toBe('ok')
  })

  it('Returns 403 with a wrong key', async () => {
    vi.stubEnv('INTERNAL_API_KEY', 'test-key')

    const res = await makeApp().request('/', { headers: { 'x-internal-key': 'wrong-key' } })

    expect(res.status).toBe(403)
    expect(await res.json()).toEqual({ success: false, error: 'Forbidden' })
  })

  it('Returns 403 without the key header', async () => {
    vi.stubEnv('INTERNAL_API_KEY', 'test-key')

    const res = await makeApp().request('/')

    expect(res.status).toBe(403)
  })

  it('Returns 403 without the header if the INTERNAL_API_KEY is not set', async () => {
    vi.stubEnv('INTERNAL_API_KEY', '')

    const res = await makeApp().request('/')

    expect(res.status).toBe(403)
  })

  it('Returns 403 with an empty header if the INTERNAL_API_KEY is not set', async () => {
    vi.stubEnv('INTERNAL_API_KEY', '')

    const res = await makeApp().request('/', { headers: { 'x-internal-key': '' } })

    expect(res.status).toBe(403)
  })
})
