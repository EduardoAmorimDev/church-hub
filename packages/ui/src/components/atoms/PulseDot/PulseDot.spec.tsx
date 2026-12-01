import { render } from '@testing-library/react'
import { PulseDot } from './PulseDot'

// invariant: criteria 57-59 of `.tasks/figma-audit-atoms.md` (Figma Pulse
// dot 14287:2328); tags A57-A59 are the checklist proofs.
const partsOf = (container: HTMLElement) => {
  const root = container.firstElementChild
  return {
    root,
    ring: root?.querySelector('[data-pulse-ring]') ?? null,
    dot: root?.lastElementChild ?? null
  }
}

describe('PulseDot', () => {
  it.each([
    ['neutral', 'text-secondary'],
    ['accent', 'text-accent-solid'],
    ['positive', 'text-positive-solid'],
    ['attention', 'text-attention-solid'],
    ['destructive', 'text-danger-solid'],
    ['red', 'text-red-67'],
    ['orange', 'text-orange-50'],
    ['yellow', 'text-yellow-33'],
    ['lime', 'text-lime-33'],
    ['green', 'text-green-67'],
    ['cyan', 'text-cyan-67'],
    ['blue', 'text-blue-67'],
    ['indigo', 'text-indigo-67'],
    ['purple', 'text-purple-67'],
    ['pink', 'text-pink-67']
  ] as const)('A57 %s paints the 8px dot %s', (color, colorClass) => {
    const { container } = render(<PulseDot color={color} />)
    const { dot, root } = partsOf(container)

    expect(root).toHaveClass(colorClass, 'size-2')
    expect(dot).toHaveClass('size-2', 'rounded-full', 'bg-current')
  })

  it('A57 defaults to neutral', () => {
    const { container } = render(<PulseDot />)

    expect(partsOf(container).root).toHaveClass('text-secondary')
  })

  it('A58 the 21px ring pulses by default and disappears without pulse', () => {
    const { container, rerender } = render(<PulseDot />)
    const { ring } = partsOf(container)

    expect(ring).toHaveClass(
      'size-5.25',
      'rounded-full',
      'bg-current',
      'opacity-24',
      'animate-pulse-ring'
    )

    rerender(<PulseDot pulse={false} />)
    expect(partsOf(container).ring).toBeNull()
  })

  it('A59 is hidden from assistive technology', () => {
    const { container } = render(<PulseDot />)

    expect(partsOf(container).root).toHaveAttribute('aria-hidden', 'true')
  })
})
