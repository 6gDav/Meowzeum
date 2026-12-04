import { describe, it, expect, vi, beforeEach } from 'vitest'
import { updateProfileMutation } from '../updateProfile'

const serverFnOptions = vi.hoisted(() => [] as unknown[])
const getRequestHeader = vi.hoisted(() => vi.fn())
const setResponseHeader = vi.hoisted(() => vi.fn())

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

vi.mock('@tanstack/react-start/server', () => ({ getRequestHeader, setResponseHeader }))

const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

const validUpdate = {
    firstName: 'Janet',
    lastName: 'Smith',
    email: 'janet.smith@company.com',
}

const apiUser = { firstName: 'Janet', lastName: 'Smith', email: 'janet.smith@company.com' }

const apiResponse = (body: unknown, status = 200, cookies: string[] = []) => {
    const headers = new Headers()
    cookies.forEach((cookie) => headers.append('set-cookie', cookie))
    return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status, headers })
}

const callUpdate = (input: object) => (updateProfileMutation().mutationFn as any)(input)

beforeEach(() => {
    mockFetch.mockReset()
    getRequestHeader.mockReset()
    setResponseHeader.mockReset()
    getRequestHeader.mockReturnValue('token=abc')
    vi.stubEnv('INTERNAL_API_KEY', 'test-key')
    vi.stubEnv('API_URL', 'http://api.test')
})

///route
describe('Profile update server function route', () => {
    it('Is created as a POST server function', () => {
        expect(serverFnOptions).toContainEqual({ method: 'POST' })
    })

    it('Sends the data with PATCH to the backend profile change endpoint', async () => {
        mockFetch.mockResolvedValue(apiResponse({ success: true, data: apiUser }))

        await callUpdate(validUpdate)

        const [url, options] = mockFetch.mock.calls[0]!
        expect(url).toBe('http://api.test/auth/profileChange')
        expect(options.method).toBe('PATCH')
        expect(options.headers['x-internal-key']).toBe('test-key')
        expect(options.headers.cookie).toBe('token=abc')
        expect(JSON.parse(options.body)).toEqual(validUpdate)
    })
})

///logic
describe('Profile update logic', () => {
    it('Successfully returns the updated user', async () => {
        mockFetch.mockResolvedValue(apiResponse({ success: true, data: apiUser }))

        expect(await callUpdate(validUpdate)).toEqual(apiUser)
    })

    it('Sends the new password too', async () => {
        mockFetch.mockResolvedValue(apiResponse({ success: true, data: apiUser }))

        await callUpdate({ ...validUpdate, password: 'N3wP@ssw0rd!' })

        expect(JSON.parse(mockFetch.mock.calls[0]![1].body).password).toBe('N3wP@ssw0rd!')
    })

    it('Trims and lowercases the data before sending', async () => {
        mockFetch.mockResolvedValue(apiResponse({ success: true, data: apiUser }))

        await callUpdate({ firstName: ' Janet ', lastName: ' Smith ', email: ' Janet.Smith@Company.com ' })

        expect(JSON.parse(mockFetch.mock.calls[0]![1].body)).toEqual(validUpdate)
    })

    it('Forwards the cookie of the backend', async () => {
        mockFetch.mockResolvedValue(apiResponse({ success: true, data: apiUser }, 200, ['token=new; HttpOnly']))

        await callUpdate(validUpdate)

        expect(setResponseHeader).toHaveBeenCalledWith('Set-Cookie', ['token=new; HttpOnly'])
    })

    it('Does not set a cookie if the backend did not send one', async () => {
        mockFetch.mockResolvedValue(apiResponse({ success: true, data: apiUser }))

        await callUpdate(validUpdate)

        expect(setResponseHeader).not.toHaveBeenCalled()
    })

    it('Throws the error message of the backend', async () => {
        mockFetch.mockResolvedValue(apiResponse({ success: false, error: 'Email is already in use' }, 409))

        await expect(callUpdate(validUpdate)).rejects.toThrow('Email is already in use')
    })

    it('Throws a default error if the backend answer is not a JSON', async () => {
        mockFetch.mockResolvedValue(apiResponse('Bad Gateway', 502))

        await expect(callUpdate(validUpdate)).rejects.toThrow('Profile update failed')
    })

    it('Throws if the backend says it was not successful', async () => {
        mockFetch.mockResolvedValue(apiResponse({ success: false }, 200))

        await expect(callUpdate(validUpdate)).rejects.toThrow('Profile update failed')
    })

    it('Throws if the INTERNAL_API_KEY is not set', async () => {
        vi.stubEnv('INTERNAL_API_KEY', '')

        await expect(callUpdate(validUpdate)).rejects.toThrow('INTERNAL_API_KEY is not set')
        expect(mockFetch).not.toHaveBeenCalled()
    })

    it('Rejects an empty name without calling the backend', async () => {
        await expect(callUpdate({ ...validUpdate, firstName: '   ' })).rejects.toThrow()
        await expect(callUpdate({ ...validUpdate, lastName: '' })).rejects.toThrow()
        expect(mockFetch).not.toHaveBeenCalled()
    })

    it('Rejects a malformed email without calling the backend', async () => {
        await expect(callUpdate({ ...validUpdate, email: 'not-an-email' })).rejects.toThrow()
        expect(mockFetch).not.toHaveBeenCalled()
    })

    it('Rejects a too short password without calling the backend', async () => {
        await expect(callUpdate({ ...validUpdate, password: 'short' })).rejects.toThrow()
        expect(mockFetch).not.toHaveBeenCalled()
    })
})

///mutation callbacks
describe('Profile update mutation callbacks', () => {
    it('Logs the error on failure', () => {
        const error = vi.spyOn(console, 'error').mockImplementation(() => { })
        const mutation = updateProfileMutation() as any
        const err = new Error('fail')

        mutation.onError(err, validUpdate)

        expect(error).toHaveBeenCalledWith('Profile update failed:', validUpdate.email, err)
        error.mockRestore()
    })
})
