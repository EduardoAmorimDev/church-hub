import { render, screen, within } from '@testing-library/react'
import { TableCardList, TableCardListItem } from '.'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the DOM semantics; computed px live in styles.spec.ts.
const items: TableCardListItem[] = [
  { id: 'a', subtitle: 'Grupo Exemplo', title: 'Pessoa Exemplo A' },
  { id: 'b', subtitle: 'Grupo Exemplo', title: 'Pessoa Exemplo B' },
  { id: 'c', subtitle: 'Grupo Exemplo', title: 'Pessoa Exemplo C' }
]

const renderList = () =>
  render(<TableCardList aria-label="Visitantes da semana" items={items} />)

describe('TableCardList', () => {
  it('O075 the list is a named ul framed by a rounded-2xl 1px border, clipped', () => {
    renderList()
    const list = screen.getByRole('list', { name: 'Visitantes da semana' })

    expect(list.tagName).toBe('UL')
    expect(list).toHaveClass(
      'rounded-2xl',
      'border',
      'border-default',
      'overflow-hidden'
    )
  })

  it('O075 each item is an li with one TableCard, in order', () => {
    renderList()
    const rows = screen.getAllByRole('listitem')

    expect(rows).toHaveLength(3)
    rows.forEach((row, index) => {
      expect(
        within(row).getByText(`Pessoa Exemplo ${'ABC'.charAt(index)}`)
      ).toBeInTheDocument()
      expect(row.children).toHaveLength(1)
    })
  })

  it('O075 neighbours are split by a 1px border-default, none before the first or after the last', () => {
    renderList()
    const rows = screen.getAllByRole('listitem')

    for (const row of rows) {
      expect(row).toHaveClass('border-b', 'border-default', 'last:border-b-0')
      expect(row).not.toHaveClass('border-t')
    }
    expect(screen.getByRole('list')).not.toHaveClass('divide-y')
  })
})
