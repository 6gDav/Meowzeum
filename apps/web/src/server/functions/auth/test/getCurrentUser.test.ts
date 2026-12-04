import { describe, it, expect, vi, beforeEach } from 'vitest'
import { getCurrentUserFunc, currentUserQueryOptions } from '../getCurrentUser'

const serverFnOptions = vi.hoisted(() => [] as unknown[])
const getRequestHeader = vi.hoisted(() => vi.fn())

vi.mock('@tanstack/react-start', () => ({
    createServerFn: (options: unknown) => {
        serverFnOptions.push(options)
        let validate = (data: unknown) => data
        const builder = {
            validator: (fn: (data: unknown) => unknown) => {
                validate = fn
                return builder
            },
            handler: (fn: (args: { data: unknown }) => unknown) =>
                async (args?: { data?: unknown }) => fn({ data: validate(args?.data) }),
        }
        return builder
    },
}))

vi.mock('@tanstack/react-start/server', () => ({ getRequestHeader }))

const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

const apiUser = { firstName: 'Jane', lastName: 'Doe', email: 'jane.doe@company.com', avatar: 'AQID' }

const apiResponse = (body: unknown, status = 200, cookies: string[] = []) => {
    const headers = new Headers()
    cookies.forEach((cookie) => headers.append('set-cookie', cookie))
    return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status, headers })
}

beforeEach(() => {
    mockFetch.mockReset()
    getRequestHeader.mockReset()
    getRequestHeader.mockReturnValue('token=abc')
    vi.stubEnv('INTERNAL_API_KEY', 'test-key')
    vi.stubEnv('API_URL', 'http://api.test')
})

///route
describe('Current user server function route', () => {
    it('Is created as a GET server function', () => {
        expect(serverFnOptions).toContainEqual({ method: 'GET' })
    })

    it('Sends the cookie and the internal key to the backend me endpoint', async () => {
        mockFetch.mockResolvedValue(apiResponse({ success: true, data: apiUser }))

        await getCurrentUserFunc()

        const [url, options] = mockFetch.mock.calls[0]!
        expect(url).toBe('http://api.test/auth/me')
        expect(options.method).toBe('GET')
        expect(options.headers.cookie).toBe('token=abc')
        expect(options.headers['x-internal-key']).toBe('test-key')
    })
})

///logic
describe('Current user logic', () => {
    it('Returns the user of the backend', async () => {
        mockFetch.mockResolvedValue(apiResponse({ success: true, data: apiUser }))

        expect(await getCurrentUserFunc()).toEqual(apiUser)
    })

    it('Returns null without a cookie and does not call the backend', async () => {
        getRequestHeader.mockReturnValue(undefined)

        expect(await getCurrentUserFunc()).toBeNull()
        expect(mockFetch).not.toHaveBeenCalled()
    })

    it('Returns null if the backend does not accept the session', async () => {
        mockFetch.mockResolvedValue(apiResponse({ success: false, error: 'Not authenticated' }, 401))

        expect(await getCurrentUserFunc()).toBeNull()
    })

    it('Returns null if the backend says it was not successful', async () => {
        mockFetch.mockResolvedValue(apiResponse({ success: false }))

        expect(await getCurrentUserFunc()).toBeNull()
    })

    it('Returns null if the backend answer is not a JSON', async () => {
        mockFetch.mockResolvedValue(apiResponse('Bad Gateway', 200))

        expect(await getCurrentUserFunc()).toBeNull()
    })

    it('Throws if the INTERNAL_API_KEY is not set', async () => {
        vi.stubEnv('INTERNAL_API_KEY', '')

        await expect(getCurrentUserFunc()).rejects.toThrow('INTERNAL_API_KEY is not set')
        expect(mockFetch).not.toHaveBeenCalled()
    })
})

///query options
describe('Current user query options', () => {
    it('Uses the currentUser query key', () => {
        expect(currentUserQueryOptions().queryKey).toEqual(['currentUser'])
    })

    it('Keeps the user fresh for 5 minutes', () => {
        expect(currentUserQueryOptions().staleTime).toBe(1000 * 60 * 5)
    })
})
