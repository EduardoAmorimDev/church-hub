import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { toast } from '@church/ui/molecules/Toast'
import { HomePage } from './HomePage'
import type { LateGroup, LateGroupsKpis } from '~/types/home'
import type { Profile } from '~/types/profile'
import type { RequestsSummary } from '~/types/requests'

jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  ...jest.requireActual('~/test/navigation').fakeNavigation
}))

// why: full replacement — navigate wraps window.location; not available in jsdom test environment.
jest.mock('~/lib/navigate', () => ({ navigate: jest.fn() }))

const mockSentListeners: Array<() => void> = []

jest.mock('~/lib/nudgeStore', () => ({
  ...jest.requireActual('~/lib/nudgeStore'),
  openNudge: jest.fn(),
  onNudgesSent: jest.fn((listener: () => void) => {
    mockSentListeners.push(listener)
    return () => {
      mockSentListeners.splice(mockSentListeners.indexOf(listener), 1)
      return true
    }
  })
}))

import { openNudge, resetNudges, submitNudge } from '~/lib/nudgeStore'
import { profileSaved } from '~/lib/profileEvents'
import { resetRequestHolds } from '~/lib/requestsStore'
import { toNudgeTarget } from '~/lib/lateGroups'
import { NUDGED, fakeLateGroup } from '~/test/home'
import { currentHref, setUrl } from '~/test/navigation'
import { fakeRequest, fakeSummary } from '~/test/requests'
import {
  deferred,
  fakeRequestsApi,
  json as jsonResponse,
  type FakeRequestsApi
} from '~/test/requestsApi'

// why: 21:00 on Wednesday, 7 October 2026, in São Paulo.
const NIGHT = new Date('2026-10-08T00:00:00Z')
const PROFILE_URL = '/api/profile'
const LATE_URL = '/api/home/late-groups'
const SUMMARY_URL = '/api/requests/summary'

const ADMIN: Profile = { name: 'Denis Fictício Teste', roles: ['admin'] }

/** invariant: synthetic, obviously fake GCs and leaders only. */
const GROUPS: LateGroup[] = [
  fakeLateGroup('alvorada', ['Beltrana Fictícia'], {
    groupName: 'GC Alvorada Fictícia',
    lateDays: 15
  }),
  fakeLateGroup('monte', ['Ciclano Exemplo'], {
    groupName: 'GC Monte Fictício',
    lateDays: 14,
    reportCount: 3
  }),
  fakeLateGroup('vida', ['Fulano de Teste'], {
    groupName: 'GC Vida Fictícia',
    lateDays: 2
  }),
  fakeLateGroup('semear', ['Pessoa Fictícia'], {
    groupName: 'GC Semear Fictício',
    lateDays: 2
  }),
  fakeLateGroup('farol', ['Denis Fictício Teste'], {
    groupName: 'GC Farol',
    lateDays: 1
  })
]

/** invariant: the set as the backend orders it, the last `count` GCs nudged today. */
const withNudged = (count: number): LateGroup[] =>
  GROUPS.map((group, index) =>
    index >= GROUPS.length - count ? { ...group, nudgedToday: NUDGED } : group
  )

const KPIS: LateGroupsKpis = {
  gcsEntregues: 12,
  gcsQueJaSeReuniram: 15,
  totalGcs: 15
}

type Answer = () => Promise<Response>

const json =
  (body: unknown, status = 200): Answer =>
  async () =>
    new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' }
    })
const noContent: Answer = async () => new Response(null, { status: 204 })
const pending: Answer = () => new Promise<Response>(() => undefined)
const lateBody = (
  groups: LateGroup[],
  kpis: LateGroupsKpis = KPIS,
  scopeSize = 16
) => json({ data: { kpis, scopeSize, groups } })

function mockApi({
  profile = json(ADMIN),
  late = [lateBody(GROUPS)],
  requests = fakeRequestsApi()
}: {
  profile?: Answer
  late?: Answer[]
  /** why: nothing pending by default, so there is no requests card. */
  requests?: FakeRequestsApi
} = {}) {
  const queue = [...late]
  return jest.spyOn(global, 'fetch').mockImplementation(async (input, init) => {
    const url = String(input)
    if (url === PROFILE_URL) return profile()
    if (url === LATE_URL) {
      const next = queue.length > 1 ? queue.shift() : queue[0]
      if (next) return next()
    }
    const answer = requests.answer(input, init)
    if (answer) return answer
    throw new Error(`unexpected call ${url}`)
  })
}

const callsTo = (url: string) =>
  jest
    .mocked(global.fetch)
    .mock.calls.filter(([input]) => String(input) === url).length

function toastSpies() {
  return [
    jest.spyOn(toast, 'error'),
    jest.spyOn(toast, 'success'),
    jest.spyOn(toast, 'warning'),
    jest.spyOn(toast, 'info')
  ]
}

function setup() {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })
  const view = render(<HomePage />)
  return { user, ...view }
}

const heroCell = () => {
  const cell = document.querySelector('[data-card="late"]')
  if (!(cell instanceof HTMLElement)) throw new Error('no late card')
  return cell
}

const cardRoot = (cell: HTMLElement) => {
  const card = cell.firstElementChild
  if (!(card instanceof HTMLElement)) throw new Error('no card')
  return card
}

beforeEach(() => {
  jest.useFakeTimers({ now: NIGHT })
  mockSentListeners.length = 0
  jest.mocked(openNudge).mockClear()
  setUrl('/home')
})

afterEach(() => {
  act(() => resetRequestHolds())
  jest.clearAllTimers()
  jest.useRealTimers()
  jest.restoreAllMocks()
})

describe('HomePage — S1: the banner', () => {
  it('C5 renders the banner instead of the PageHeader and "Em construção" for admin', async () => {
    mockApi()
    const { container } = setup()

    await screen.findByText('5')
    expect(screen.getByText('quarta-feira, 7 de outubro')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 1, name: 'Boa noite, Denis' })
    ).toBeInTheDocument()
    expect(container.querySelector('header')).toBeNull()
    expect(screen.queryByText('Em construção')).toBeNull()
  })

  it('C9 shows the date and the greeting before /api/profile answers', () => {
    mockApi({ profile: pending })
    setup()

    expect(screen.getByText('quarta-feira, 7 de outubro')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 1, name: 'Boa noite' })
    ).toBeInTheDocument()
  })

  it('C10 adds the first name once /api/profile answers', async () => {
    mockApi()
    setup()

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Boa noite, Denis' })
    ).toBeInTheDocument()
  })

  it.each([
    ['204', noContent],
    ['500', json({ message: 'Algo deu errado.' }, 500)]
  ])(
    'C11 on %s the greeting stays alone and the banner shows no error',
    async (_status, profile) => {
      mockApi({ profile })
      const spies = toastSpies()
      setup()

      await waitFor(() =>
        expect(screen.getByText('Em construção')).toBeInTheDocument()
      )
      const greeting = screen.getByRole('heading', { level: 1 })
      expect(greeting).toHaveTextContent(/^Boa noite$/)
      const banner = greeting.closest('section')
      if (!banner) throw new Error('no banner')
      expect(within(banner).queryByRole('alert')).toBeNull()
      expect(banner).not.toHaveTextContent(/erro|falha|não foi possível/i)
      for (const spy of spies) expect(spy).not.toHaveBeenCalled()
    }
  )
})

describe('HomePage — S4: the late GCs card', () => {
  it('C37 loads the set once on mount and not again after 10 minutes', async () => {
    mockApi()
    setup()

    await screen.findByText('5')
    expect(callsTo(LATE_URL)).toBe(1)

    await act(async () => {
      jest.advanceTimersByTime(10 * 60_000)
    })

    expect(callsTo(LATE_URL)).toBe(1)
  })

  it('C38 a nudge sent reloads the set once more', async () => {
    mockApi()
    setup()
    await screen.findByText('5')

    act(() => mockSentListeners.forEach(listener => listener()))

    await waitFor(() => expect(callsTo(LATE_URL)).toBe(2))
    expect(await screen.findByText('5')).toBeInTheDocument()
  })

  it('C39 before the answer shows 1 hero and 2 support skeletons and no "0"', async () => {
    mockApi({ late: [pending] })
    const { container } = setup()

    await waitFor(() => expect(callsTo(LATE_URL)).toBe(1))
    expect(container.querySelectorAll('.h-task-card-hero')).toHaveLength(1)
    expect(container.querySelectorAll('.h-task-card-support')).toHaveLength(2)
    expect(screen.queryByText('0')).toBeNull()
  })

  it('C40 with 5 late GCs the danger hero shows count, context, 3 chips, link and CTA', async () => {
    mockApi()
    setup()

    await screen.findByText('5')
    const hero = heroCell()
    expect(cardRoot(hero)).toHaveAttribute('data-tone', 'danger')
    expect(within(hero).getByText('5')).toBeInTheDocument()
    expect(
      within(hero).getByRole('heading', { name: 'GCs com relatório atrasado' })
    ).toBeInTheDocument()
    expect(
      within(hero).getByText('Esta semana: 12 de 15 entregaram')
    ).toBeInTheDocument()
    expect(
      within(hero)
        .getAllByText(/ · /)
        .map(chip => chip.textContent)
    ).toEqual([
      'GC Alvorada Fictícia · há 2 semanas',
      'GC Monte Fictício · 3 relatórios',
      'GC Vida Fictícia · desde ter'
    ])
    expect(within(hero).getByText('+2')).toBeInTheDocument()
    expect(
      within(hero).getByRole('button', { name: 'Ver os 5' })
    ).toBeInTheDocument()
    expect(
      within(hero).getByRole('button', { name: 'Cobrar todos' })
    ).toBeInTheDocument()
  })

  it('C42 a 15-day chip is text-danger, a 14-day one is not, order unchanged', async () => {
    mockApi()
    setup()

    await screen.findByText('5')
    const chips = within(heroCell()).getAllByText(/ · /)
    expect(chips[0]).toHaveTextContent('GC Alvorada Fictícia')
    expect(chips[0]).toHaveClass('text-danger')
    expect(chips[1]).toHaveTextContent('GC Monte Fictício')
    expect(chips[1]).not.toHaveClass('text-danger')
  })

  it('C43 the number and "Ver os 5" open the drawer with exactly the 5 rows', async () => {
    mockApi()
    const { user } = setup()
    await screen.findByText('5')

    await user.click(within(heroCell()).getByText('5'))
    let dialog = screen.getByRole('dialog', {
      name: 'GCs com relatório atrasado'
    })
    expect(within(dialog).getAllByRole('listitem')).toHaveLength(5)

    await user.click(within(dialog).getByRole('button', { name: 'Fechar' }))
    await act(async () => {
      jest.advanceTimersByTime(250)
    })
    expect(screen.queryByRole('dialog')).toBeNull()

    await user.click(
      within(heroCell()).getByRole('button', { name: 'Ver os 5' })
    )
    dialog = screen.getByRole('dialog', { name: 'GCs com relatório atrasado' })
    expect(within(dialog).getAllByRole('listitem')).toHaveLength(5)
  })

  it('C44 "Cobrar todos" opens the batch nudge with the 5 targets', async () => {
    mockApi()
    const { user } = setup()
    await screen.findByText('5')

    await user.click(
      within(heroCell()).getByRole('button', { name: 'Cobrar todos' })
    )

    expect(openNudge).toHaveBeenCalledWith({
      mode: 'batch',
      targets: GROUPS.map(toNudgeTarget)
    })
  })

  it('"Cobrar todos" is off while every GC left is being nudged', async () => {
    mockApi()
    setup()
    await screen.findByText('5')
    const cta = () =>
      within(heroCell()).getByRole('button', { name: 'Cobrar todos' })
    expect(cta()).toBeEnabled()

    act(() =>
      submitNudge({
        mode: 'batch',
        targets: GROUPS.map(toNudgeTarget),
        recipientIds: null,
        message: 'Mensagem fictícia'
      })
    )
    expect(cta()).toBeDisabled()

    act(() => resetNudges())
    expect(cta()).toBeEnabled()
  })

  it('C45 with no late GC the hero is "Tudo em dia", positive, without CTA', async () => {
    mockApi({
      late: [
        lateBody([], { gcsEntregues: 15, gcsQueJaSeReuniram: 15, totalGcs: 15 })
      ]
    })
    setup()

    const title = await screen.findByRole('heading', { name: 'Tudo em dia' })
    const card = title.closest('[data-state]')
    if (!(card instanceof HTMLElement)) throw new Error('no card')
    expect(card).toHaveAttribute('data-tone', 'positive')
    expect(
      within(card).getByText('15 de 15 relatórios entregues nesta semana')
    ).toBeInTheDocument()
    expect(within(card).queryByRole('button')).toBeNull()
  })

  it('N33 with GCs that met and none delivered it does not say no GC met', async () => {
    mockApi({
      late: [
        lateBody([], { gcsEntregues: 0, gcsQueJaSeReuniram: 2, totalGcs: 15 })
      ]
    })
    setup()

    expect(
      await screen.findByText('0 de 15 relatórios entregues nesta semana')
    ).toBeInTheDocument()
    expect(screen.queryByText(/Nenhum GC se reuniu/)).toBeNull()
  })

  it('N33 with no GC past its meeting day the context says no GC met yet', async () => {
    mockApi({
      late: [
        lateBody([], {
          gcsEntregues: 0,
          gcsQueJaSeReuniram: 0,
          totalGcs: 15
        })
      ]
    })
    setup()

    expect(
      await screen.findByText('Nenhum GC se reuniu ainda nesta semana')
    ).toBeInTheDocument()
  })

  it.each([
    ['a 500', json({ message: 'Algo deu errado.' }, 500)],
    [
      'a network failure',
      async (): Promise<Response> => {
        throw new TypeError('fetch failed')
      }
    ],
    ['an invalid body', json({ data: { kpis: KPIS, scopeSize: 16 } })]
  ])(
    'C46 %s leaves the card in its error state with no toast',
    async (_case, late) => {
      mockApi({ late: [late] })
      const spies = toastSpies()
      setup()

      expect(
        await screen.findByText('Não foi possível carregar')
      ).toBeInTheDocument()
      expect(
        within(heroCell()).getByRole('heading', {
          name: 'GCs com relatório atrasado'
        })
      ).toBeInTheDocument()
      for (const spy of spies) expect(spy).not.toHaveBeenCalled()
    }
  )

  it('C47 "Tentar novamente" makes exactly one more set call and no profile call', async () => {
    mockApi({ late: [json({}, 500), lateBody(GROUPS)] })
    const { user } = setup()
    await screen.findByText('Não foi possível carregar')
    expect(callsTo(LATE_URL)).toBe(1)
    expect(callsTo(PROFILE_URL)).toBe(1)

    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Tentar novamente' }))
    })

    await screen.findByText('5')
    expect(callsTo(LATE_URL)).toBe(2)
    expect(callsTo(PROFILE_URL)).toBe(1)
  })

  it.each([
    ['secretaria', { name: 'Fulano de Teste', roles: ['secretaria'] }],
    ['lider', { name: 'Fulano de Teste', roles: ['lider'] }],
    ['null', { name: 'Fulano de Teste', roles: [] }]
  ] as const)(
    'N26 C48 role %s never calls the set and shows "Em construção"',
    async (_role, profile) => {
      mockApi({ profile: json(profile) })
      setup()

      expect(await screen.findByText('Em construção')).toBeInTheDocument()
      await act(async () => {
        jest.advanceTimersByTime(1000)
      })
      expect(callsTo(LATE_URL)).toBe(0)
      expect(screen.queryByText('Tudo em dia')).toBeNull()
    }
  )

  it('C49 a 403 hides the card, toasts nothing and shows "Em construção"', async () => {
    mockApi({
      late: [json({ message: 'Acesso restrito para este perfil' }, 403)]
    })
    const spies = toastSpies()
    setup()

    expect(await screen.findByText('Em construção')).toBeInTheDocument()
    expect(document.querySelector('[data-card="late"]')).toBeNull()
    expect(screen.queryByText('GCs com relatório atrasado')).toBeNull()
    for (const spy of spies) expect(spy).not.toHaveBeenCalled()
  })
})

describe('HomePage — S5: the drawer', () => {
  it('C51 closing the drawer gives focus back to the control that opened it', async () => {
    mockApi()
    const { user } = setup()
    await screen.findByText('5')
    const opener = within(heroCell()).getByRole('button', { name: 'Ver os 5' })

    await user.click(opener)
    await act(async () => {
      jest.advanceTimersByTime(10)
    })
    const dialog = screen.getByRole('dialog', {
      name: 'GCs com relatório atrasado'
    })
    expect(dialog.contains(document.activeElement)).toBe(true)

    await user.click(within(dialog).getByRole('button', { name: 'Fechar' }))

    expect(opener).toHaveFocus()
  })
})

describe('HomePage — nudged today', () => {
  it.each([
    [1, 'Esta semana: 12 de 15 entregaram · 1 cobrado hoje'],
    [2, 'Esta semana: 12 de 15 entregaram · 2 cobrados hoje']
  ])(
    'N16 with %i nudged the hero keeps the total and says so',
    async (n, text) => {
      mockApi({ late: [lateBody(withNudged(n))] })
      setup()

      await screen.findByText('5')
      const hero = within(heroCell())
      expect(cardRoot(heroCell())).toHaveAttribute('data-size', 'hero')
      expect(hero.getByText(text)).toBeInTheDocument()
      expect(
        hero.getAllByText(/^GC .* · /).map(chip => chip.textContent)
      ).toEqual([
        'GC Alvorada Fictícia · há 2 semanas',
        'GC Monte Fictício · 3 relatórios',
        'GC Vida Fictícia · desde ter'
      ])
    }
  )

  it('N17 "Cobrar todos" takes only the GCs not nudged today', async () => {
    mockApi({ late: [lateBody(withNudged(2))] })
    const { user } = setup()
    await screen.findByText('5')

    await user.click(
      within(heroCell()).getByRole('button', { name: 'Cobrar todos' })
    )

    expect(openNudge).toHaveBeenCalledWith({
      mode: 'batch',
      targets: GROUPS.slice(0, 3).map(toNudgeTarget)
    })
  })

  const summaryApi = () => {
    const api = fakeRequestsApi()
    api.routes.summary = () => jsonResponse({ data: fakeSummary() })
    return api
  }

  it('N18 with every GC nudged it is a neutral support card, and Solicitações the hero', async () => {
    // why: the avatars show first and last initials, so the names must differ.
    const groups = withNudged(5).map((group, index) => ({
      ...group,
      groupName: `GC Exemplo ${index + 1}`
    }))
    mockApi({ late: [lateBody(groups)], requests: summaryApi() })
    const { user } = setup()
    await screen.findByText('Todos cobrados hoje')

    const root = cardRoot(heroCell())
    const card = within(root)
    expect(root).toHaveAttribute('data-size', 'support')
    expect(root).toHaveAttribute('data-tone', 'neutral')
    expect(root.querySelector('.material-symbols-outlined')).toHaveTextContent(
      'notifications_active'
    )
    expect(card.getByText('5')).toBeInTheDocument()
    expect(
      card.getByRole('heading', { name: 'GCs com relatório atrasado' })
    ).toBeInTheDocument()
    expect(
      card.getAllByText(/^G\w$/).map(avatar => avatar.textContent)
    ).toEqual(['G1', 'G2', 'G3'])
    expect(card.getByText('+2')).toBeInTheDocument()
    expect(card.queryByRole('button', { name: 'Cobrar todos' })).toBeNull()

    const cells = [...document.querySelectorAll<HTMLElement>('[data-card]')]
    expect(cells.map(cell => cell.dataset.card)).toEqual(['requests', 'late'])
    expect(cells[0] && cardRoot(cells[0])).toHaveAttribute('data-size', 'hero')

    await user.click(card.getByRole('button', { name: 'Ver os 5' }))
    expect(
      screen.getByRole('dialog', { name: 'GCs com relatório atrasado' })
    ).toBeInTheDocument()
  })

  it('N18b with every GC nudged and nothing pending the hero is "Tudo em dia"', async () => {
    mockApi({ late: [lateBody(withNudged(5))] })
    setup()
    await screen.findByText('Todos cobrados hoje')

    const hero = screen
      .getByRole('heading', { name: 'Tudo em dia' })
      .closest('[data-state]')
    expect(hero).toHaveAttribute('data-size', 'hero')
    expect(cardRoot(heroCell())).toHaveAttribute('data-size', 'support')
  })

  it('N21 a nudge sent from the drawer reloads the rows with no skeleton', async () => {
    let answer: (response: Response) => void = () => undefined
    const reload: Answer = () =>
      new Promise(resolve => {
        answer = resolve
      })
    mockApi({ late: [lateBody(GROUPS), reload] })
    const { container, user } = setup()
    await screen.findByText('5')
    await user.click(
      within(heroCell()).getByRole('button', { name: 'Ver os 5' })
    )
    const drawer = screen.getByRole('dialog', {
      name: 'GCs com relatório atrasado'
    })

    act(() => mockSentListeners.forEach(listener => listener()))
    await waitFor(() => expect(callsTo(LATE_URL)).toBe(2))
    expect(container.querySelector('[aria-busy]')).toBeNull()
    expect(drawer).toBeInTheDocument()

    const next = await lateBody(withNudged(1))()
    await act(async () => answer(next))

    expect(drawer).toBeInTheDocument()
    expect(
      within(drawer).getByText('Cobrado hoje por Mentor Fictício')
    ).toBeInTheDocument()
  })
})

describe('HomePage — a reload that fails', () => {
  it('N21 keeps the drawer and its rows, and warns the list is stale', async () => {
    const warning = jest.spyOn(toast, 'warning')
    mockApi({ late: [lateBody(GROUPS), json({}, 500)] })
    const { user } = setup()
    await screen.findByText('5')
    await user.click(
      within(heroCell()).getByRole('button', { name: 'Ver os 5' })
    )
    const drawer = screen.getByRole('dialog', {
      name: 'GCs com relatório atrasado'
    })

    act(() => mockSentListeners.forEach(listener => listener()))
    await waitFor(() => expect(warning).toHaveBeenCalledTimes(1))

    expect(warning).toHaveBeenCalledWith({
      title:
        'Não foi possível atualizar a lista de atrasados. Recarregue a página.'
    })
    expect(drawer).toBeInTheDocument()
    expect(within(drawer).getAllByRole('listitem')).toHaveLength(5)
    expect(screen.queryByText('Não foi possível carregar')).toBeNull()
  })

  it('N21 warns nothing once the person has left the Início', async () => {
    const warning = jest.spyOn(toast, 'warning')
    let fail: (reason: Error) => void = () => undefined
    const reload: Answer = () =>
      new Promise((_resolve, reject) => {
        fail = reject
      })
    mockApi({ late: [lateBody(GROUPS), reload] })
    const { unmount } = setup()
    await screen.findByText('5')
    act(() => mockSentListeners.forEach(listener => listener()))
    await waitFor(() => expect(callsTo(LATE_URL)).toBe(2))

    unmount()
    await act(async () => fail(new TypeError('fetch failed')))

    expect(warning).not.toHaveBeenCalled()
  })
})

describe('HomePage — the mentor', () => {
  const MENTOR = json({ name: 'Fulano de Teste', roles: ['mentor'] })

  it('N23 sees the late card of the carteira as the hero, its drawer and the batch', async () => {
    const mine = GROUPS.slice(0, 3)
    mockApi({
      profile: MENTOR,
      late: [
        lateBody(
          mine,
          { gcsEntregues: 9, gcsQueJaSeReuniram: 12, totalGcs: 12 },
          12
        )
      ]
    })
    const { user } = setup()
    await screen.findByText('3')

    const hero = within(heroCell())
    expect(cardRoot(heroCell())).toHaveAttribute('data-size', 'hero')
    expect(cardRoot(heroCell())).toHaveAttribute('data-tone', 'danger')
    expect(
      hero.getByText('Esta semana: 9 de 12 entregaram')
    ).toBeInTheDocument()

    await user.click(hero.getByRole('button', { name: 'Cobrar todos' }))
    expect(openNudge).toHaveBeenCalledWith({
      mode: 'batch',
      targets: mine.map(toNudgeTarget)
    })

    await user.click(hero.getByRole('button', { name: 'Ver os 3' }))
    expect(
      within(screen.getByRole('dialog')).getAllByRole('listitem')
    ).toHaveLength(3)
  })

  it('N25 with an empty carteira the hero says so, neutral, with no number or action', async () => {
    mockApi({
      profile: MENTOR,
      late: [
        lateBody([], { gcsEntregues: 0, gcsQueJaSeReuniram: 0, totalGcs: 0 }, 0)
      ]
    })
    setup()

    const title = await screen.findByRole('heading', {
      name: 'Sua carteira ainda não tem GCs'
    })
    const card = title.closest('[data-state]')
    if (!(card instanceof HTMLElement)) throw new Error('no card')
    expect(card).toHaveAttribute('data-tone', 'neutral')
    expect(card).toHaveAttribute('data-size', 'hero')
    expect(within(card).queryByRole('button')).toBeNull()
    expect(card).not.toHaveTextContent(/\d/)
    expect(screen.queryByText('Tudo em dia')).toBeNull()
  })

  it('with GCs and none late sees "Tudo em dia"', async () => {
    mockApi({
      profile: MENTOR,
      late: [
        lateBody([], { gcsEntregues: 3, gcsQueJaSeReuniram: 3, totalGcs: 3 }, 3)
      ]
    })
    setup()

    expect(
      await screen.findByRole('heading', { name: 'Tudo em dia' })
    ).toBeInTheDocument()
  })
})

describe('HomePage — accumulated roles', () => {
  const both = json({
    name: 'Fulano de Teste',
    roles: ['secretaria', 'mentor']
  })

  it('N34 secretaria who is also mentor sees the late GCs and both kinds of request', async () => {
    const requests = fakeRequestsApi()
    requests.routes.summary = () => jsonResponse({ data: fakeSummary() })
    mockApi({ profile: both, requests })
    setup()

    expect(
      await screen.findByRole('heading', { name: 'GCs com relatório atrasado' })
    ).toBeInTheDocument()
    expect(
      await screen.findByRole('heading', { name: 'Solicitações para aprovar' })
    ).toBeInTheDocument()
    expect(screen.getByText(/8 de perfil · 2 de GC/)).toBeInTheDocument()
  })

  it('N34 with an empty carteira still reads that it has no GC', async () => {
    mockApi({
      profile: both,
      late: [
        lateBody([], { gcsEntregues: 0, gcsQueJaSeReuniram: 0, totalGcs: 0 }, 0)
      ]
    })
    setup()

    expect(
      await screen.findByText('Sua carteira ainda não tem GCs')
    ).toBeInTheDocument()
  })

  it('N34 admin who is also mentor keeps the admin view', async () => {
    mockApi({
      profile: json({ name: 'Fulano de Teste', roles: ['admin', 'mentor'] }),
      late: [
        lateBody([], { gcsEntregues: 0, gcsQueJaSeReuniram: 0, totalGcs: 0 }, 0)
      ]
    })
    setup()

    expect(await screen.findByText('Tudo em dia')).toBeInTheDocument()
  })
})

describe('HomePage — the requests card', () => {
  const SECRETARIA: Profile = { name: 'Fulano de Teste', roles: ['secretaria'] }
  const MENTOR: Profile = { name: 'Fulano de Teste', roles: ['mentor'] }
  const NO_LATE = lateBody([], {
    gcsEntregues: 15,
    gcsQueJaSeReuniram: 15,
    totalGcs: 15
  })

  const withSummary = (extra: Partial<RequestsSummary> = {}) => {
    const api = fakeRequestsApi()
    api.routes.summary = () => jsonResponse({ data: fakeSummary(extra) })
    return api
  }
  const withPending = () =>
    fakeRequestsApi({ pending: [1, 2, 3, 4].map(n => fakeRequest(n)) })

  const requestsCell = () => {
    const cell = document.querySelector('[data-card="requests"]')
    if (!(cell instanceof HTMLElement)) throw new Error('no requests card')
    return cell
  }
  const noRequestsCell = () =>
    expect(document.querySelector('[data-card="requests"]')).toBeNull()

  const advance = (ms: number) =>
    act(async () => {
      await jest.advanceTimersByTimeAsync(ms)
    })
  async function load(options: Parameters<typeof mockApi>[0]) {
    mockApi(options)
    const view = setup()
    await advance(0)
    return view
  }

  it('CR1 admin sees the total, the context, the link and the action, next to the late card', async () => {
    await load({ requests: withSummary() })
    const card = within(requestsCell())

    expect(
      card.getByRole('heading', { name: 'Solicitações para aprovar' })
    ).toBeInTheDocument()
    expect(card.getByText('10')).toBeInTheDocument()
    expect(
      card.getByText(
        '8 de perfil · 2 de GC · a mais antiga há 9 dias · 9 podem ser aprovadas em lote'
      )
    ).toBeInTheDocument()
    expect(card.getByRole('button', { name: 'Ver as 10' })).toBeInTheDocument()
    expect(card.getByRole('button', { name: 'Revisar' })).toBeInTheDocument()
    expect(
      within(heroCell()).getByRole('heading', {
        name: 'GCs com relatório atrasado'
      })
    ).toBeInTheDocument()
  })

  it.each([
    ['secretaria', SECRETARIA, 'Alterações de perfil para aprovar'],
    ['mentor', MENTOR, 'Edições de GC para aprovar']
  ])(
    'CR2 %s has its own title and the short context',
    async (_r, who, title) => {
      await load({ profile: json(who), requests: withSummary() })
      const card = within(requestsCell())

      expect(card.getByRole('heading', { name: title })).toBeInTheDocument()
      expect(
        card.getByText(
          'A mais antiga há 9 dias · 9 podem ser aprovadas em lote'
        )
      ).toBeInTheDocument()
    }
  )

  it.each([
    [7, false],
    [8, true]
  ])(
    'CR3 with the oldest at %i days the context reads in attention: %s',
    async (days, attention) => {
      await load({
        profile: json(MENTOR),
        requests: withSummary({ maisAntigaHaDias: days })
      })
      const context = within(requestsCell()).getByText(
        new RegExp(`^A mais antiga há ${days} dias`)
      )

      if (attention) expect(context).toHaveClass('text-attention')
      else expect(context).not.toHaveClass('text-attention')
    }
  )

  it('CR4 as support it shows 3 avatars and "+7"', async () => {
    await load({ requests: withSummary() })
    const card = within(requestsCell())

    expect(requestsCell().querySelector('.h-task-card-hero')).toBeNull()
    expect(card.getAllByText(/^[PG]\w$/)).toHaveLength(3)
    expect(card.getByText('+7')).toBeInTheDocument()
    expect(card.queryByText('Pessoa Exemplo 01 · Telefone')).toBeNull()
  })

  it('CR4 as hero it shows 3 chips and "+7"', async () => {
    await load({ late: [NO_LATE], requests: withSummary() })
    const card = within(requestsCell())

    expect(
      card.getAllByText(/^(Pessoa|GC) .* · /).map(chip => chip.textContent)
    ).toEqual([
      'Pessoa Exemplo 01 · Telefone',
      'GC Exemplo 1 · Horário',
      'Pessoa Exemplo 03 · Telefone'
    ])
    expect(card.getByText('+7')).toBeInTheDocument()
  })

  it.each(['4', 'Ver as 4', 'Revisar'])(
    'CR5 "%s" opens the drawer, with ?drawer=requests',
    async text => {
      const { user } = await load({ requests: withPending() })
      expect(screen.queryByRole('dialog')).toBeNull()

      await act(async () => {
        await user.click(within(requestsCell()).getByText(text))
      })
      await advance(0)

      expect(currentHref()).toBe('/home?drawer=requests')
      expect(
        screen.getByRole('dialog', { name: 'Solicitações' })
      ).toBeInTheDocument()
    }
  )

  it('CR6 secretaria sees the banner and only this card', async () => {
    await load({ profile: json(SECRETARIA), requests: withSummary() })

    expect(
      screen.getByRole('heading', { level: 1, name: 'Boa noite, Fulano' })
    ).toBeInTheDocument()
    expect(
      [...document.querySelectorAll<HTMLElement>('[data-card]')].map(
        cell => cell.dataset.card
      )
    ).toEqual(['requests'])
    expect(screen.queryByText('Em construção')).toBeNull()
    expect(callsTo(LATE_URL)).toBe(0)
  })

  it.each(['lider', null] as const)(
    'CR6 role %s keeps "Em construção" and never asks for the summary',
    async role => {
      setUrl('/home?drawer=requests')
      const requests = withSummary()
      await load({ profile: json({ name: 'Fulano de Teste', role }), requests })
      await advance(1000)

      expect(screen.getByText('Em construção')).toBeInTheDocument()
      expect(screen.queryByRole('dialog')).toBeNull()
      expect(requests.calls).toHaveLength(0)
    }
  )

  it('CR7 a 500 fails only this card, and the retry asks only for the summary', async () => {
    const spies = toastSpies()
    const requests = withSummary()
    const works = requests.routes.summary
    requests.routes.summary = () => jsonResponse({}, 500)
    const { user } = await load({ requests })

    const card = within(requestsCell())
    expect(card.getByText('Não foi possível carregar')).toBeInTheDocument()
    expect(
      card.getByRole('heading', { name: 'Solicitações para aprovar' })
    ).toBeInTheDocument()
    expect(
      within(heroCell()).getByRole('button', { name: 'Ver os 5' })
    ).toBeInTheDocument()

    requests.routes.summary = works
    await act(async () => {
      await user.click(card.getByRole('button', { name: 'Tentar novamente' }))
    })
    await advance(0)

    expect(within(requestsCell()).getByText('Ver as 10')).toBeInTheDocument()
    expect(callsTo(SUMMARY_URL)).toBe(2)
    expect(callsTo(LATE_URL)).toBe(1)
    expect(callsTo(PROFILE_URL)).toBe(1)
    for (const spy of spies) expect(spy).not.toHaveBeenCalled()
  })

  it('CR7 a 403 leaves no card and no toast', async () => {
    const spies = toastSpies()
    const requests = withSummary()
    requests.routes.summary = () => jsonResponse({}, 403)
    await load({ requests })

    noRequestsCell()
    expect(within(heroCell()).getByText('5')).toBeInTheDocument()
    for (const spy of spies) expect(spy).not.toHaveBeenCalled()
  })

  it('CR68 with nothing pending an admin with no late GC sees "Tudo em dia"', async () => {
    await load({ late: [NO_LATE] })

    noRequestsCell()
    expect(
      screen.getByRole('heading', { name: 'Tudo em dia' })
    ).toBeInTheDocument()
  })

  it('N23 the mentor sees it as support, next to the late card', async () => {
    await load({ profile: json(MENTOR), requests: withSummary() })

    expect(
      [...document.querySelectorAll<HTMLElement>('[data-card]')].map(
        cell => cell.dataset.card
      )
    ).toEqual(['late', 'requests'])
  })

  it('CR68 with nothing pending secretaria sees "Em construção", and the URL still opens the drawer', async () => {
    setUrl('/home?drawer=requests')
    await load({ profile: json(SECRETARIA) })

    noRequestsCell()
    expect(screen.getByText('Em construção')).toBeInTheDocument()
    expect(screen.queryByText('Tudo em dia')).toBeNull()
    const drawer = screen.getByRole('dialog', { name: 'Alterações de perfil' })
    expect(within(drawer).getByText('Pendentes · 0')).toBeInTheDocument()
  })

  it('CR68 with nothing pending and none late the mentor sees "Tudo em dia", and the URL still opens the drawer', async () => {
    setUrl('/home?drawer=requests')
    await load({ profile: json(MENTOR), late: [NO_LATE] })

    noRequestsCell()
    expect(
      screen.getByRole('heading', { name: 'Tudo em dia' })
    ).toBeInTheDocument()
    expect(screen.queryByText('Em construção')).toBeNull()
    const drawer = screen.getByRole('dialog', { name: 'Edições de GC' })
    expect(within(drawer).getByText('Pendentes · 0')).toBeInTheDocument()
  })

  it('a 403 on the late GCs keeps the requests card', async () => {
    await load({ late: [json({}, 403)], requests: withSummary() })

    expect(within(requestsCell()).getByText('10')).toBeInTheDocument()
    expect(document.querySelector('[data-card="late"]')).toBeNull()
    expect(screen.queryByText('Em construção')).toBeNull()
  })

  it('a reload of the late GCs does not unmount the open drawer', async () => {
    setUrl('/home?drawer=requests')
    await load({
      late: [lateBody(GROUPS), pending],
      requests: withPending()
    })
    const drawer = screen.getByRole('dialog', { name: 'Solicitações' })

    act(() => mockSentListeners.forEach(listener => listener()))
    await advance(0)

    expect(callsTo(LATE_URL)).toBe(2)
    expect(screen.getByRole('dialog', { name: 'Solicitações' })).toBe(drawer)
    expect(within(drawer).getByText('Pendentes · 4')).toBeInTheDocument()
  })

  const approve = (n: number) =>
    act(() =>
      screen
        .getByRole('button', {
          name: `Aprovar telefone de Pessoa Exemplo 0${n}`
        })
        .click()
    )
  const approveFirst = () => approve(1)

  it('CR23 approving a row lowers the card before any decision is sent, and Desfazer gives it back', async () => {
    setUrl('/home?drawer=requests')
    const requests = withPending()
    await load({ requests })
    expect(within(requestsCell()).getByText('Ver as 4')).toBeInTheDocument()

    approveFirst()

    const card = within(requestsCell())
    expect(card.getByText('3')).toBeInTheDocument()
    expect(card.getByText('Ver as 3')).toBeInTheDocument()
    expect(
      card.getByText(/^3 de perfil · 0 de GC .* 3 podem ser aprovadas em lote$/)
    ).toBeInTheDocument()
    expect(requests.posts()).toHaveLength(0)

    act(() =>
      screen
        .getByRole('button', { name: 'Desfazer telefone de Pessoa Exemplo 01' })
        .click()
    )
    expect(within(requestsCell()).getByText('Ver as 4')).toBeInTheDocument()
  })

  it('CR87 from the send to the end of the reload the card never goes back up', async () => {
    setUrl('/home?drawer=requests')
    const requests = withPending()
    await load({ requests })
    approveFirst()
    const answer = requests.routes.summary
    const reload = deferred()
    requests.routes.summary = () => reload.promise.then(() => answer())

    const links = new Set<string | null | undefined>()
    const observer = new MutationObserver(() =>
      links.add(
        document.querySelector('[data-card="requests"]')
          ? within(requestsCell()).queryByText(/^Ver as /)?.textContent
          : 'no card'
      )
    )
    observer.observe(document.body, {
      characterData: true,
      childList: true,
      subtree: true
    })
    await advance(4000)
    expect(requests.posts()).toHaveLength(1)
    expect(callsTo(SUMMARY_URL)).toBe(2)
    expect(within(requestsCell()).getByText('Ver as 3')).toBeInTheDocument()
    reload.release(jsonResponse({}))
    await advance(1000)
    observer.disconnect()

    expect([...links]).toEqual(['Ver as 3'])
    expect(within(requestsCell()).getByText('Ver as 3')).toBeInTheDocument()
  })

  it('CR87 two decisions close together never raise the card', async () => {
    setUrl('/home?drawer=requests')
    const requests = withPending()
    await load({ requests })
    const answer = requests.routes.summary
    requests.routes.summary = async () => {
      const response = await answer()
      await new Promise(resolve => setTimeout(resolve, 400))
      return response
    }
    approve(1)
    await advance(200)
    approve(2)

    const seen = new Set<string | null>()
    for (let elapsed = 0; elapsed < 5000; elapsed += 50) {
      await advance(50)
      seen.add(within(requestsCell()).getByText(/^Ver as /).textContent)
    }

    expect([...seen]).toEqual(['Ver as 2'])
    expect(requests.posts()).toHaveLength(2)
  })

  it('CR87 a summary that lands before the lists does not count the decision twice', async () => {
    setUrl('/home?drawer=requests')
    const requests = withPending()
    await load({ requests })
    approveFirst()
    const answer = requests.routes.list
    const lists = deferred()
    requests.routes.list = async url => {
      await lists.promise
      return answer(url)
    }

    await advance(4000)
    expect(callsTo(SUMMARY_URL)).toBe(2)
    expect(within(requestsCell()).getByText('Ver as 3')).toBeInTheDocument()

    lists.release(jsonResponse({}))
    await advance(0)
    expect(within(requestsCell()).getByText('Ver as 3')).toBeInTheDocument()
  })
})

describe('HomePage — the profile saved in the settings', () => {
  it('ST12 the greeting takes the new name without a reload', async () => {
    mockApi()
    setup()
    await screen.findByRole('heading', { level: 1, name: 'Boa noite, Denis' })

    act(() => profileSaved('Beltrana Exemplo'))

    expect(
      screen.getByRole('heading', { level: 1, name: 'Boa noite, Beltrana' })
    ).toBeInTheDocument()
    expect(callsTo(PROFILE_URL)).toBe(1)
  })
})
