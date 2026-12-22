import { ComponentProps } from 'react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RequestHistory } from './RequestHistory'
import { FAKE_CHANGES, fakeRequest } from '~/test/requests'
import { decisionOf } from '~/test/requestsApi'

const NOW = new Date('2026-12-15T15:00:00Z')
const approved = fakeRequest(11, { decisao: decisionOf() })
const refused = fakeRequest(12, {
  alteracoes: [FAKE_CHANGES.endereco],
  decisao: decisionOf({
    resultado: 'recusada',
    camposAprovados: [],
    motivo: 'Pedido duplicado',
    decididaEm: '2026-12-13T00:14:00.000Z'
  })
})

function setup(extra: Partial<ComponentProps<typeof RequestHistory>> = {}) {
  const handlers = { onOpenRequest: jest.fn(), onToggle: jest.fn() }
  render(
    <RequestHistory
      now={NOW}
      open
      requests={[approved, refused]}
      total={27}
      {...handlers}
      {...extra}
    />
  )
  return handlers
}

describe('RequestHistory', () => {
  it('CR52 closed, it shows only the counter, and the button opens it', async () => {
    const { onToggle } = setup({ open: false })
    const toggle = screen.getByRole('button', { name: 'Histórico · 27' })

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('region')).toBeNull()
    await userEvent.click(toggle)
    expect(onToggle).toHaveBeenCalledTimes(1)
  })

  it("CR52 groups by the church's day, today first", () => {
    setup()
    expect(
      screen.getAllByRole('heading', { level: 4 }).map(day => day.textContent)
    ).toEqual(['Hoje', '12/12/2026'])
  })

  it('CR97 the decision is beside the item, and on mobile under it', () => {
    setup()
    const item = within(
      screen.getByRole('region', { name: '12/12/2026' })
    ).getByRole('button')
    const [below, beside] = within(item)
      .getAllByText('Recusada por Admin · 21h14')
      .map(text => text.parentElement)

    expect(below).toHaveClass('tablet-up:hidden')
    expect(beside).toHaveClass('mobile-only:hidden')
    expect(below?.parentElement).toContainElement(
      within(item).getByText('Pessoa Exemplo 12 · Endereço')
    )
    expect(beside?.parentElement).not.toContainElement(
      within(item).getByText('Pessoa Exemplo 12 · Endereço')
    )
    expect(below?.parentElement?.nextElementSibling).toBe(beside?.parentElement)
    expect(item.querySelector('.material-symbols-outlined')).toHaveTextContent(
      'home'
    )
  })

  it('CR54 an item opens its request', async () => {
    const { onOpenRequest } = setup()
    await userEvent.click(
      screen.getByRole('button', { name: /^Pessoa Exemplo 11/ })
    )
    expect(onOpenRequest).toHaveBeenCalledWith('sol-fake-11')
  })

  it('with nothing decided it has no list', () => {
    setup({ requests: [], total: 0 })
    expect(
      screen.getByRole('button', { name: 'Histórico · 0' })
    ).toBeInTheDocument()
    expect(screen.queryByRole('list')).toBeNull()
  })
})
