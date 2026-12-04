import { createServerFn } from '@tanstack/react-start'
import { setResponseHeader } from '@tanstack/react-start/server'
import { mutationOptions } from '@tanstack/react-query'
import { LoginInputSchema, SessionJWTSchema, type LoginInput, type SessionJWT } from '@Meowzeum/shared-types'

type LoginResult =
    | { ok: true; user: SessionJWT }
    | { ok: false; error: string }

const loginUserFunc = createServerFn({ method: 'POST' })
    .validator((data: LoginInput) => LoginInputSchema.parse(data))
    .handler(async ({ data }): Promise<LoginResult> => {
        const API_URL =
            process.env.API_URL ??
            (process.env.NODE_ENV === 'production'
                ? 'https://meowzeum-api.onrender.com'
                : 'http://localhost:3001')

        const INTERNAL_API_KEY = process.env.INTERNAL_API_KEY
        if (!INTERNAL_API_KEY) {
            throw new Error('INTERNAL_API_KEY is not set')
        }

        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-internal-key': INTERNAL_API_KEY,
            },
            body: JSON.stringify(data),
        })

        const responseText = await res.text()
        let json: { success?: boolean; error?: string; data?: unknown }
        try {
            json = JSON.parse(responseText)
        } catch {
            const contentType = res.headers.get('content-type') ?? 'unknown'
            console.error('Login API returned a non-JSON response:', {
                status: res.status,
                contentType,
            })
            throw new Error(`Login API returned a non-JSON response (HTTP ${res.status}, ${contentType})`)
        }

        if (!res.ok || !json?.success) {
            return {
                ok: false,
                error: json?.error ?? 'Invalid email or password',
            }
        }

        const cookies = res.headers.getSetCookie()
        if (cookies.length) setResponseHeader('Set-Cookie', cookies)

        return {
            ok: true,
            user: SessionJWTSchema.parse(json.data),
        }
    })

export const loginUserMutation = () => mutationOptions({
    mutationFn: (data: LoginInput) => loginUserFunc({ data }),
})