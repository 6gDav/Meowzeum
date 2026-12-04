import './mockEnv'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import getCatPictures2 from '../images/catImageFinder2'

const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

const jsonResponse = (body: unknown, ok = true, status = 200) => ({
  ok,
  status,
  statusText: ok ? 'OK' : 'Error',
  json: async () => body
})

beforeEach(() => {
  mockFetch.mockReset()
  vi.spyOn(console, 'log').mockImplementation(() => { })
  vi.spyOn(console, 'error').mockImplementation(() => { })
})

///thecatapi
describe('catImageFinder2 (TheCatAPI)', () => {
  it('Asks for 66 images from thecatapi', async () => {
    mockFetch.mockResolvedValue(jsonResponse([]))

    await getCatPictures2()

    expect(mockFetch.mock.calls[0]![0]).toBe('https://api.thecatapi.com/v1/images/search?limit=66')
  })

  it('Sends the api key from the environment', async () => {
    vi.stubEnv('CAT_API_KEY', 'cat-key')
    mockFetch.mockResolvedValue(jsonResponse([]))

    await getCatPictures2()

    expect(mockFetch.mock.calls[0]![1].headers['x-api-key']).toBe('cat-key')
    vi.unstubAllEnvs()
  })

  it('Sends an empty api key if there is none', async () => {
    vi.stubEnv('CAT_API_KEY', '')
    mockFetch.mockResolvedValue(jsonResponse([]))

    await getCatPictures2()

    expect(mockFetch.mock.calls[0]![1].headers['x-api-key']).toBe('')
    vi.unstubAllEnvs()
  })

  it('Returns the urls of the images', async () => {
    mockFetch.mockResolvedValue(jsonResponse([
      { id: 'a', url: 'https://cdn2.thecatapi.com/images/a.jpg' },
      { id: 'b', url: 'https://cdn2.thecatapi.com/images/b.png' }
    ]))

    expect(await getCatPictures2()).toEqual([
      'https://cdn2.thecatapi.com/images/a.jpg',
      'https://cdn2.thecatapi.com/images/b.png'
    ])
  })

  it('Skips the items without a url', async () => {
    mockFetch.mockResolvedValue(jsonResponse([{ id: 'a' }, { url: 'https://cdn2.thecatapi.com/images/b.png' }]))

    expect(await getCatPictures2()).toEqual(['https://cdn2.thecatapi.com/images/b.png'])
  })

  it('Returns an empty array if the answer is not an array', async () => {
    mockFetch.mockResolvedValue(jsonResponse({ message: 'nope' }))

    expect(await getCatPictures2()).toEqual([])
  })

  it('Returns an empty array if the api returns an error status', async () => {
    mockFetch.mockResolvedValue(jsonResponse({}, false, 401))

    expect(await getCatPictures2()).toEqual([])
  })

  it('Returns an empty array if the request fails', async () => {
    mockFetch.mockRejectedValue(new Error('network down'))

    expect(await getCatPictures2()).toEqual([])
  })
})
