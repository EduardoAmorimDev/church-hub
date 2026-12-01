import { render, screen } from '@testing-library/react'
import { Spinner } from './Spinner'

// invariant: criteria 41, 55 and 56 of `.tasks/figma-audit-atoms.md` (Figma
// Spinner 14165:207); tags A41, A55 and A56 are the checklist proofs.
describe('Spinner', () => {
  it('A41 announces "Carregando" by default', () => {
    render(<Spinner />)
    const status = screen.getByRole('status', { name: 'Carregando' })

    expect(status).not.toHaveAttribute('aria-hidden')
    expect(status).toHaveClass(
      'rounded-full',
      'border-2',
      'border-current',
      'border-r-transparent',
      'animate-spinner'
    )
  })

  it('A41 aria-hidden keeps it out of the accessibility tree', () => {
    const { container } = render(<Spinner aria-hidden />)
    const ring = container.firstElementChild

    expect(ring).toHaveAttribute('aria-hidden', 'true')
    expect(ring).not.toHaveAttribute('role')
    expect(ring).not.toHaveAttribute('aria-label')
  })

  it('A41 a label replaces the default name (C6)', () => {
    render(<Spinner label="Salvando…" />)

    expect(
      screen.getByRole('status', { name: 'Salvando…' })
    ).not.toHaveAttribute('aria-hidden')
  })

  it.each([
    ['small', 'size-4'],
    ['medium', 'size-5'],
    ['large', 'size-6']
  ] as const)('A55 size %s renders %s', (size, sizeClass) => {
    render(<Spinner size={size} />)
    const ring = screen.getByRole('status')

    expect(ring).toHaveClass(sizeClass)
    expect(ring).not.toHaveClass('size-em')
  })

  it('A55 without size the ring follows the font size', () => {
    render(<Spinner />)

    expect(screen.getByRole('status')).toHaveClass('size-em')
  })

  it.each([
    ['neutral', 'text-primary'],
    ['accent', 'text-accent-solid'],
    ['inverse', 'text-inverse']
  ] as const)('A56 color %s paints the arc %s', (color, colorClass) => {
    render(<Spinner color={color} />)

    expect(screen.getByRole('status')).toHaveClass(colorClass, 'border-current')
  })

  it('A56 without color the arc uses the current colour', () => {
    render(<Spinner />)

    expect(screen.getByRole('status').className).not.toMatch(
      /text-(primary|accent-solid|inverse)/
    )
  })
})
