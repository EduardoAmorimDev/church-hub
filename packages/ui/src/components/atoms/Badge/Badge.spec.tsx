import { render, screen } from '@testing-library/react'
import { Badge } from './Badge'

// invariant: criteria 28, 29 and 88 of `.tasks/figma-audit-atoms.md` (Figma
// Badge 12971:17488, read 19/11/2026); tags A28, A29 and A88 are the proofs.
describe('Badge', () => {
  it.each([
    ['red', 'bg-red-alpha/20', 'text-red-67'],
    ['orange', 'bg-orange-alpha/20', 'text-orange-50'],
    ['yellow', 'bg-yellow-alpha/20', 'text-yellow-50'],
    ['lime', 'bg-lime-alpha/20', 'text-lime-50'],
    ['green', 'bg-green-alpha/20', 'text-green-67'],
    ['cyan', 'bg-cyan-alpha/20', 'text-cyan-50'],
    ['blue', 'bg-blue-alpha/10', 'text-blue-67'],
    ['indigo', 'bg-indigo-alpha/10', 'text-indigo-83'],
    ['purple', 'bg-purple-alpha/10', 'text-purple-67'],
    ['pink', 'bg-pink-alpha/10', 'text-pink-67']
  ] as const)('A28 low %s reuses the Tag hue %s / %s', (color, fill, label) => {
    render(<Badge color={color}>Ativo</Badge>)

    expect(screen.getByText('Ativo')).toHaveClass(fill, label)
  })

  it('A28 low neutral is the plain bg-subtle pill without an outline', () => {
    render(<Badge color="neutral">Ativo</Badge>)
    const badge = screen.getByText('Ativo')

    expect(badge).toHaveClass('bg-subtle', 'text-secondary', 'border-0')
    expect(badge).not.toHaveClass('bg-surface')
  })

  it.each([
    ['red', 'bg-red-67', 'text-on-danger'],
    ['orange', 'bg-orange-50', 'text-inverse'],
    ['yellow', 'bg-yellow-33', 'text-inverse'],
    ['lime', 'bg-lime-33', 'text-inverse'],
    ['green', 'bg-green-67', 'text-inverse'],
    ['cyan', 'bg-cyan-67', 'text-inverse'],
    ['blue', 'bg-blue-67', 'text-on-accent'],
    ['indigo', 'bg-indigo-67', 'text-inverse'],
    ['purple', 'bg-purple-67', 'text-inverse'],
    ['pink', 'bg-pink-67', 'text-inverse']
  ] as const)('A29 high %s fills %s and writes %s', (color, fill, label) => {
    render(
      <Badge color={color} variant="high">
        Ativo
      </Badge>
    )

    expect(screen.getByText('Ativo')).toHaveClass(fill, label)
  })

  it('A29 high neutral is the outlined surface badge', () => {
    render(
      <Badge color="neutral" variant="high">
        Ativo
      </Badge>
    )

    expect(screen.getByText('Ativo')).toHaveClass(
      'border',
      'border-default',
      'bg-surface',
      'text-secondary'
    )
  })

  it('A88 defaults to a small, low, neutral inline span that does not wrap', () => {
    render(<Badge>Inativo</Badge>)
    const badge = screen.getByText('Inativo')

    expect(badge.tagName).toBe('SPAN')
    expect(badge).toHaveClass(
      'inline-flex',
      'whitespace-nowrap',
      'h-5',
      'text-size-25',
      'bg-subtle',
      'text-secondary'
    )
  })

  it('A88 defaults to small when high', () => {
    render(<Badge variant="high">Novo</Badge>)

    expect(screen.getByText('Novo')).toHaveClass(
      'h-5',
      'text-size-25',
      'bg-surface'
    )
  })
})
