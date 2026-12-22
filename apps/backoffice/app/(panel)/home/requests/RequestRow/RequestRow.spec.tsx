import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RequestRow, type RequestRowProps } from './RequestRow'
import { FAKE_CHANGES, fakeRequest } from '~/test/requests'
import type { ChangeRequest, RequestField } from '~/types/requests'

const NOW = new Date('2026-12-15T15:00:00Z')
const DAY = 86_400_000
const daysAgo = (days: number) =>
  new Date(NOW.getTime() - days * DAY).toISOString()

const THREE: RequestField[] = ['telefone', 'dataNascimento', 'endereco']
const several = fakeRequest(3, {
  alteracoes: THREE.map(field => FAKE_CHANGES[field])
})
const ofGroup = fakeRequest(2, {
  tipo: 'gc',
  titulo: 'GC Exemplo 1',
  solicitante: { nome: 'Pessoa Exemplo 22', propriaPessoa: false },
  alteracoes: [FAKE_CHANGES.diaHorario]
})

function setup(
  request: ChangeRequest = fakeRequest(1),
  extra: Partial<RequestRowProps> = {}
) {
  const handlers = {
    onApprove: jest.fn(),
    onRefuse: jest.fn(),
    onReview: jest.fn(),
    onSelect: jest.fn()
  }
  const { unmount } = render(
    <ul>
      <RequestRow now={NOW} request={request} {...handlers} {...extra} />
    </ul>
  )
  return { handlers, row: screen.getByRole('listitem'), unmount }
}

const buttonTexts = () =>
  screen.getAllByRole('button').map(button => button.textContent)

const isBefore = (a: Element, b: Element) =>
  Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)

const avatarOf = (row: HTMLElement) => {
  const avatar = within(row).getByText(/^[PG]\d$/).parentElement
  if (!avatar) throw new Error('no avatar')
  return avatar
}

describe('RequestRow — one field', () => {
  it('CR10 shows the checkbox, avatar, name, age, tag, values and the two buttons', () => {
    const { row } = setup(fakeRequest(1, { enviadaEm: daysAgo(2) }))
    const inRow = within(row)

    const checkbox = inRow.getByRole('checkbox')
    const name = inRow.getByRole('heading', { name: 'Pessoa Exemplo 01' })
    const tag = inRow.getByText('Telefone')
    const current = inRow.getByText('Atual')
    const next = inRow.getByText('Novo')
    const refuse = inRow.getByRole('button', { name: /^Recusar/ })
    const approve = inRow.getByRole('button', { name: /^Aprovar/ })

    expect(inRow.getByText('há 2 dias')).toBeInTheDocument()
    expect(tag.querySelector('.material-symbols-outlined')).toHaveTextContent(
      'call'
    )
    expect(inRow.getByText('P0')).toBeInTheDocument()
    expect(current.nextElementSibling).toHaveTextContent('(11) 90000-0001')
    expect(next.nextElementSibling).toHaveTextContent('(11) 98888-0002')
    expect(buttonTexts()).toEqual(['Recusar', 'Aprovar'])
    expect(refuse).toHaveClass('bg-transparent')
    expect(approve).toHaveClass('bg-subtle')
    const order = [
      checkbox,
      avatarOf(row),
      name,
      tag,
      current,
      next,
      refuse,
      approve
    ]
    order
      .slice(1)
      .forEach((element, index) =>
        expect(isBefore(order[index] ?? row, element)).toBe(true)
      )
  })

  it('CR93 the tag is on its own line under the name, and the buttons beside the content', () => {
    const { row } = setup()
    const name = within(row).getByRole('heading')
    const who = name.parentElement
    const tags = within(row).getByText('Telefone').parentElement
    const content = who?.parentElement
    const actions = screen.getByRole('button', {
      name: /^Aprovar/
    }).parentElement

    expect(who).toContainElement(avatarOf(row))
    expect(who).not.toContainElement(tags)
    expect(who?.nextElementSibling).toBe(tags)
    expect(content).toHaveClass('flex-col')
    expect(content?.nextElementSibling).toBe(actions)
    expect(actions?.parentElement).toHaveClass('flex', 'mobile-only:flex-col')
    expect(row.firstElementChild).not.toBe(actions?.parentElement)
  })

  it('CR10 each control names the person and the field, after its visible label', async () => {
    const { handlers } = setup()
    const user = userEvent.setup()

    await user.click(
      screen.getByRole('checkbox', {
        name: 'Selecionar Pessoa Exemplo 01, telefone'
      })
    )
    const refuse = screen.getByRole('button', {
      name: 'Recusar telefone de Pessoa Exemplo 01'
    })
    await user.click(refuse)
    const approve = screen.getByRole('button', {
      name: 'Aprovar telefone de Pessoa Exemplo 01'
    })
    await user.click(approve)

    expect(handlers.onSelect).toHaveBeenCalledWith(true)
    expect(handlers.onRefuse).toHaveBeenCalledWith(refuse)
    expect(handlers.onApprove).toHaveBeenCalledWith(approve)
  })

  it('CR11 a person is a circle and a GC a square', () => {
    const person = setup()
    expect(avatarOf(person.row)).toHaveClass('rounded-full')
    person.unmount()

    const group = setup(ofGroup)
    expect(avatarOf(group.row)).toHaveClass('rounded-10')
    expect(avatarOf(group.row)).not.toHaveClass('rounded-full')
  })

  it.each<[string, ChangeRequest, string | null]>([
    ['a GC', ofGroup, 'pedido por Pessoa Exemplo 22 · há 2 dias'],
    [
      'a GC asked by its own leader',
      {
        ...ofGroup,
        solicitante: { nome: 'Pessoa Exemplo 22', propriaPessoa: true }
      },
      'pedido por Pessoa Exemplo 22 · há 2 dias'
    ],
    [
      'a profile asked by someone else',
      fakeRequest(10, {
        solicitante: { nome: 'Pessoa Exemplo 20', propriaPessoa: false }
      }),
      'pedido por Pessoa Exemplo 20 · há 2 dias'
    ],
    ["the person's own profile", fakeRequest(1), null]
  ])('CR12 %s', (_case, request, expected) => {
    const { row } = setup({ ...request, enviadaEm: daysAgo(2) })
    const age = within(row).getByText('há 2 dias').parentElement

    expect(age).toHaveTextContent(expected ?? /^há 2 dias$/)
    if (!expected) expect(row).not.toHaveTextContent('pedido por')
  })

  it.each([
    [7, false],
    [8, true]
  ])('CR13 the age of %i days reads in attention: %s', (days, attention) => {
    setup(fakeRequest(1, { enviadaEm: daysAgo(days) }))
    const age = screen.getByText(`há ${days} dias`)

    if (attention) expect(age).toHaveClass('text-attention')
    else expect(age).not.toHaveClass('text-attention')
  })

  it('CR15 the values are side by side from the desktop up, except the address', () => {
    const { row, unmount } = setup()
    expect(row.querySelector('dl')).toHaveClass(
      'flex-col',
      'desktop-up:flex-row'
    )
    unmount()

    const address = setup(
      fakeRequest(1, { alteracoes: [FAKE_CHANGES.endereco] })
    )
    expect(address.row.querySelector('dl')).toHaveClass('flex-col')
    expect(address.row.querySelector('dl')).not.toHaveClass(
      'desktop-up:flex-row'
    )
  })

  it('CR28 selected, it is marked, filled and outlined, with no buttons', () => {
    const { row } = setup(fakeRequest(1), { selected: true })

    expect(within(row).getByRole('checkbox')).toBeChecked()
    expect(row).toHaveClass('bg-subtle', 'border-emphasis')
    expect(row).not.toHaveClass('border-default')
    expect(within(row).queryByRole('button')).toBeNull()
  })
})

describe('RequestRow — several fields', () => {
  it('CR14 shows one tag per field and only "Revisar 3 campos"', async () => {
    const { handlers, row } = setup(several)
    const inRow = within(row)

    for (const tag of ['Telefone', 'Nascimento', 'Endereço'])
      expect(inRow.getByText(tag)).toBeInTheDocument()
    expect(inRow.queryByRole('checkbox')).toBeNull()
    expect(inRow.queryByText('Atual')).toBeNull()
    expect(inRow.queryByText('Novo')).toBeNull()
    expect(buttonTexts()).toEqual(['Revisar 3 campos'])

    await userEvent.click(
      inRow.getByRole('button', {
        name: 'Revisar 3 campos de Pessoa Exemplo 03'
      })
    )
    expect(handlers.onReview).toHaveBeenCalledTimes(1)
  })
})

describe('RequestRow — several fields in conflict', () => {
  it('CR95 the row warns of each field changed in the Painel', () => {
    const { row } = setup(
      fakeRequest(3, {
        alteracoes: [
          {
            ...FAKE_CHANGES.telefone,
            alteradoNoPainelEm: '2026-12-08T13:00:00.000Z'
          },
          FAKE_CHANGES.profissao,
          {
            ...FAKE_CHANGES.endereco,
            alteradoNoPainelEm: '2026-12-09T13:00:00.000Z'
          }
        ]
      })
    )
    const alerts = within(row).getAllByText(/no Painel em/)

    expect(alerts).toHaveLength(2)
    expect(alerts[0]).toHaveTextContent(
      'O telefone foi alterado no Painel em 08/12, depois do pedido. Aprovar substitui o valor atual.'
    )
    expect(alerts[1]).toHaveTextContent(
      'O endereço foi alterado no Painel em 09/12, depois do pedido. Aprovar substitui o valor atual.'
    )
    expect(within(row).queryByText('Atual')).toBeNull()
  })
})

describe('RequestRow — tablet and mobile', () => {
  it('CR59 below the desktop Atual stays above Novo', () => {
    const { row } = setup()
    const classes = [...(row.querySelector('dl')?.classList ?? [])]

    expect(classes).toContain('flex-col')
    expect(classes.filter(name => name.endsWith(':flex-row'))).toEqual([
      'desktop-up:flex-row'
    ])
  })

  it('CR60 on mobile the buttons stack, Aprovar on top, in full width', () => {
    setup()
    const approve = screen.getByRole('button', { name: /^Aprovar/ })
    const refuse = screen.getByRole('button', { name: /^Recusar/ })

    // why: `col-reverse` draws the last in the DOM first.
    expect(approve.parentElement).toHaveClass('mobile-only:flex-col-reverse')
    expect(approve.parentElement?.lastElementChild).toBe(approve)
    expect(approve).toHaveClass('mobile-only:w-full')
    expect(refuse).toHaveClass('mobile-only:w-full')
  })
})
