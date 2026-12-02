import fs from 'node:fs'
import path from 'node:path'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BulkActionBar, BulkBarAction } from './BulkActionBar'
import * as stories from './BulkActionBar.stories'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the real DOM semantics, not computed styles.
const action = (
  label: string,
  color?: BulkBarAction['color']
): BulkBarAction => ({ color, label, onClick: jest.fn() })
const barOf = () => screen.getByRole('group', { name: '3 selecionados' })
// invariant: the name each button reads, aria-hidden glyphs left out.
const labelsOf = () =>
  within(barOf())
    .getAllByRole('button')
    .map(
      button =>
        button.getAttribute('aria-label') ??
        Array.from(button.childNodes)
          .filter(node => node.nodeType === Node.TEXT_NODE)
          .map(node => node.textContent)
          .join('')
    )

describe('BulkActionBar', () => {
  it('M185 resolves from @church/ui/molecules/BulkActionBar', async () => {
    const exported: Record<string, unknown> =
      await import('@church/ui/molecules/BulkActionBar')

    expect(exported.BulkActionBar).toBe(BulkActionBar)
  })

  it('M168 a dark 56px bar padded 8/8/8/16 with the h5 count, actions 4px apart and "Limpar seleção" last', async () => {
    const onClear = jest.fn()
    const actions = [action('Arquivar'), action('Exportar')]
    render(
      <BulkActionBar
        actions={actions}
        count={3}
        label="3 selecionados"
        onClear={onClear}
      />
    )
    const clear = screen.getByRole('button', { name: 'Limpar seleção' })

    expect(barOf()).toHaveClass(
      'h-14',
      'py-2',
      'pr-2',
      'pl-4',
      'gap-2',
      'rounded-2xl',
      'bg-neutral-999',
      'shadow-elevation-high-bottom'
    )
    expect(screen.getByText('3 selecionados')).toHaveClass(
      'text-size-50',
      'font-semibold',
      'text-inverse'
    )
    expect(clear.parentElement).toHaveClass('gap-1')
    expect(clear.parentElement?.lastElementChild).toBe(clear)
    await userEvent.click(screen.getByRole('button', { name: /Arquivar/ }))
    expect(actions[0]?.onClick).toHaveBeenCalledTimes(1)
    await userEvent.click(clear)
    expect(onClear).toHaveBeenCalledTimes(1)
  })

  it('M169 above 3 actions it shows 3 and "Mais", whose menu holds the rest; at most 4 are taken', async () => {
    const actions = [
      action('A1'),
      action('A2'),
      action('A3'),
      action('A4'),
      action('A5')
    ]
    render(
      <BulkActionBar
        actions={actions}
        count={3}
        label="3 selecionados"
        onClear={jest.fn()}
      />
    )
    const more = screen.getByRole('button', { name: /Mais/ })

    expect(labelsOf()).toEqual(['A1', 'A2', 'A3', 'Mais', 'Limpar seleção'])
    expect(more).toHaveAttribute('aria-haspopup', 'menu')

    await userEvent.click(more)
    const menu = screen.getByRole('menu', { name: 'Mais ações' })

    expect(
      within(menu)
        .getAllByRole('menuitem')
        .map(item => item.textContent)
    ).toEqual(['A4'])
    await userEvent.click(within(menu).getByRole('menuitem', { name: 'A4' }))
    expect(actions[3]?.onClick).toHaveBeenCalledTimes(1)
  })

  it('M170 small spans the full width, medium (default) fits; destructive actions go last in the order received', () => {
    const { rerender } = render(
      <BulkActionBar
        actions={[
          action('Excluir', 'destructive'),
          action('Arquivar'),
          action('Remover', 'destructive')
        ]}
        count={3}
        label="3 selecionados"
        onClear={jest.fn()}
      />
    )

    expect(barOf()).toHaveClass('w-fit')
    expect(labelsOf()).toEqual([
      'Arquivar',
      'Excluir',
      'Remover',
      'Limpar seleção'
    ])

    rerender(
      <BulkActionBar
        actions={[]}
        count={3}
        label="3 selecionados"
        onClear={jest.fn()}
        size="small"
      />
    )

    expect(barOf()).toHaveClass('w-full')
    expect(barOf()).not.toHaveClass('w-fit')
  })

  it('M197 count 0 renders nothing', () => {
    const { container } = render(
      <BulkActionBar
        actions={[action('Arquivar')]}
        count={0}
        label="0 selecionados"
        onClear={jest.fn()}
      />
    )

    expect(container).toBeEmptyDOMElement()
  })
})

describe('BulkActionBar stories', () => {
  const source = fs.readFileSync(
    path.join(__dirname, 'BulkActionBar.stories.tsx'),
    'utf8'
  )

  it('M186 stories for Desktop, Mobile, "Mais" and no selection, linked to 14247-205', () => {
    expect(stories.default.parameters.design.url).toContain('node-id=14247-205')
    expect(stories.default.title).toBe('molecules/BulkActionBar')
    expect(Object.keys(stories)).toEqual(
      expect.arrayContaining([
        'Desktop',
        'Mobile',
        'WithMore',
        'WithoutSelection'
      ])
    )
  })

  it('M187 the stories carry no document, e-mail or phone', () => {
    expect(source.match(/\d{3}\.\d{3}\.\d{3}-\d{2}/g) ?? []).toEqual([])
    expect(source.match(/[\w.]+@[\w.]+\.\w+/g) ?? []).toEqual([])
  })
})
