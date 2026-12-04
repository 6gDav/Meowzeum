import { describe, it, expect } from 'vitest'
import { Hono } from 'hono'
import { publicCors, authCors } from '../middlewares/corsMiddleware'

const makeApp = (cors: typeof publicCors) => {
  const app = new Hono()
  app.use('*', cors)
  app.all('/', (c) => c.text('ok'))
  return app
}

const preflight = (app: Hono, origin: string, method: string) =>
  app.request('/', {
    method: 'OPTIONS',
    headers: { Origin: origin, 'Access-Control-Request-Method': method }
  })

///public cors
describe('publicCors', () => {
  it('Allows every origin', async () => {
    const res = await makeApp(publicCors).request('/', { headers: { Origin: 'http://example.com' } })

    expect(res.headers.get('access-control-allow-origin')).toBe('*')
  })

  it('Allows only the GET method', async () => {
    const res = await preflight(makeApp(publicCors), 'http://example.com', 'GET')

    expect(res.headers.get('access-control-allow-methods')).toBe('GET')
  })
})

///auth cors
describe('authCors', () => {
  it('Allows the production origin with credentials', async () => {
    const res = await makeApp(authCors).request('/', { headers: { Origin: 'https://meowzeum-henna.vercel.app' } })

    expect(res.headers.get('access-control-allow-origin')).toBe('https://meowzeum-henna.vercel.app')
    expect(res.headers.get('access-control-allow-credentials')).toBe('true')
  })

  it('Allows the localhost origins', async () => {
    for (const origin of ['http://localhost', 'http://localhost:3000', 'http://127.0.0.1:3000']) {
      const res = await makeApp(authCors).request('/', { headers: { Origin: origin } })

      expect(res.headers.get('access-control-allow-origin')).toBe(origin)
    }
  })

  it('Does not allow other origins', async () => {
    for (const origin of ['http://evil.com', 'https://localhost:3000', 'http://localhost.evil.com', 'https://meowzeum-henna.vercel.app.evil.com']) {
      const res = await makeApp(authCors).request('/', { headers: { Origin: origin } })

      expect(res.headers.get('access-control-allow-origin')).toBeNull()
    }
  })

  it('Allows the methods used by the auth routes', async () => {
    const res = await preflight(makeApp(authCors), 'http://localhost:3000', 'PATCH')
    const methods = res.headers.get('access-control-allow-methods')!.split(',').map((method) => method.trim())

    expect(methods).toEqual(expect.arrayContaining(['GET', 'POST', 'PATCH', 'DELETE']))
    expect(new Set(methods).size).toBe(methods.length)
  })
})
