import { createServerFn } from '@tanstack/react-start'
import { setResponseHeader } from '@tanstack/react-start/server'
import { mutationOptions } from '@tanstack/react-query'
import {
    RegistrationInputSchema,
    SessionJWTSchema,
    type RegistrationInput,
    type SessionJWT,
} from '@Meowzeum/shared-types'

type RegistrationResult =
    | { ok: true; user: SessionJWT }
    | { ok: false; error: string }

const registerUserFunc = createServerFn({ method: 'POST' })
    .validator((data: RegistrationInput) => RegistrationInputSchema.parse(data))
    .handler(async ({ data }): Promise<RegistrationResult> => {
        const API_URL =
            process.env.API_URL ??
            (process.env.NODE_ENV === 'production'
                ? 'https://meowzeum-api.onrender.com'
                : process.env.MEOWZEUM_API_URL ?? 'http://127.0.0.1:3001')

        const INTERNAL_API_KEY = process.env.INTERNAL_API_KEY
        if (!INTERNAL_API_KEY) {
            throw new Error('INTERNAL_API_KEY is not set')
        }

        const res = await fetch(`${API_URL}/auth/registration`, {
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
            console.error('Registration API returned a non-JSON response:', {
                status: res.status,
                contentType,
            })
            throw new Error(
                `Registration API returned a non-JSON response (HTTP ${res.status}, ${contentType})`,
            )
        }

        if (!res.ok || !json?.success) {
            return {
                ok: false,
                error: json?.error ?? 'Registration failed',
            }
        }

        const cookies = res.headers.getSetCookie()
        if (cookies.length > 0) {
            setResponseHeader('Set-Cookie', cookies)
        }

        return {
            ok: true,
            user: SessionJWTSchema.parse(json.data),
        }
    })

export const registerUserMutation = () =>
    mutationOptions({
        mutationFn: (data: RegistrationInput) => registerUserFunc({ data }),
    })