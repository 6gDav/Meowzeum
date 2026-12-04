// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest'
import { render, cleanup, screen } from '@testing-library/react'
import Footer from '../FooterHeader/Footer'

afterEach(() => {
  cleanup()
})

///footer
describe('Footer', () => {
  it('Renders a footer element', () => {
    const { container } = render(<Footer />)

    expect(container.querySelector('footer')).not.toBeNull()
  })

  it('Shows the cat image', () => {
    render(<Footer />)

    const image = screen.getByAltText('cat-image')
    expect(image.getAttribute('src')).toContain('cat')
  })

  it('Links to the team in a new tab', () => {
    render(<Footer />)

    const link = screen.getByRole('link', { name: 'Meowzeum team' })
    expect(link.getAttribute('href')).toBe('https://github.com/6gDav')
    expect(link.getAttribute('target')).toBe('_blank')
  })

  it('Shows the three link groups', () => {
    render(<Footer />)

    for (const title of ['Services', 'Programming Tools', 'Licence']) {
      expect(screen.getByRole('heading', { name: title })).not.toBeNull()
    }
  })

  it('Shows the service and the tool links', () => {
    render(<Footer />)

    for (const name of [
      'Frontend Code',
      'Backend Code',
      'Read Documentation Here',
      'Design (Tailwind CSS)',
      'Design (CSS)',
      'Framework (React)',
    ]) {
      expect(screen.getByRole('link', { name })).not.toBeNull()
    }
    expect(screen.getByText('MIT (Licence)').tagName).toBe('A')
  })

  it('Uses noreferrer on every link which opens in a new tab', () => {
    const { container } = render(<Footer />)

    const links = Array.from(container.querySelectorAll('a[target="_blank"]'))
    expect(links.length).toBeGreaterThan(0)
    for (const link of links) {
      expect(link.getAttribute('rel')).toContain('noreferrer')
    }
  })
})
