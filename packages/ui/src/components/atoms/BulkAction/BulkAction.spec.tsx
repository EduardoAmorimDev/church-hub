import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BulkAction, BulkActionProps } from './BulkAction'
import * as stories from './BulkAction.stories'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the real DOM semantics, not computed styles.
describe('BulkAction', () => {
  it('M185 resolves from @church/ui/atoms/BulkAction', async () => {
    const exported: Record<string, unknown> =
      await import('@church/ui/atoms/BulkAction')

    expect(exported.BulkAction).toBe(BulkAction)
  })

  it('M165 a 40px button padded 0/12 with an 8px gap, radius 12, a 20px icon and the f3 label in text-inverse', async () => {
    const onClick = jest.fn()
    render(<BulkAction iconName="archive" label="Arquivar" onClick={onClick} />)
    const button = screen.getByRole('button', { name: /Arquivar/ })

    expect(button).toHaveClass(
      'h-10',
      'px-3',
      'gap-2',
      'rounded-xl',
      'text-size-50',
      'font-medium',
      'text-inverse',
      'not-disabled:hover:bg-neutral-100'
    )
    expect(within(button).getByText('archive')).toHaveClass(
      'text-icon-20!',
      'text-current'
    )
    await userEvent.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('M166 destructive writes in red-33; disabled reads neutral-67 and does not react', async () => {
    const onClick = jest.fn()
    const { rerender } = render(
      <BulkAction color="destructive" iconName="delete" label="Excluir" />
    )

    expect(screen.getByRole('button')).toHaveClass('text-red-33')
    expect(screen.getByRole('button')).not.toHaveClass('text-inverse')

    rerender(<BulkAction disabled label="Arquivar" onClick={onClick} />)
    const button = screen.getByRole('button')

    expect(button).toBeDisabled()
    expect(button).toHaveClass('disabled:text-neutral-67')
    expect(button).toHaveClass('not-disabled:hover:bg-neutral-100')
    expect(button.className).not.toMatch(/(^|\s)hover:/)
    await userEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('M167 an icon-only action is named by aria-label; chevron adds expand_more 20px after the label', () => {
    // @ts-expect-error an icon-only action without aria-label is a type error
    const unnamed: BulkActionProps = { iconName: 'close' }
    const { rerender } = render(
      <BulkAction aria-label="Limpar seleção" iconName="close" />
    )

    expect(unnamed.iconName).toBe('close')
    expect(
      screen.getByRole('button', { name: 'Limpar seleção' })
    ).toBeInTheDocument()

    rerender(<BulkAction chevron label="Mais" />)
    const button = screen.getByRole('button', { name: /Mais/ })
    const chevron = within(button).getByText('keyboard_arrow_down')

    expect(chevron).toHaveClass('text-icon-20!')
    expect(button.lastElementChild).toBe(chevron)
  })
})

describe('BulkAction stories', () => {
  it('M186 stories per colour, disabled, icon only and chevron, linked to 14247-205', () => {
    expect(stories.default.parameters.design.url).toContain('node-id=14247-205')
    expect(stories.default.title).toBe('atoms/BulkAction')
    expect(Object.keys(stories)).toEqual(
      expect.arrayContaining([
        'Neutral',
        'Destructive',
        'Disabled',
        'IconOnly',
        'WithChevron'
      ])
    )
  })
})
