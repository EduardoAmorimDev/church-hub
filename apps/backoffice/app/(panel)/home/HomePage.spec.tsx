import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { toast } from '@church/ui/molecules/Toast'
import { HomePage } from './HomePage'
import type { LateGroup, LateGroupsKpis } from '~/types/home'
import type { Profile } from '~/types/profile'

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

import { openNudge } from '~/lib/nudgeStore'

// why: 21:00 on Wednesday, 7 October 2026, in São Paulo.
const NIGHT = new Date('2026-10-08T00:00:00Z')
const PROFILE_URL = '/api/profile'
const LATE_URL = '/api/home/late-groups'

const ADMIN: Profile = { name: 'Denis Fictício Teste', role: 'admin' }

/** invariant: synthetic, obviously fake GCs and leaders only. */
const GROUPS: LateGroup[] = [
  {
    groupId: 'gc-fake-alvorada',
    groupName: 'GC Alvorada Fictícia',
    leaderName: 'Beltrana Fictícia',
    reportId: 'rel-fake-alvorada',
    lateDays: 15,
    reportCount: 1
  },
  {
    groupId: 'gc-fake-monte',
    groupName: 'GC Monte Fictício',
    leaderName: 'Ciclano Exemplo',
    reportId: 'rel-fake-monte',
    lateDays: 14,
    reportCount: 3
  },
  {
    groupId: 'gc-fake-vida',
    groupName: 'GC Vida Fictícia',
    leaderName: 'Fulano de Teste',
    reportId: 'rel-fake-vida',
    lateDays: 2,
    reportCount: 1
  },
  {
    groupId: 'gc-fake-semear',
    groupName: 'GC Semear Fictício',
    leaderName: 'Pessoa Fictícia',
    reportId: null,
    lateDays: 2,
    reportCount: 1
  },
  {
    groupId: 'gc-fake-farol',
    groupName: 'GC Farol',
    leaderName: 'Denis Fictício Teste',
    reportId: 'rel-fake-farol',
    lateDays: 1,
    reportCount: 1
  }
]

const KPIS: LateGroupsKpis = { gcsEntregues: 12, totalGcs: 15 }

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
const lateBody = (groups: LateGroup[], kpis: LateGroupsKpis = KPIS) =>
  json({ data: { kpis, groups } })

function mockApi({
  profile = json(ADMIN),
  late = [lateBody(GROUPS)]
}: { profile?: Answer; late?: Answer[] } = {}) {
  const queue = [...late]
  return jest.spyOn(global, 'fetch').mockImplementation(async input => {
    const url = String(input)
    if (url === PROFILE_URL) return profile()
    if (url === LATE_URL) {
      const next = queue.length > 1 ? queue.shift() : queue[0]
      if (next) return next()
    }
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
})

afterEach(() => {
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
      targets: GROUPS.map(
        ({ groupId, groupName, leaderName, reportId, lateDays }) => ({
          groupId,
          groupName,
          leaderName,
          reportId,
          lateDays
        })
      )
    })
  })

  it('C45 with no late GC the hero is "Tudo em dia", positive, without CTA', async () => {
    mockApi({ late: [lateBody([], { gcsEntregues: 15, totalGcs: 15 })] })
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

  it('C45 with gcsEntregues 0 the context says no GC met yet', async () => {
    mockApi({ late: [lateBody([], { gcsEntregues: 0, totalGcs: 15 })] })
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
    ['an invalid body', json({ data: { kpis: KPIS } })]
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
    ['secretaria', { name: 'Fulano de Teste', role: 'secretaria' }],
    ['lider', { name: 'Fulano de Teste', role: 'lider' }],
    ['null', { name: 'Fulano de Teste', role: null }]
  ] as const)(
    'C48 role %s never calls the set and shows "Em construção"',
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
