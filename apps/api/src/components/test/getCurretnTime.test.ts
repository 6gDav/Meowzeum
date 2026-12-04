import { describe, it, expect, vi, afterEach } from 'vitest'
import { emilSendTime } from '../auth/helper/getCurretnTime'

afterEach(() => {
  vi.useRealTimers()
})

///time
describe('emilSendTime', () => {
  it('Returns the time in the Budapest time zone', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-01-15T10:30:00Z'))

    expect(emilSendTime()).toBe('15 Jan 2026, 11:30')
  })

  it('Follows the summer time of Budapest', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-07-15T10:30:00Z'))

    expect(emilSendTime()).toBe('15 Jul 2026, 12:30')
  })

  it('Returns the current time on every call', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-01-15T10:30:00Z'))
    const first = emilSendTime()

    vi.setSystemTime(new Date('2026-01-15T12:45:00Z'))

    expect(emilSendTime()).not.toBe(first)
    expect(emilSendTime()).toBe('15 Jan 2026, 13:45')
  })
})
