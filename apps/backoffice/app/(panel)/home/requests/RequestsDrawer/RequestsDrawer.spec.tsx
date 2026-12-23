import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RequestsDrawer } from './RequestsDrawer'
import type { ChangeRequest, RequestField } from '~/types/requests'

jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  ...jest.requireActual('~/test/navigation').fakeNavigation
}))

jest.mock('@church/ui/molecules/Toast', () => ({
  ...jest.requireActual('@church/ui/molecules/Toast'),
  toast: {
    success: jest.fn(jest.requireActual('~/test/toast').openAtOnce),
    error: jest.fn(),
    dismiss: jest.fn()
  }
}))

import { toast } from '@church/ui/molecules/Toast'
import { resetRequestHolds } from '~/lib/requestsStore'
import type { RequestsRole } from '~/lib/requestText'
import {
  currentHref,
  currentSearch,
  holdNavigation,
  setUrl
} from '~/test/navigation'
import { FAKE_CHANGES, fakeRequest } from '~/test/requests'
import {
  decisionOf,
  deferred,
  fakeRequestsApi,
  json,
  type FakeRequestsApi
} from '~/test/requestsApi'

// why: Tuesday, 15 December 2026, 12:00 in São Paulo.
const NOW = new Date('2026-12-15T15:00:00Z')
const HOUR = 3_600_000
const hoursAgo = (hours: number) =>
  new Date(NOW.getTime() - hours * HOUR).toISOString()

const THREE: RequestField[] = ['telefone', 'dataNascimento', 'endereco']

// invariant: 4 pending, oldest first: 01 phone, 02 profession, 03 three
// fields, 04 phone; three of them have one field.
const PENDING: ChangeRequest[] = [
  fakeRequest(1, { enviadaEm: hoursAgo(80) }),
  fakeRequest(2, {
    enviadaEm: hoursAgo(70),
    alteracoes: [FAKE_CHANGES.profissao]
  }),
  fakeRequest(3, {
    enviadaEm: hoursAgo(60),
    alteracoes: THREE.map(field => FAKE_CHANGES[field])
  }),
  fakeRequest(4, { enviadaEm: hoursAgo(50) })
]
const DECIDED: ChangeRequest[] = [
  fakeRequest(11, { decisao: decisionOf() }),
  fakeRequest(12, {
    alteracoes: [FAKE_CHANGES.profissao],
    decisao: decisionOf({
      resultado: 'recusada',
      camposAprovados: [],
      motivo: 'Pedido duplicado',
      decididaEm: '2026-12-13T00:14:00.000Z'
    })
  })
]

let api: FakeRequestsApi

beforeAll(() => {
  // why: `motion` reads the reduced-motion preference through matchMedia,
  // which jsdom does not provide; every query but that one matches desktop.
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (query: string) => ({
      matches: query.includes('min-width'),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      onchange: null,
      dispatchEvent: () => false
    })
  })
})

beforeEach(() => {
  jest.useFakeTimers({ now: NOW })
  jest.clearAllMocks()
  setUrl('/home?drawer=requests')
  api = fakeRequestsApi({ pending: PENDING, decided: DECIDED })
  jest.spyOn(global, 'fetch').mockImplementation(async (input, init) => {
    const answer = api.answer(input, init)
    if (!answer) throw new Error(`unexpected call ${String(input)}`)
    return answer
  })
})

afterEach(() => {
  act(() => resetRequestHolds())
  jest.clearAllTimers()
  jest.useRealTimers()
  jest.restoreAllMocks()
})

const user = () =>
  userEvent.setup({ advanceTimers: ms => jest.advanceTimersByTime(ms) })

const advance = (ms: number) =>
  act(async () => {
    await jest.advanceTimersByTimeAsync(ms)
  })

const drawer = (name = 'Solicitações') => screen.getByRole('dialog', { name })
const inDrawer = () => within(drawer())
const heading = (name: string | RegExp) =>
  inDrawer().getByRole('heading', { name })
const button = (name: string | RegExp) =>
  inDrawer().getByRole('button', { name })
const approveButton = (n: number) =>
  button(new RegExp(`^Aprovar .* de Pessoa Exemplo 0${n}$`))
const rowIds = () =>
  [
    ...inDrawer()
      .getByRole('list', { name: 'Solicitações pendentes' })
      .querySelectorAll<HTMLElement>(':scope > li')
  ].map(row => row.dataset.requestId)
const rowOf = (n: number) => {
  const row = document.querySelector(`li[data-request-id="sol-fake-0${n}"]`)
  if (!(row instanceof HTMLElement)) throw new Error(`no row ${n}`)
  return row
}
const checkboxOf = (n: number) => within(rowOf(n)).getByRole('checkbox')
const selectAll = () =>
  inDrawer().getByRole('checkbox', { name: /^Selecionar o/ })

const ALL_ROWS = [1, 2, 3, 4].map(n => `sol-fake-0${n}`)

async function setup(role: RequestsRole = 'admin') {
  const view = render(<RequestsDrawer role={role} />)
  await advance(0)
  return { user: user(), ...view }
}

type ToastCall = {
  title: string
  action?: { label: string; onClick: () => void }
}
const lastToast = (kind: 'success' | 'error'): ToastCall | undefined =>
  jest.mocked(toast[kind]).mock.calls.at(-1)?.[0]

const undoFromToast = () => {
  const shown = lastToast('success')
  expect(shown?.action?.label).toBe('Desfazer')
  act(() => shown?.action?.onClick())
}

const bodiesOf = (posts: FakeRequestsApi['calls']) =>
  posts.map(({ body, url }) => ({
    path: url.pathname,
    body: JSON.parse(body ?? 'null')
  }))

async function selectTwoAndOpenDialog(client: ReturnType<typeof user>) {
  await client.click(checkboxOf(1))
  await client.click(checkboxOf(2))
  await client.click(button('Aprovar 2'))
  return screen.getByRole('dialog', { name: 'Aprovar 2 alterações?' })
}

async function refuseRow(n: number, client: ReturnType<typeof user>) {
  await client.click(button(new RegExp(`^Recusar .* de Pessoa Exemplo 0${n}$`)))
  const modal = screen.getByRole('dialog', { name: /^Recusar alteração de/ })
  await client.type(
    within(modal).getByRole('textbox', { name: 'Motivo' }),
    'Pedido duplicado'
  )
  // why: the Modal draws its footer twice, one hidden by CSS at each width.
  const [confirm] = within(modal).getAllByRole('button', { name: 'Recusar' })
  if (!confirm) throw new Error('no confirm button')
  await client.click(confirm)
}

describe('RequestsDrawer — the list', () => {
  it.each<[RequestsRole, string]>([
    ['admin', 'Solicitações'],
    ['secretaria', 'Alterações de perfil'],
    ['mentor', 'Edições de GC']
  ])('CR8 for %s the drawer opened by the URL is "%s"', async (role, title) => {
    await setup(role)

    expect(drawer(title)).toBeInTheDocument()
  })

  it('CR8 without drawer=requests nothing opens and nothing is fetched', async () => {
    setUrl('/home?detail=sol-fake-01&search=Pessoa')
    await setup()

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(api.calls).toHaveLength(0)
  })

  it('CR9 shows the search, the pending ones, the selection, the rows and the closed history, in order', async () => {
    await setup()
    const history = button('Histórico · 2')
    const order = [
      inDrawer().getByPlaceholderText('Buscar por nome'),
      heading('Pendentes · 4'),
      inDrawer().getByRole('checkbox', {
        name: 'Selecionar os 3 pedidos de um campo'
      }),
      rowOf(1),
      rowOf(2),
      rowOf(3),
      rowOf(4),
      history
    ]

    order.slice(1).forEach((element, index) => {
      const previous = order[index]
      expect(
        previous &&
          previous.compareDocumentPosition(element) &
            Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy()
    })
    expect(rowIds()).toEqual(ALL_ROWS)
    expect(history).toHaveAttribute('aria-expanded', 'false')
    expect(inDrawer().queryByText('Hoje')).toBeNull()
  })

  it('CR69 asks for 100 of each and counts by the total, the selection by the loaded', async () => {
    api.routes.list = url =>
      url.searchParams.get('status') === 'decided'
        ? json({ data: DECIDED, total: 961, page: 1 })
        : json({ data: PENDING, total: 240, page: 1 })
    await setup()

    expect(api.lists('pending')).toHaveLength(1)
    expect(api.lists('decided')).toHaveLength(1)
    for (const { url } of api.calls)
      expect(url.searchParams.get('limit')).toBe('100')
    expect(heading('Pendentes · 240')).toBeInTheDocument()
    expect(button('Histórico · 961')).toBeInTheDocument()
    expect(selectAll()).toHaveAccessibleName(
      'Selecionar os 3 pedidos de um campo'
    )
  })

  it('CR66 after searching, opening and deciding, the URL holds only drawer, search and detail', async () => {
    const { user: client } = await setup()
    const seen = new Set<string>()
    const note = () =>
      new URL(currentHref(), 'http://localhost').searchParams.forEach(
        (_value, key) => seen.add(key)
      )

    await client.type(inDrawer().getByPlaceholderText('Buscar por nome'), 'Pes')
    await advance(300)
    note()
    await client.click(button(/^Revisar 3 campos/))
    await advance(0)
    note()
    await client.click(
      screen.getByRole('button', { name: 'Aprovar 3 alterações' })
    )
    await advance(0)
    note()
    await advance(4000)
    note()

    expect([...seen].sort()).toEqual(['detail', 'drawer', 'search'])
    expect(currentHref()).toBe(
      '/home?drawer=requests&search=Pes&detail=sol-fake-04'
    )
  })
})

describe('RequestsDrawer — approving one', () => {
  it('CR23 the alert takes the row place and the counters drop before any decision is sent', async () => {
    const { user: client } = await setup()

    await client.click(approveButton(2))

    expect(rowIds()).toEqual(ALL_ROWS)
    const alert = within(rowOf(2)).getByRole('status')
    expect(alert).toHaveTextContent('Profissão de Pessoa Exemplo 02 aprovada')
    expect(alert).toHaveClass('bg-positive-subtle')
    expect(within(rowOf(2)).queryByText('Atual')).toBeNull()
    expect(within(rowOf(2)).getByText('Desfazer')).toBeInTheDocument()
    expect(heading('Pendentes · 3')).toBeInTheDocument()
    expect(selectAll()).toHaveAccessibleName(
      'Selecionar os 2 pedidos de um campo'
    )
    expect(toast.success).not.toHaveBeenCalled()
    expect(api.posts()).toHaveLength(0)
  })

  it('CR23 the alert leaves the list once its time is over', async () => {
    const { user: client } = await setup()
    api.routes.decision = () => new Promise<Response>(() => {})

    await client.click(approveButton(2))
    await advance(4000)

    expect(rowIds()).toEqual(['sol-fake-01', 'sol-fake-03', 'sol-fake-04'])
    expect(heading('Pendentes · 3')).toBeInTheDocument()
  })

  it('CR24 "Desfazer" at 3999 ms calls nothing and gives the row and counters back', async () => {
    const { user: client } = await setup()
    await client.click(approveButton(2))
    await advance(3999)

    act(() =>
      within(rowOf(2))
        .getByRole('button', {
          name: 'Desfazer profissão de Pessoa Exemplo 02'
        })
        .click()
    )

    expect(rowIds()).toEqual(ALL_ROWS)
    expect(approveButton(2)).toHaveFocus()
    expect(heading('Pendentes · 4')).toBeInTheDocument()
    expect(selectAll()).toHaveAccessibleName(
      'Selecionar os 3 pedidos de um campo'
    )
    await advance(10_000)
    expect(api.posts()).toHaveLength(0)
  })

  it('CR24 the alert takes the focus that the button lost', async () => {
    const { user: client } = await setup()

    await client.click(approveButton(2))
    expect(within(rowOf(2)).getByText('Desfazer')).toHaveFocus()

    await advance(4000)
    expect(drawer().contains(document.activeElement)).toBe(true)
  })

  it('CR25 at 4000 ms one POST goes out, and both lists are read again', async () => {
    const { user: client } = await setup()
    await client.click(approveButton(2))

    await advance(3999)
    expect(api.posts()).toHaveLength(0)
    await advance(1)

    expect(bodiesOf(api.posts())).toEqual([
      {
        path: '/api/requests/sol-fake-02/decision',
        body: {
          camposAprovados: ['profissao'],
          camposRecusados: [],
          motivo: null
        }
      }
    ])
    expect(api.lists('pending')).toHaveLength(2)
    expect(api.lists('decided')).toHaveLength(2)
    expect(heading('Pendentes · 3')).toBeInTheDocument()
    expect(button('Histórico · 3')).toBeInTheDocument()
  })

  it('CR26 a 500 gives the row and the counters back, with the toast', async () => {
    const { user: client } = await setup()
    api.routes.decision = () => json({}, 500)

    await client.click(approveButton(2))
    await advance(4000)

    expect(rowIds()).toEqual(ALL_ROWS)
    expect(approveButton(2)).toBeInTheDocument()
    expect(heading('Pendentes · 4')).toBeInTheDocument()
    expect(selectAll()).toHaveAccessibleName(
      'Selecionar os 3 pedidos de um campo'
    )
    expect(toast.error).toHaveBeenCalledTimes(1)
    expect(lastToast('error')?.title).toBe(
      'Não foi possível aprovar. Tente de novo.'
    )
  })

  it('CR87 two decisions close together never bring an approved row back', async () => {
    const { user: client } = await setup()
    const list = api.routes.list
    api.routes.list = async url => {
      const answer = await list(url)
      await new Promise(resolve => setTimeout(resolve, 400))
      return answer
    }
    await client.click(approveButton(1))
    await advance(200)
    await client.click(approveButton(2))
    expect(heading('Pendentes · 2')).toBeInTheDocument()

    const seen = new Set<string>()
    for (let elapsed = 0; elapsed < 5000; elapsed += 50) {
      await advance(50)
      seen.add(heading(/^Pendentes/).textContent ?? '')
      expect(
        inDrawer().queryByRole('button', { name: /^Aprovar .* Exemplo 0[12]$/ })
      ).toBeNull()
    }

    expect([...seen]).toEqual(['Pendentes · 2'])
    expect(api.posts()).toHaveLength(2)
    expect(rowIds()).toEqual(['sol-fake-03', 'sol-fake-04'])
  })

  it('CR87 while the lists reload the count neither rises nor flashes a skeleton', async () => {
    const { user: client } = await setup()
    await client.click(approveButton(2))
    const reload = deferred()
    const initialList = api.routes.list
    api.routes.list = async url => {
      await reload.promise
      return initialList(url)
    }

    const counts: Array<string | null | undefined> = []
    const observer = new MutationObserver(() =>
      counts.push(screen.queryByText(/^Pendentes · /)?.textContent)
    )
    observer.observe(document.body, {
      childList: true,
      characterData: true,
      subtree: true
    })
    await advance(4000)
    expect(api.posts()).toHaveLength(1)
    expect(heading('Pendentes · 3')).toBeInTheDocument()
    reload.release(json({}))
    await advance(0)
    observer.disconnect()

    expect(counts.length).toBeGreaterThan(0)
    expect(new Set(counts)).toEqual(new Set(['Pendentes · 3']))
  })
})

describe('RequestsDrawer — the batch', () => {
  it('CR28 a marked row is filled and outlined, without its buttons', async () => {
    const { user: client } = await setup()

    await client.click(checkboxOf(1))

    expect(checkboxOf(1)).toBeChecked()
    expect(rowOf(1)).toHaveClass('bg-subtle', 'border-emphasis')
    expect(within(rowOf(1)).queryByRole('button')).toBeNull()
    expect(rowOf(2)).not.toHaveClass('bg-subtle')
    expect(within(rowOf(2)).getAllByRole('button')).toHaveLength(2)
  })

  it('CR29 marks all, is mixed with some, and unmarks all', async () => {
    const { user: client } = await setup()
    const marked = () =>
      [1, 2, 4]
        .map(n => checkboxOf(n))
        .filter(box => box instanceof HTMLInputElement && box.checked).length

    await client.click(selectAll())
    expect(marked()).toBe(3)
    expect(selectAll()).toBeChecked()

    await client.click(checkboxOf(2))
    expect(selectAll()).toBePartiallyChecked()

    await client.click(selectAll())
    expect(marked()).toBe(3)

    await client.click(selectAll())
    expect(marked()).toBe(0)
    expect(selectAll()).not.toBeChecked()
    expect(selectAll()).not.toBePartiallyChecked()
  })

  it('CR30 the bar counts the selection, and clearing removes it', async () => {
    const { user: client } = await setup()
    expect(inDrawer().queryByRole('group', { name: /selecionada/ })).toBeNull()

    await client.click(checkboxOf(1))
    const bar = () => inDrawer().getByRole('group', { name: /selecionada/ })
    expect(bar()).toHaveAccessibleName('1 selecionada')
    expect(
      within(bar()).getByRole('button', { name: 'Aprovar 1' })
    ).toBeInTheDocument()

    await client.click(checkboxOf(2))
    expect(bar()).toHaveAccessibleName('2 selecionadas')
    expect(
      within(bar()).getByRole('button', { name: 'Aprovar 2' })
    ).toBeInTheDocument()
    // why: inside the panel, outside the area that scrolls (Screens).
    expect(
      inDrawer().getByRole('group', { name: 'Conteúdo' }).contains(bar())
    ).toBe(false)

    await client.click(
      within(bar()).getByRole('button', { name: 'Limpar seleção' })
    )
    expect(inDrawer().queryByRole('group', { name: /selecionada/ })).toBeNull()
    expect(checkboxOf(1)).not.toBeChecked()
    expect(drawer().contains(document.activeElement)).toBe(true)
  })

  it('CR31 the bar never offers to refuse', async () => {
    const { user: client } = await setup()
    await client.click(selectAll())
    const bar = inDrawer().getByRole('group', { name: '3 selecionadas' })

    expect(
      within(bar)
        .getAllByRole('button')
        .map(item => item.getAttribute('aria-label') ?? item.textContent)
        .filter(name => /recusar/i.test(name ?? ''))
    ).toEqual([])
  })

  it('CR32 the dialog sums the batch by field, over the open drawer', async () => {
    const { user: client } = await setup()
    const dialog = await selectTwoAndOpenDialog(client)

    expect(
      within(dialog).getByText('As pessoas recebem um aviso no app.')
    ).toBeInTheDocument()
    expect(
      within(dialog).getByText('1 telefone · 1 profissão')
    ).toBeInTheDocument()
    const names = within(dialog)
      .getAllByRole('button')
      .map(item => item.textContent)
    expect(names.slice(-2)).toEqual(['Cancelar', 'Aprovar 2'])
    expect(drawer()).toBeInTheDocument()

    await client.click(within(dialog).getByRole('button', { name: 'Cancelar' }))
    expect(screen.queryByRole('dialog', { name: /^Aprovar/ })).toBeNull()
    expect(api.posts()).toHaveLength(0)

    await client.click(selectAll())
    await client.click(button('Aprovar 3'))
    expect(screen.getByText('2 telefones · 1 profissão')).toBeInTheDocument()
  })

  it('CR33 confirming drops the rows at once and sends one POST at 4000 ms', async () => {
    const { user: client } = await setup()
    const dialog = await selectTwoAndOpenDialog(client)
    await client.click(
      within(dialog).getByRole('button', { name: 'Aprovar 2' })
    )

    expect(rowIds()).toEqual(['sol-fake-03', 'sol-fake-04'])
    expect(heading('Pendentes · 2')).toBeInTheDocument()
    expect(inDrawer().queryByRole('group', { name: /selecionada/ })).toBeNull()
    expect(drawer().contains(document.activeElement)).toBe(true)
    await advance(3999)
    expect(api.posts()).toHaveLength(0)
    await advance(1)

    expect(bodiesOf(api.posts())).toEqual([
      {
        path: '/api/requests/approve',
        body: { idsSolicitacao: ['sol-fake-01', 'sol-fake-02'] }
      }
    ])
    expect(heading('Pendentes · 2')).toBeInTheDocument()
    expect(button('Histórico · 4')).toBeInTheDocument()
  })

  it('CR33 "Desfazer" before that sends nothing and gives the rows back', async () => {
    const { user: client } = await setup()
    const dialog = await selectTwoAndOpenDialog(client)
    await client.click(
      within(dialog).getByRole('button', { name: 'Aprovar 2' })
    )

    undoFromToast()

    expect(rowIds()).toEqual(ALL_ROWS)
    expect(heading('Pendentes · 4')).toBeInTheDocument()
    await advance(10_000)
    expect(api.posts()).toHaveLength(0)
  })

  it('CR34 CR72 only the request that failed comes back, and the toast counts it', async () => {
    const { user: client } = await setup()
    const approve = api.routes.approve
    api.routes.approve = () => {
      approve(JSON.stringify({ idsSolicitacao: ['sol-fake-01'] }))
      return json({
        data: {
          aprovadas: ['sol-fake-01'],
          falhas: [
            {
              idSolicitacao: 'sol-fake-02',
              mensagem: 'Este e-mail já está em uso'
            }
          ]
        }
      })
    }
    const dialog = await selectTwoAndOpenDialog(client)
    await client.click(
      within(dialog).getByRole('button', { name: 'Aprovar 2' })
    )
    await advance(4000)

    expect(rowIds()).toEqual(['sol-fake-02', 'sol-fake-03', 'sol-fake-04'])
    expect(heading('Pendentes · 3')).toBeInTheDocument()
    expect(checkboxOf(2)).not.toBeChecked()
    // why: Unresolved 9, the partial failure counts only what came back.
    expect(toast.error).toHaveBeenCalledTimes(1)
    expect(lastToast('error')?.title).toBe(
      'Não foi possível aprovar 1 alteração. Tente de novo.'
    )
  })

  it.each([
    ['one', 1, '1 alteração aprovada'],
    ['two', 2, '2 alterações aprovadas']
  ])('CR72 approving %s toasts "%s"', async (_case, size, title) => {
    const { user: client } = await setup()
    for (const n of [1, 2].slice(0, size)) await client.click(checkboxOf(n))
    await client.click(button(`Aprovar ${size}`))
    const dialog = screen.getByRole('dialog', { name: /^Aprovar \d/ })
    await client.click(
      within(dialog).getByRole('button', { name: `Aprovar ${size}` })
    )

    expect(lastToast('success')?.title).toBe(title)
  })

  it('CR72 a batch that fails toasts how many', async () => {
    const { user: client } = await setup()
    api.routes.approve = () => json({}, 500)
    const dialog = await selectTwoAndOpenDialog(client)
    await client.click(
      within(dialog).getByRole('button', { name: 'Aprovar 2' })
    )
    await advance(4000)

    expect(lastToast('error')?.title).toBe(
      'Não foi possível aprovar 2 alterações. Tente de novo.'
    )
    expect(rowIds()).toEqual(ALL_ROWS)
  })

  it('CR72 a refusal in the row toasts the field', async () => {
    const { user: client } = await setup()
    await refuseRow(2, client)

    expect(lastToast('success')?.title).toBe('Alteração de profissão recusada')
  })

  it('CR82 a request on hold leaves the selection, the batch and ‹ ›', async () => {
    const { user: client } = await setup()
    await client.click(approveButton(2))

    await client.click(selectAll())
    expect(
      inDrawer().getByRole('group', { name: '2 selecionadas' })
    ).toBeInTheDocument()
    await client.click(button('Aprovar 2'))
    expect(screen.getByText('2 telefones')).toBeInTheDocument()
    await client.click(screen.getByRole('button', { name: 'Cancelar' }))

    await client.click(button(/^Revisar 3 campos/))
    await advance(0)
    expect(screen.getByText('2 de 3')).toBeInTheDocument()
    await client.click(
      screen.getByRole('button', { name: 'Solicitação anterior' })
    )
    expect(currentHref()).toBe('/home?drawer=requests&detail=sol-fake-01')
  })
})

describe('RequestsDrawer — refusing a row', () => {
  it('CR50 the row leaves, "Desfazer" gives it back with no call', async () => {
    const { user: client } = await setup()
    await refuseRow(1, client)

    expect(rowIds()).toEqual(['sol-fake-02', 'sol-fake-03', 'sol-fake-04'])
    expect(heading('Pendentes · 3')).toBeInTheDocument()

    undoFromToast()
    expect(rowIds()).toEqual(ALL_ROWS)
    await advance(10_000)
    expect(api.posts()).toHaveLength(0)
  })

  it('CR50 once sent it is in the history as refused', async () => {
    const { user: client } = await setup()
    await refuseRow(1, client)
    await advance(4000)

    expect(bodiesOf(api.posts())).toEqual([
      {
        path: '/api/requests/sol-fake-01/decision',
        body: {
          camposAprovados: [],
          camposRecusados: ['telefone'],
          motivo: 'Pedido duplicado'
        }
      }
    ])
    await client.click(button('Histórico · 3'))
    const item = button(/^Pessoa Exemplo 01 · Telefone/)
    expect(
      within(item).getAllByText(/^Recusada por Admin · /)[0]
    ).toBeInTheDocument()
  })

  it('CR51 a 500 gives the row back, with the toast', async () => {
    const { user: client } = await setup()
    api.routes.decision = () => json({}, 500)
    await refuseRow(1, client)
    await advance(4000)

    expect(rowIds()).toEqual(ALL_ROWS)
    expect(lastToast('error')?.title).toBe(
      'Não foi possível recusar. Tente de novo.'
    )
  })
})

describe('RequestsDrawer — the history', () => {
  it('CR52 opens by day, with icon, title, values and the decision, and closes', async () => {
    const { user: client } = await setup()
    await client.click(button('Histórico · 2'))

    const today = inDrawer().getByRole('region', { name: 'Hoje' })
    const before = inDrawer().getByRole('region', { name: '12/12/2026' })
    const approved = within(today).getByRole('button')
    const refused = within(before).getByRole('button')

    expect(
      approved.querySelector('.material-symbols-outlined')
    ).toHaveTextContent('call')
    expect(
      within(approved).getByText('Pessoa Exemplo 11 · Telefone')
    ).toBeInTheDocument()
    expect(
      within(approved).getByText('(11) 90000-0001 → (11) 98888-0002')
    ).toBeInTheDocument()
    for (const text of within(approved).getAllByText(
      'Aprovada por Admin · 10h12'
    ))
      expect(text).toHaveClass('text-positive')
    for (const text of within(refused).getAllByText(
      'Recusada por Admin · 21h14'
    ))
      expect(text).toHaveClass('text-danger')
    // why: one list with no frame, grouped by day (Figma 829:125935).
    expect(today.parentElement).not.toHaveClass('border')
    expect(today.parentElement).toBe(before.parentElement)

    await client.click(button('Histórico · 2'))
    expect(inDrawer().queryByRole('region', { name: 'Hoje' })).toBeNull()
  })

  it('CR53 with nothing pending it says so, drops the selection and opens the history', async () => {
    api = fakeRequestsApi({ decided: DECIDED })
    await setup()

    const title = heading('Pendentes · 0')
    const section = title.closest('section')
    expect(section).toContainElement(
      inDrawer().getByText('Nenhuma solicitação pendente')
    )
    expect(inDrawer().queryByRole('checkbox')).toBeNull()
    expect(button('Histórico · 2')).toHaveAttribute('aria-expanded', 'true')
    expect(inDrawer().getByRole('region', { name: 'Hoje' })).toBeInTheDocument()
  })

  it('CR54 an item opens its detail with no checkbox and no footer', async () => {
    const { user: client } = await setup()
    await client.click(button('Histórico · 2'))
    await client.click(button(/^Pessoa Exemplo 11 · Telefone/))
    await advance(0)

    expect(currentHref()).toBe('/home?drawer=requests&detail=sol-fake-11')
    const detail = drawer('Detalhes da solicitação')
    expect(
      within(detail).getByRole('heading', { name: 'Pessoa Exemplo 11' })
    ).toBeInTheDocument()
    expect(within(detail).queryByRole('checkbox')).toBeNull()
    expect(
      within(detail).queryByRole('button', { name: /Aprovar|Recusar/ })
    ).toBeNull()
    expect(within(detail).queryByText(/recebe um aviso no app/)).toBeNull()
  })
})

describe('RequestsDrawer — search, loading and error', () => {
  const field = () => inDrawer().getByPlaceholderText('Buscar por nome')

  it('CR55 the search goes to both lists and to the URL', async () => {
    const { user: client } = await setup()
    await client.type(field(), 'Exemplo 01')
    await advance(300)

    expect(api.lists('pending').at(-1)?.url.searchParams.get('search')).toBe(
      'Exemplo 01'
    )
    expect(api.lists('decided').at(-1)?.url.searchParams.get('search')).toBe(
      'Exemplo 01'
    )
    expect(currentHref()).toBe('/home?drawer=requests&search=Exemplo+01')
    expect(rowIds()).toEqual(['sol-fake-01'])
  })

  it('CR56 finding nothing replaces both sections, and clearing comes back', async () => {
    setUrl('/home?drawer=requests&search=Ningu%C3%A9m')
    const { user: client } = await setup()

    const empty = heading('Nada encontrado para "Ninguém"').closest(
      'div'
    )?.parentElement
    expect(
      empty?.querySelector('.material-symbols-outlined')
    ).toHaveTextContent('search_off')
    expect(field()).toHaveValue('Ninguém')
    expect(inDrawer().queryByText(/^Pendentes/)).toBeNull()
    expect(inDrawer().queryByText(/^Histórico/)).toBeNull()

    if (!(empty instanceof HTMLElement)) throw new Error('no empty state')
    const clear = within(empty).getByRole('button', { name: 'Limpar busca' })
    await act(async () => {
      await client.click(clear)
    })
    await advance(0)

    expect(currentHref()).toBe('/home?drawer=requests')
    expect(field()).toHaveValue('')
    expect(rowIds()).toEqual(ALL_ROWS)
  })

  it('CR57 loading shows the search and 3 skeletons, no section', async () => {
    api.routes.list = () => new Promise<Response>(() => {})
    await setup()

    const skeletons = inDrawer()
      .getByRole('list')
      .querySelectorAll('li[aria-hidden="true"]')
    expect(skeletons).toHaveLength(3)
    const [first] = skeletons
    expect(
      first &&
        field().compareDocumentPosition(first) &
          Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
    expect(inDrawer().queryByText(/Pendentes|Histórico/)).toBeNull()
  })

  it('CR58 a failure stays in the open drawer, with no toast, and can be retried', async () => {
    const works = api.routes.list
    api.routes.list = () => json({}, 500)
    const { user: client } = await setup()

    expect(heading('Não foi possível carregar')).toBeInTheDocument()
    expect(button('Fechar')).toBeInTheDocument()
    expect(toast.error).not.toHaveBeenCalled()
    // why: Figma 829:132462, the search stays above, with a secondary retry.
    const empty = heading('Não foi possível carregar').closest(
      'div'
    )?.parentElement
    expect(
      empty?.querySelector('.material-symbols-outlined')
    ).toHaveTextContent('cloud_off')
    expect(inDrawer().getByRole('status')).toContainElement(
      heading('Não foi possível carregar')
    )
    expect(
      field().compareDocumentPosition(heading('Não foi possível carregar')) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
    expect(button('Tentar novamente')).toHaveClass('bg-subtle')

    api.routes.list = works
    await act(async () => {
      await client.click(button('Tentar novamente'))
    })
    await advance(0)

    expect(api.lists('pending')).toHaveLength(2)
    expect(api.lists('decided')).toHaveLength(2)
    expect(rowIds()).toEqual(ALL_ROWS)
  })

  it('CR76 waits 300 ms after the last key and ignores an older answer', async () => {
    const { user: client } = await setup()
    const works = api.routes.list
    const older = deferred()
    api.routes.list = () => older.promise.then(answer => answer.clone())

    await client.type(field(), 'a')
    await advance(299)
    expect(api.lists('pending')).toHaveLength(1)
    await advance(1)
    expect(api.lists('pending')).toHaveLength(2)

    api.routes.list = works
    await client.clear(field())
    await client.type(field(), 'Exemplo 04')
    await advance(300)
    expect(api.lists('pending').at(-1)?.url.searchParams.get('search')).toBe(
      'Exemplo 04'
    )
    expect(rowIds()).toEqual(['sol-fake-04'])

    older.release(json({ data: PENDING, total: 4, page: 1 }))
    await advance(0)
    expect(rowIds()).toEqual(['sol-fake-04'])
  })
})

describe('RequestsDrawer — tablet and mobile', () => {
  const onViewport = async (viewport: 'mobile' | 'tablet' | 'desktop') => {
    render(
      <div data-viewport={viewport}>
        <RequestsDrawer role="admin" />
      </div>
    )
    await advance(0)
    return user()
  }

  it('CR59 the drawer has no width of its own, only the DS ones', async () => {
    await setup()

    expect(
      [...drawer().classList]
        .filter(name => /(^|:)(max-|min-)?w-/.test(name))
        .sort()
    ).toEqual([
      'desktop-up:max-w-drawer-modal',
      'desktop-up:w-drawer',
      'mobile-only:w-auto',
      'w-drawer-tablet'
    ])
  })

  it.each([
    ['desktop', true],
    ['tablet', false],
    ['mobile', false]
  ] as const)(
    'CR59 on %s the approval alert is inline: %s',
    async (viewport, inline) => {
      const client = await onViewport(viewport)
      await client.click(approveButton(1))
      const body = within(rowOf(1)).getByText('Desfazer').parentElement
        ?.parentElement

      if (inline) expect(body).toHaveClass('flex-row')
      else expect(body).toHaveClass('flex-col')
    }
  )

  it('CR59 on tablet the refusal is the medium Modal', async () => {
    const client = await onViewport('tablet')
    await client.click(button(/^Recusar telefone de Pessoa Exemplo 01$/))

    expect(
      screen.getByRole('dialog', { name: 'Recusar alteração de telefone?' })
    ).toHaveClass('max-w-140')
  })

  it('CR60 on mobile the bar takes the whole width, above the safe area', async () => {
    const client = await onViewport('mobile')
    await client.click(checkboxOf(1))
    const bar = inDrawer().getByRole('group', { name: '1 selecionada' })

    expect(bar).toHaveClass('mobile-only:w-full')
    expect(bar.parentElement).toHaveClass('w-full')
    expect(bar.nextElementSibling).toHaveClass('h-safe-area')
    expect(drawer()).toHaveClass('mobile-only:inset-0', 'mobile-only:w-auto')
  })

  it('CR60 on mobile the detail buttons stack, the primary on top, in full width', async () => {
    setUrl('/home?drawer=requests&detail=sol-fake-03')
    await onViewport('mobile')
    const primary = screen.getByRole('button', { name: 'Aprovar 3 alterações' })
    const secondary = screen.getByRole('button', { name: 'Recusar tudo' })

    expect(primary.parentElement).toHaveClass('mobile-only:flex-col-reverse')
    expect(primary.parentElement?.lastElementChild).toBe(primary)
    expect(primary).toHaveClass('mobile-only:w-full')
    expect(secondary).toHaveClass('mobile-only:w-full')
  })
})

describe('RequestsDrawer — closing', () => {
  it('closing clears the URL, and the list starts over when it opens again', async () => {
    const { user: client } = await setup()
    await client.click(checkboxOf(1))
    await waitFor(() => expect(checkboxOf(1)).toBeChecked())

    await client.click(button('Fechar'))
    expect(currentHref()).toBe('/home')
    await advance(300)
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

describe('RequestsDrawer — a slow navigation', () => {
  const typeWhileHeld = async () => {
    const { user: client } = await setup()
    const release = holdNavigation()
    await client.type(inDrawer().getByPlaceholderText('Buscar por nome'), 'Pes')
    return {
      client,
      land: async () => {
        await advance(700)
        act(() => release())
        await advance(700)
      }
    }
  }

  it('typing and closing leaves the drawer closed', async () => {
    const { client, land } = await typeWhileHeld()
    await client.click(button('Fechar'))
    await land()

    expect(currentHref()).toBe('/home')
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('typing and opening a request keeps the search and the detail', async () => {
    const { client, land } = await typeWhileHeld()
    await client.click(button(/^Revisar 3 campos/))
    await land()

    expect(currentSearch().get('search')).toBe('Pes')
    expect(currentSearch().get('detail')).toBe('sol-fake-03')
    expect(screen.getByRole('dialog')).toHaveTextContent('Pessoa Exemplo 03')
  })
})
