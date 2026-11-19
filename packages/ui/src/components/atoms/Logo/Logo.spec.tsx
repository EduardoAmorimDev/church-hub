import fs from 'node:fs'
import path from 'node:path'
import { render, screen, within } from '@testing-library/react'
import { Logo } from './Logo'
import { LogoLockups } from './Logo.stories'

const svgOf = (img: HTMLElement) => img.querySelector('svg')

// invariant: the logotype of Figma Logo 14079:205 ("Filadélfia" over "Igreja
// Batista de Canoas"), written apart from the component default.
const LABEL = 'Igreja Batista Filadélfia de Canoas'

describe('Logo', () => {
  it('full logo (C12)', () => {
    render(<Logo />)
    const img = screen.getByRole('img', { name: LABEL })
    const svg = svgOf(img)

    expect(img).toHaveClass('h-10')
    expect(svg).toHaveAttribute('viewBox', '0 0 119 40')
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).toHaveAttribute('focusable', 'false')
    expect(svg).toHaveClass('h-full', 'w-auto')
  })

  it('symbol logo (C13)', () => {
    render(<Logo variant="symbol" />)
    const img = screen.getByRole('img', { name: LABEL })

    expect(img).toHaveClass('h-10')
    expect(svgOf(img)).toHaveAttribute('viewBox', '0 0 41 40')
  })

  it.each([
    'full',
    'symbol',
    'vertical',
    'horizontalStacked',
    'acronym'
  ] as const)(
    'accessible name F26: %s defaults to the full church name',
    variant => {
      render(<Logo variant={variant} />)

      expect(screen.getByRole('img')).toHaveAccessibleName(LABEL)
    }
  )

  it('accessible name F26: a given label wins', () => {
    render(<Logo label="Ir para o início" variant="symbol" />)

    expect(screen.getByRole('img')).toHaveAccessibleName('Ir para o início')
  })

  // invariant: viewBox and path count of the user's Figma exports (Light) of
  // Logo 12967:3338, written apart from the art in `data`.
  it.each([
    ['vertical', '0 0 67 52', 35],
    ['horizontalStacked', '0 0 79 41', 35],
    ['acronym', '0 0 122 41', 9]
  ] as const)(
    'lockup F26: %s draws the Figma art',
    (variant, viewBox, count) => {
      render(<Logo variant={variant} />)
      const img = screen.getByRole('img')
      const paths = Array.from(img.querySelectorAll('path'))
      const fills = paths.map(p => p.getAttribute('class') ?? '')

      expect(img).toHaveClass('h-10', 'text-neutral-999')
      expect(svgOf(img)).toHaveAttribute('viewBox', viewBox)
      expect(paths).toHaveLength(count)
      expect(new Set(fills)).toEqual(
        new Set([
          'fill-current',
          'fill-brand-red',
          'fill-brand-blue',
          'fill-brand-teal'
        ])
      )
      expect(fills.filter(fill => fill === 'fill-brand-red')).toHaveLength(1)
      expect(paths.some(p => p.hasAttribute('fill'))).toBe(false)
    }
  )

  it('lockups story F27: five lockups on light and five on the brand gradient', () => {
    const { container } = render(<LogoLockups />)
    const light = container.querySelector('[data-background="light"]')
    const dark = container.querySelector('[data-background="dark"]')
    if (!(light instanceof HTMLElement) || !(dark instanceof HTMLElement))
      throw new Error('missing a background row')
    const viewBoxes = (row: HTMLElement) =>
      Array.from(row.querySelectorAll('svg')).map(svg =>
        svg.getAttribute('viewBox')
      )
    const expected = [
      '0 0 41 40',
      '0 0 119 40',
      '0 0 67 52',
      '0 0 79 41',
      '0 0 122 41'
    ]

    expect(viewBoxes(light)).toEqual(expected)
    expect(viewBoxes(dark)).toEqual(expected)
    expect(dark).toHaveClass('text-on-brand', 'from-brand-gradient-start')
    within(dark)
      .getAllByRole('img')
      .forEach(img => {
        expect(img).toHaveClass('text-on-brand')
        expect(img).not.toHaveClass('text-neutral-999')
        expect(img.querySelector('.fill-brand-red')).not.toBeNull()
      })
  })

  it('custom label (C14)', () => {
    render(<Logo label="Ir para o início" />)

    expect(
      screen.getByRole('img', { name: 'Ir para o início' })
    ).toBeInTheDocument()
  })

  it('height through className (C15)', () => {
    render(<Logo className="h-6" />)
    const img = screen.getByRole('img')

    expect(img).toHaveClass('h-6')
    expect(img).not.toHaveClass('h-10')
    expect(svgOf(img)).toHaveClass('h-full', 'w-auto')
  })

  it('brand colours come from tokens (C16)', () => {
    const { rerender } = render(<Logo />)

    for (const variant of ['full', 'symbol'] as const) {
      rerender(<Logo variant={variant} />)
      const img = screen.getByRole('img')
      const fills = Array.from(img.querySelectorAll('path')).map(
        p => p.getAttribute('class') ?? ''
      )

      expect(img).toHaveClass('text-neutral-999')
      expect(fills).toContain('fill-current')
      expect(fills).toContain('fill-brand-red')
      expect(fills).toContain('fill-brand-blue')
      expect(fills).toContain('fill-brand-teal')
      expect(fills.every(fill => fill.startsWith('fill-'))).toBe(true)
      expect(
        Array.from(img.querySelectorAll('path')).some(p =>
          p.hasAttribute('fill')
        )
      ).toBe(false)
    }

    for (const file of ['Logo.tsx', 'data/index.ts']) {
      const source = fs.readFileSync(path.join(__dirname, file), 'utf8')
      expect(source).not.toMatch(/#[0-9a-f]{3,8}\b/i)
    }
  })
})
