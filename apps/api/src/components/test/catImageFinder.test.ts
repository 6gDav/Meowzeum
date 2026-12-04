import './mockEnv'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import getCatPictures from '../images/catImageFinder'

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

///imgur
describe('catImageFinder (Imgur)', () => {
  it('Sends the public client id to the imgur api', async () => {
    mockFetch.mockResolvedValue(jsonResponse({ data: [] }))

    await getCatPictures()

    const [url, options] = mockFetch.mock.calls[0]!
    expect(url).toContain('https://api.imgur.com/3/gallery/search')
    expect(url).toContain('q=cats')
    expect(options.headers.Authorization).toMatch(/^Client-ID /)
  })

  it('Returns the links of the single images', async () => {
    mockFetch.mockResolvedValue(jsonResponse({
      data: [
        { link: 'https://i.imgur.com/a.jpg' },
        { link: 'https://i.imgur.com/b.PNG' },
        { link: 'https://i.imgur.com/c.gif' }
      ]
    }))

    expect(await getCatPictures()).toEqual([
      'https://i.imgur.com/a.jpg',
      'https://i.imgur.com/b.PNG',
      'https://i.imgur.com/c.gif'
    ])
  })

  it('Returns the images of the albums', async () => {
    mockFetch.mockResolvedValue(jsonResponse({
      data: [
        {
          is_album: true,
          images: [
            { link: 'https://i.imgur.com/a1.jpeg' },
            { link: 'https://i.imgur.com/a2.png' }
          ]
        }
      ]
    }))

    expect(await getCatPictures()).toEqual(['https://i.imgur.com/a1.jpeg', 'https://i.imgur.com/a2.png'])
  })

  it('Skips the links which are not images', async () => {
    mockFetch.mockResolvedValue(jsonResponse({
      data: [
        { link: 'https://i.imgur.com/video.mp4' },
        { link: 'https://imgur.com/gallery/page' },
        { link: 'https://i.imgur.com/a.jpg' },
        { is_album: true, images: [{ link: 'https://i.imgur.com/clip.gifv' }, {}] },
        {}
      ]
    }))

    expect(await getCatPictures()).toEqual(['https://i.imgur.com/a.jpg'])
  })

  it('Treats an album without images as a single item', async () => {
    mockFetch.mockResolvedValue(jsonResponse({ data: [{ is_album: true, link: 'https://i.imgur.com/cover.jpg' }] }))

    expect(await getCatPictures()).toEqual(['https://i.imgur.com/cover.jpg'])
  })

  it('Returns an empty array if the api answer has no data', async () => {
    mockFetch.mockResolvedValue(jsonResponse({}))

    expect(await getCatPictures()).toEqual([])
  })

  it('Returns an empty array if the data is not an array', async () => {
    mockFetch.mockResolvedValue(jsonResponse({ data: 'nope' }))

    expect(await getCatPictures()).toEqual([])
  })

  it('Returns an empty array if the api returns an error status', async () => {
    mockFetch.mockResolvedValue(jsonResponse({}, false, 429))

    expect(await getCatPictures()).toEqual([])
  })

  it('Returns an empty array if the request fails', async () => {
    mockFetch.mockRejectedValue(new Error('network down'))

    expect(await getCatPictures()).toEqual([])
  })
})
