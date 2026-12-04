// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, cleanup, act } from '@testing-library/react'
import CursorWatchingCat, { CursorWatchingCat as NamedCat } from '../catEye/catEye'

const renderCat = (className?: string) => {
  const { container } = render(<CursorWatchingCat className={className} />)
  const svg = container.querySelector('svg')!
  svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 400 }) as DOMRect
  return svg
}

const moveMouse = (clientX: number, clientY: number) =>
  act(() => {
    window.dispatchEvent(new MouseEvent('mousemove', { clientX, clientY }))
  })

//the first two groups are the pupils, the last one is the nose and the whiskers
const transforms = (svg: SVGSVGElement) =>
  Array.from(svg.querySelectorAll('g')).map((group) => group.getAttribute('transform'))

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

///render
describe('CursorWatchingCat render', () => {
  it('Is exported as default and as named too', () => {
    expect(NamedCat).toBe(CursorWatchingCat)
  })

  it('Renders a hidden 400x400 svg', () => {
    const svg = renderCat()

    expect(svg.getAttribute('viewBox')).toBe('0 0 400 400')
    expect(svg.getAttribute('aria-hidden')).toBe('true')
  })

  it('Uses the default size class', () => {
    expect(renderCat().getAttribute('class')).toContain('w-28 h-28')
  })

  it('Uses the given size class', () => {
    const svg = renderCat('w-40 h-40')

    expect(svg.getAttribute('class')).toContain('w-40 h-40')
    expect(svg.getAttribute('class')).not.toContain('w-28')
  })

  it('Starts with the pupils in the middle of the eyes', () => {
    expect(transforms(renderCat())).toEqual(['translate(0, 0)', 'translate(0, 0)', 'translate(0, 0)'])
  })
})

///mouse
describe('CursorWatchingCat mouse tracking', () => {
  it('Moves the pupils toward the cursor', () => {
    const svg = renderCat()

    moveMouse(150, 200)

    //the left eye is at 140 and the right eye is at 260, the cursor is at 150
    expect(transforms(svg)[0]).toBe('translate(1.2, 0)')
    expect(transforms(svg)[1]).toMatch(/^translate\(-13\.2, .*\)$/)
  })

  it('Does not move the pupils more than 18 units', () => {
    const svg = renderCat()

    moveMouse(400, 200)

    expect(transforms(svg)[0]).toBe('translate(18, 0)')
    expect(transforms(svg)[1]).toBe('translate(16.8, 0)')
  })

  it('Moves the pupils down if the cursor is under them', () => {
    const svg = renderCat()

    moveMouse(140, 400)

    expect(transforms(svg)[0]).toMatch(/^translate\(.*, 18\)$/)
  })

  it('Moves the nose a bit toward the cursor', () => {
    const svg = renderCat()

    moveMouse(400, 200)

    expect(transforms(svg)[2]).toBe('translate(6, 0)')
  })

  it('Limits the nose movement to 8 units', () => {
    const svg = renderCat()

    moveMouse(5000, -5000)

    expect(transforms(svg)[2]).toBe('translate(8, -8)')
  })

  it('Uses the size of the svg for the cursor position', () => {
    const svg = renderCat()
    svg.getBoundingClientRect = () => ({ left: 100, top: 100, width: 200, height: 200 }) as DOMRect

    moveMouse(300, 200)

    //(300 - 100) * 2 = 400 and (200 - 100) * 2 = 200 in the svg space
    expect(transforms(svg)[0]).toBe('translate(18, 0)')
  })

  it('Does not break if the svg has no size', () => {
    const svg = renderCat()
    svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: 0, height: 0 }) as DOMRect

    moveMouse(0, 0)

    expect(transforms(svg)).toEqual(['translate(0, 0)', 'translate(0, 0)', 'translate(0, 0)'])
  })
})

///listener
describe('CursorWatchingCat listener', () => {
  it('Listens to the mouse move on the window', () => {
    const add = vi.spyOn(window, 'addEventListener')

    renderCat()

    expect(add).toHaveBeenCalledWith('mousemove', expect.any(Function))
  })

  it('Removes the listener when it is unmounted', () => {
    const remove = vi.spyOn(window, 'removeEventListener')
    const { unmount } = render(<CursorWatchingCat />)

    unmount()

    expect(remove).toHaveBeenCalledWith('mousemove', expect.any(Function))
  })
})
