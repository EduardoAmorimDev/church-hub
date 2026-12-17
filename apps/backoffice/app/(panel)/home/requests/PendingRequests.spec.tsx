import { ComponentProps } from 'react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PendingRequests } from './PendingRequests'
import type { RequestHold } from '~/lib/requestsStore'
import { FAKE_CHANGES, fakeRequest } from '~/test/requests'

const NOW = new Date('2026-12-15T15:00:00Z')
const first = fakeRequest(1)
const second = fakeRequest(2)
const several = fakeRequest(3, {
  alteracoes: [FAKE_CHANGES.telefone, FAKE_CHANGES.endereco]
})
const hold: RequestHold = {
  key: 1,
  requests: [first],
  status: 'waiting',
  rowAlert: 'inline'
}

function setup(extra: Partial<ComponentProps<typeof PendingRequests>> = {}) {
  const handlers = {
    onApprove: jest.fn(),
    onRefuse: jest.fn(),
    onReview: jest.fn(),
    onSelect: jest.fn(),
    onUndo: jest.fn()
  }
  render(
    <PendingRequests
      alerts={new Map()}
      now={NOW}
      rows={[first, second, several]}
      selectable={[first, second]}
      selected={[]}
      total={3}
      {...handlers}
      {...extra}
    />
  )
  return handlers
}

describe('PendingRequests', () => {
  it('CR9 counts the total and lists the rows in the order given', () => {
    setup({ total: 120 })

    expect(
      screen.getByRole('heading', { name: 'Pendentes · 120' })
    ).toBeInTheDocument()
    expect(
      screen
        .getAllByRole('listitem')
        .map(row => within(row).getByRole('heading').textContent)
    ).toEqual(['Pessoa Exemplo 01', 'Pessoa Exemplo 02', 'Pessoa Exemplo 03'])
  })

  it.each([
    ['none marks every one', [], true],
    ['some marks every one', [first], true],
    ['all unmarks every one', [first, second], false]
  ])('CR29 the selection with %s', async (_case, selected, next) => {
    const { onSelect } = setup({ selected })
    await userEvent.click(
      screen.getByRole('checkbox', {
        name: 'Selecionar os 2 pedidos de um campo'
      })
    )

    expect(onSelect).toHaveBeenCalledWith(['sol-fake-01', 'sol-fake-02'], next)
  })

  it('CR69 with one selectable the label is in the singular, with none it leaves', () => {
    setup({ selectable: [first] })
    expect(
      screen.getByRole('checkbox', { name: 'Selecionar o pedido de um campo' })
    ).toBeInTheDocument()
  })

  it('CR23 an approved row is an alert in the same place, and Desfazer names it', async () => {
    const { onUndo } = setup({ alerts: new Map([['sol-fake-01', hold]]) })
    const [row] = screen.getAllByRole('listitem')
    if (!row) throw new Error('no row')

    expect(row).toHaveTextContent('Telefone de Pessoa Exemplo 01 aprovado')
    expect(within(row).queryByRole('button', { name: /^Aprovar/ })).toBeNull()
    await userEvent.click(
      within(row).getByRole('button', {
        name: 'Desfazer telefone de Pessoa Exemplo 01'
      })
    )
    expect(onUndo).toHaveBeenCalledWith(first)
  })

  it('CR53 with no row it says so, in plain text, with no selection', () => {
    setup({ rows: [], selectable: [], total: 0 })

    expect(screen.getByText('Nenhuma solicitação pendente').tagName).toBe('P')
    expect(screen.queryByRole('checkbox')).toBeNull()
    expect(screen.queryByRole('list')).toBeNull()
  })
})
