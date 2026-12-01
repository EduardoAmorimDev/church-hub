import { render, screen } from '@testing-library/react'
import { PageIndicator } from './PageIndicator'

// invariant: criteria 61-64 of `.tasks/figma-audit-atoms.md` (Figma Page
// indicator 14287:1018); tags A61-A64 are the checklist proofs.
const dotsOf = () => Array.from(screen.getByRole('img').children)

describe('PageIndicator', () => {
  it.each([2, 3, 4, 5, 6] as const)(
    'A61 renders %i dots 8px apart with the current one 24x8',
    count => {
      render(<PageIndicator count={count} current={1} />)
      const dots = dotsOf()

      expect(screen.getByRole('img')).toHaveClass('gap-2')
      expect(dots).toHaveLength(count)
      dots.forEach((dot, index) =>
        expect(dot).toHaveClass(
          'h-2',
          'rounded-full',
          index === 1 ? 'w-6' : 'w-2'
        )
      )
    }
  )

  it.each([
    ['accent', ['bg-accent-solid'], ['bg-neutral-alpha/20']],
    ['neutral', ['bg-current', 'text-primary'], ['bg-neutral-alpha/20']],
    [
      'inverse',
      ['bg-current', 'text-inverse'],
      ['bg-current', 'text-inverse', 'opacity-40']
    ]
  ] as const)(
    'A62 %s paints the active and idle dots',
    (color, active, idle) => {
      render(<PageIndicator color={color} count={3} current={0} />)
      const [first, second] = dotsOf()

      expect(first).toHaveClass(...active)
      expect(second).toHaveClass(...idle)
    }
  )

  it('A62 defaults to accent', () => {
    render(<PageIndicator count={2} current={0} />)

    expect(dotsOf()[0]).toHaveClass('bg-accent-solid')
  })

  it('A63 is a non-interactive picture named by its position', () => {
    render(<PageIndicator count={4} current={2} />)

    expect(screen.getByRole('img', { name: 'Item 3 de 4' })).toBeInTheDocument()
    expect(screen.queryAllByRole('button')).toHaveLength(0)
  })

  it.each([
    [-2, 0, 'Item 1 de 3'],
    [7, 2, 'Item 3 de 3']
  ] as const)(
    'A64 current %i clamps to dot %i',
    (current, activeIndex, name) => {
      render(<PageIndicator count={3} current={current} />)

      expect(screen.getByRole('img', { name })).toBeInTheDocument()
      expect(dotsOf()[activeIndex]).toHaveClass('w-6')
    }
  )
})
