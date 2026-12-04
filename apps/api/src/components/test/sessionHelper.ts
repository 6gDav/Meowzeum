import { sign } from 'hono/jwt'
import { app } from '../../index'

//every request gets a new IP to avoid the rate limiter
let ipCounter = 0
export const callApi = (method: string, path: string, options: { body?: unknown; cookie?: string; headers?: Record<string, string> } = {}) => {
  ipCounter++
  const { body, cookie, headers } = options
  return app.request(path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'x-internal-key': 'test-key',
      'x-forwarded-for': `10.1.0.${ipCounter}`,
      ...(cookie ? { cookie } : {}),
      ...headers
    },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body)
  })
}

const now = () => Math.floor(Date.now() / 1000)

export const makeCookie = async (sub: unknown = '3', exp = now() + 3600, secret = 'test-secret') =>
  `token=${await sign({ sub, email: 'jane.doe@company.com', iat: now(), exp }, secret)}`
