import { render, screen } from '@testing-library/react'
import { Icon } from '../Icon'
import { FloatingButton } from './FloatingButton'

// invariant: criteria 73-75 of `.tasks/figma-audit-atoms.md` (Figma FAB
// 14238:2541); tags A73-A75 are the checklist proofs.
describe('FloatingButton', () => {
  it('A73 is a 56px round action-primary button with the high shadow', () => {
    render(<FloatingButton icon={<Icon name="add" />} label="Adicionar" />)
    const button = screen.getByRole('button', { name: 'Adicionar' })

    expect(button).toHaveClass(
      'size-14',
      'rounded-full',
      'bg-action-primary',
      'text-on-primary',
      'shadow-elevation-high-bottom',
      'not-disabled:hover:bg-action-primary-hover',
      'not-disabled:active:bg-action-primary-pressed',
      'disabled:bg-disabled',
      'disabled:text-disabled',
      'disabled:shadow-none'
    )
    expect(screen.getByText('add')).toHaveClass('text-icon-28!', 'text-current')
  })

  it('A74 icon only by default, with the label as its name', () => {
    render(<FloatingButton icon={<Icon name="add" />} label="Adicionar" />)
    const button = screen.getByRole('button', { name: 'Adicionar' })

    expect(button).toHaveClass('size-14', 'p-3.5')
    expect(button).toHaveAttribute('aria-label', 'Adicionar')
    expect(screen.queryByText('Adicionar')).not.toBeInTheDocument()
  })

  it('A74 extended shows the Functional/Large label beside the icon', () => {
    render(
      <FloatingButton extended icon={<Icon name="add" />} label="Adicionar" />
    )
    const button = screen.getByRole('button', { name: 'Adicionar' })

    expect(button).toHaveClass('pt-3.5', 'pr-5', 'pb-3.5', 'pl-4', 'gap-2')
    expect(button).not.toHaveAttribute('aria-label')
    expect(screen.getByText('Adicionar')).toHaveClass(
      'text-size-100',
      'font-medium'
    )
  })

  it('A75 sits fixed at the bottom right, with no own layer, below the Painel', () => {
    render(<FloatingButton icon={<Icon name="add" />} label="Adicionar" />)
    const button = screen.getByRole('button')

    expect(button).toHaveClass(
      'fixed',
      'right-4',
      'bottom-6',
      'tablet-up:hidden'
    )
    expect(button.className).not.toMatch(/(^|\s)z-/)
  })

  it('T017 stays on Mobile only: fixed 16/24, 56px round, hidden from Tablet up', () => {
    render(<FloatingButton icon={<Icon name="add" />} label="Adicionar" />)
    const button = screen.getByRole('button', { name: 'Adicionar' })

    expect(button).toHaveClass(
      'fixed',
      'right-4',
      'bottom-6',
      'size-14',
      'rounded-full',
      'bg-action-primary',
      'shadow-elevation-high-bottom',
      'tablet-up:hidden'
    )
    expect(button).not.toHaveClass('panel:hidden')
  })

  it('T017 the extended FAB keeps the 56px height', () => {
    render(
      <FloatingButton extended icon={<Icon name="add" />} label="Adicionar" />
    )

    expect(screen.getByRole('button')).toHaveClass('h-14', 'tablet-up:hidden')
  })

  it('T018 marks itself data-slot="fab" for the Page to detect', () => {
    render(<FloatingButton icon={<Icon name="add" />} label="Adicionar" />)

    expect(screen.getByRole('button')).toHaveAttribute('data-slot', 'fab')
  })
})
