import { describe, it, expect, vi } from 'vitest'
import { Hono } from 'hono'
import limiter from '../middlewares/rateLimiter'

const makeApp = (limit: number) => {
  const app = new Hono()
  app.get('/', limiter(limit), (c) => c.text('ok'))
  return app
}

const get = (app: Hono, headers: Record<string, string> = {}) => app.request('/', { headers })

///limit
describe('rateLimiter middleware', () => {
  it('Lets the requests through under the limit', async () => {
    const app = makeApp(3)

    for (let i = 0; i < 3; i++) {
      expect((await get(app, { 'x-forwarded-for': '1.1.1.1' })).status).toBe(200)
    }
  })

  it('Returns 429 over the limit', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => { })
    const app = makeApp(2)

    await get(app, { 'x-forwarded-for': '2.2.2.2' })
    await get(app, { 'x-forwarded-for': '2.2.2.2' })
    const res = await get(app, { 'x-forwarded-for': '2.2.2.2' })

    expect(res.status).toBe(429)
    expect(await res.text()).toBe('Too much request, please try again later')
    log.mockRestore()
  })

  it('Counts every IP separately', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => { })
    const app = makeApp(1)

    await get(app, { 'x-forwarded-for': '3.3.3.3' })

    expect((await get(app, { 'x-forwarded-for': '3.3.3.3' })).status).toBe(429)
    expect((await get(app, { 'x-forwarded-for': '4.4.4.4' })).status).toBe(200)
    log.mockRestore()
  })

  it('Uses the first IP of the x-forwarded-for list', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => { })
    const app = makeApp(1)

    await get(app, { 'x-forwarded-for': '5.5.5.5, 10.0.0.1' })

    expect((await get(app, { 'x-forwarded-for': '5.5.5.5, 10.0.0.2' })).status).toBe(429)
    log.mockRestore()
  })

  it('Uses the cf-connecting-ip header without x-forwarded-for', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => { })
    const app = makeApp(1)

    await get(app, { 'cf-connecting-ip': '6.6.6.6' })

    expect((await get(app, { 'cf-connecting-ip': '6.6.6.6' })).status).toBe(429)
    expect((await get(app, { 'cf-connecting-ip': '7.7.7.7' })).status).toBe(200)
    log.mockRestore()
  })

  it('Groups the requests without an IP header together', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => { })
    const app = makeApp(1)

    await get(app)

    expect((await get(app)).status).toBe(429)
    log.mockRestore()
  })

  it('Sends the rate limit headers', async () => {
    const res = await get(makeApp(5), { 'x-forwarded-for': '8.8.8.8' })

    expect(res.headers.get('ratelimit-limit')).toBe('5')
    expect(res.headers.get('ratelimit-remaining')).toBe('4')
  })
})
