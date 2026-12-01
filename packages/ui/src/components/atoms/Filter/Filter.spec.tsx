import { render, screen } from '@testing-library/react'
import { Filter } from './Filter'

// invariant: criteria 76-81 of `.tasks/figma-audit-atoms.md` (Figma Filter
// 14421:205); tags A76-A81 are the checklist proofs.
describe('Filter', () => {
  it('A76 the label form shows field, value and chevron', () => {
    render(<Filter label="Status:" value="Todos" />)
    const button = screen.getByRole('button', { name: /Status:/ })

    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveClass(
      'h-10',
      'pr-2',
      'pl-3',
      'gap-1',
      'rounded-lg',
      'bg-subtle'
    )
    expect(screen.getByText('Status:')).toHaveClass(
      'text-size-50',
      'font-normal',
      'leading-5',
      'text-secondary'
    )
    expect(screen.getByText('Todos')).toHaveClass(
      'text-size-50',
      'font-medium',
      'leading-5',
      'text-primary'
    )
    expect(screen.getByText('keyboard_arrow_down')).toHaveClass(
      'text-icon-20!',
      'text-secondary'
    )
  })

  it('A77 the icon form is the Filtros button with tune and its count', () => {
    render(<Filter count={1} variant="icon" />)
    const button = screen.getByRole('button', { name: 'Filtros, 1 ativos' })

    expect(button).toHaveClass(
      'h-10',
      'px-3',
      'gap-2',
      'rounded-lg',
      'bg-subtle'
    )
    expect(screen.getByText('tune')).toHaveClass(
      'text-icon-20!',
      'text-primary'
    )
    expect(screen.getByText('Filtros')).toHaveClass(
      'text-size-50',
      'text-primary'
    )
    expect(screen.getByText('1')).toBeInTheDocument()
  })

  it('A78 the icon-only form is a 40px square with the count on its corner', () => {
    render(<Filter count={2} variant="iconOnly" />)
    const button = screen.getByRole('button', { name: 'Filtros, 2 ativos' })
    const pill = screen.getByText('2').parentElement

    expect(button).toHaveClass('w-10', 'h-10', 'justify-center')
    expect(screen.queryByText('Filtros')).not.toBeInTheDocument()
    expect(pill).toHaveClass('absolute', '-top-1.5', '-right-1.5')
  })

  it('A79 the count pill is action-primary and never shows 0', () => {
    const { rerender } = render(<Filter count={3} variant="icon" />)
    const pill = screen.getByText('3').parentElement

    expect(pill).toHaveClass(
      'h-5',
      'px-2',
      'rounded-full',
      'bg-current',
      'text-action-primary'
    )
    expect(screen.getByText('3')).toHaveClass('text-on-primary', 'text-size-25')

    rerender(<Filter count={0} variant="icon" />)
    expect(screen.queryByText('0')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Filtros' })).toBeInTheDocument()

    rerender(<Filter count={3} disabled variant="icon" />)
    expect(screen.getByText('3').parentElement).toHaveClass('text-disabled')
  })

  it('A80 open sets aria-expanded, bg-selected and the up chevron', () => {
    const { rerender } = render(<Filter label="Status:" value="Ativo +1" />)
    const button = screen.getByRole('button')

    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(button).toHaveClass('not-disabled:hover:bg-selected')

    rerender(<Filter label="Status:" open value="Ativo +1" />)
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(button).toHaveClass('bg-selected')
    expect(screen.getByText('keyboard_arrow_up')).toBeInTheDocument()
  })

  it('A81 disabled greys the background and every text', () => {
    render(<Filter disabled label="Status:" value="Todos" />)

    expect(screen.getByRole('button')).toBeDisabled()
    expect(screen.getByRole('button')).toHaveClass('disabled:bg-disabled')
    expect(screen.getByText('Status:')).toHaveClass('text-disabled')
    expect(screen.getByText('Todos')).toHaveClass('text-disabled')
    expect(screen.getByText('keyboard_arrow_down')).toHaveClass('text-disabled')
  })
})
