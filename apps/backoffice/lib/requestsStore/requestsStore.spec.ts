import { createElement } from 'react'
import { act, render, screen } from '@testing-library/react'
import { RequestsDrawer } from '~/app/(panel)/home/requests/RequestsDrawer'
import {
  approveRequest,
  approveRequests,
  onRequestsDecided,
  refuseRequest,
  resetRequestHolds,
  summaryWithout
} from './requestsStore'
import { UNDO_WINDOW_MS } from '~/lib/undoWindow'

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
import { setUrl } from '~/test/navigation'
import { FAKE_CHANGES, fakeRequest, fakeSummary } from '~/test/requests'
import {
  fakeRequestsApi,
  json,
  noContent,
  type FakeRequestsApi
} from '~/test/requestsApi'

const PENDING = [
  fakeRequest(1),
  fakeRequest(2, { alteracoes: [FAKE_CHANGES.email] })
]
const [FIRST] = PENDING

let api: FakeRequestsApi

beforeEach(() => {
  jest.useFakeTimers({ now: new Date('2026-12-15T15:00:00Z') })
  jest.clearAllMocks()
  setUrl('/home?drawer=requests')
  api = fakeRequestsApi({ pending: PENDING })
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

const advance = (ms: number) =>
  act(async () => {
    await jest.advanceTimersByTimeAsync(ms)
  })

async function openDrawer() {
  const view = render(createElement(RequestsDrawer, { role: 'admin' }))
  await advance(0)
  return view
}

const approveButton = (n: number) =>
  screen.getByRole('button', {
    name: new RegExp(`^Aprovar .* de Pessoa Exemplo 0${n}$`)
  })

const errorTitles = () =>
  jest.mocked(toast.error).mock.calls.map(([{ title }]) => title)

describe('requestsStore — the undo window', () => {
  it('CR27 unmounting the drawer keeps the send, and nothing is stored', async () => {
    const stored = jest.spyOn(Storage.prototype, 'setItem')
    const view = await openDrawer()
    act(() => approveButton(1).click())

    view.unmount()
    await advance(UNDO_WINDOW_MS - 1)
    expect(api.posts()).toHaveLength(0)
    await advance(1)

    expect(UNDO_WINDOW_MS).toBe(4000)
    expect(api.posts().map(({ url }) => url.pathname)).toEqual([
      '/api/requests/sol-fake-01/decision'
    ])
    expect(stored).not.toHaveBeenCalled()
    expect(localStorage).toHaveLength(0)
    expect(sessionStorage).toHaveLength(0)
  })

  it('CR88 two clicks on Aprovar send one POST', async () => {
    await openDrawer()
    const button = approveButton(1)
    act(() => {
      button.click()
      button.click()
    })
    await advance(UNDO_WINDOW_MS)

    expect(api.posts()).toHaveLength(1)
  })

  it('CR88 a request on hold is left out of a later batch', async () => {
    act(() => {
      if (FIRST) approveRequest(FIRST, 'inline')
      approveRequests(PENDING)
    })
    await advance(UNDO_WINDOW_MS)

    expect(
      api.posts().map(({ body, url }) => [url.pathname, JSON.parse(body ?? '')])
    ).toEqual([
      [
        '/api/requests/sol-fake-01/decision',
        { camposAprovados: ['telefone'], camposRecusados: [], motivo: null }
      ],
      ['/api/requests/approve', { idsSolicitacao: ['sol-fake-02'] }]
    ])
  })
})

describe('requestsStore — a decision the server refuses', () => {
  it('CR75 already decided: its message is toasted and the list is read again', async () => {
    await openDrawer()
    api.routes.decision = () => {
      api.db.pending = PENDING.slice(1)
      return json(
        {
          error: 'SolicitacaoJaDecididaException',
          message: 'Esta solicitação já foi decidida.'
        },
        409
      )
    }
    act(() => approveButton(1).click())
    await advance(UNDO_WINDOW_MS)

    expect(errorTitles()).toEqual(['Esta solicitação já foi decidida.'])
    expect(api.lists('pending')).toHaveLength(2)
    expect(screen.getByText('Pendentes · 1')).toBeInTheDocument()
    expect(screen.queryByText('Pessoa Exemplo 01')).toBeNull()
  })

  it('CR86 an e-mail in use: its message is toasted and the request comes back', async () => {
    await openDrawer()
    api.routes.decision = () =>
      json(
        { error: 'EmailEmUsoException', message: 'Este e-mail já está em uso' },
        409
      )
    act(() => approveButton(2).click())
    await advance(UNDO_WINDOW_MS)

    expect(errorTitles()).toEqual(['Este e-mail já está em uso'])
    expect(screen.getByText('Pendentes · 2')).toBeInTheDocument()
    expect(approveButton(2)).toBeInTheDocument()
  })

  it('CR64 a 403 shows only the permission toast, and the request comes back', async () => {
    await openDrawer()
    api.routes.decision = () => json({}, 403)
    act(() => approveButton(1).click())
    await advance(UNDO_WINDOW_MS)

    expect(errorTitles()).toEqual(['Sem permissão para realizar esta ação.'])
    expect(approveButton(1)).toBeInTheDocument()
  })

  it('a request that no longer exists is said so, and the list is read again', async () => {
    await openDrawer()
    api.routes.decision = () => noContent()
    act(() => approveButton(1).click())
    await advance(UNDO_WINDOW_MS)

    expect(errorTitles()).toEqual(['Solicitação não encontrada.'])
    expect(api.lists('pending')).toHaveLength(2)
  })
})

describe('requestsStore — what is on hold', () => {
  it('CR87 the request is released only when every reload has finished', async () => {
    let finish: () => void = () => {}
    const reload = jest.fn(
      () =>
        new Promise<void>(resolve => {
          finish = resolve
        })
    )
    const unsubscribe = onRequestsDecided(reload)
    if (FIRST) approveRequest(FIRST, 'inline')
    await advance(UNDO_WINDOW_MS)
    expect(reload).toHaveBeenCalledTimes(1)

    // why: still on hold, so a second approval of it is ignored.
    if (FIRST) approveRequest(FIRST, 'inline')
    await advance(UNDO_WINDOW_MS)
    expect(api.posts()).toHaveLength(1)

    finish()
    await advance(0)
    if (FIRST) approveRequest(FIRST, 'inline')
    await advance(UNDO_WINDOW_MS)
    expect(api.posts()).toHaveLength(2)
    unsubscribe()
  })

  it('CR23 the held requests leave every number of the card', () => {
    const group = fakeRequest(2, {
      idSolicitacao: 'sol-02',
      tipo: 'gc',
      alteracoes: [FAKE_CHANGES.diaHorario]
    })
    const several = fakeRequest(3, {
      idSolicitacao: 'sol-03',
      alteracoes: [FAKE_CHANGES.telefone, FAKE_CHANGES.email]
    })

    expect(
      summaryWithout(fakeSummary(), [
        {
          key: 1,
          requests: [group, several],
          status: 'waiting',
          rowAlert: null
        }
      ])
    ).toEqual({
      ...fakeSummary(),
      total: 8,
      dePerfil: 7,
      deGc: 1,
      aprovaveisEmLote: 8,
      primeiras: fakeSummary().primeiras.slice(0, 1)
    })
  })
})

describe('requestsStore — more decisions than toasts', () => {
  it('four decisions in a row: two toasts at a time, each sent 4 s after its own', async () => {
    const four = [1, 2, 3, 4].map(n => fakeRequest(n))
    api = fakeRequestsApi({ pending: four })
    const sent = () => api.posts().map(({ url }) => url.pathname)
    const pathOf = (n: number) => `/api/requests/sol-fake-0${n}/decision`

    act(() =>
      four.forEach(request => refuseRequest(request, 'Motivo fictício'))
    )
    expect(toast.success).toHaveBeenCalledTimes(2)
    await advance(UNDO_WINDOW_MS - 1)
    expect(sent()).toEqual([])

    await advance(1)
    expect(sent()).toEqual([pathOf(1), pathOf(2)])
    expect(toast.success).toHaveBeenCalledTimes(4)
    await advance(UNDO_WINDOW_MS - 1)
    expect(sent()).toHaveLength(2)

    await advance(1)
    expect(sent()).toEqual([1, 2, 3, 4].map(pathOf))
  })
})
