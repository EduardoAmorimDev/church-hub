import { GET } from './route'
import { authorizationOf, json } from '~/test/backend'
import { signedInStore } from '~/test/routeSession'
import type { FakeCookieStore } from '~/test/session'

let mockCookies: FakeCookieStore

jest.mock('next/headers', () => ({
  cookies: async () => mockCookies.store
}))

// why: Wednesday, 7 October 2026, 12:00 in São Paulo.
const NOW = new Date('2026-10-07T15:00:00Z')
const WEEKS = [
  '2026-10-04',
  '2026-09-27',
  '2026-09-20',
  '2026-09-13',
  '2026-09-06'
]
const PATH = '/admin/conformidade'

type Item = {
  idGrupoCrescimento: string
  nomeGrupoCrescimento: string
  idLider: string
  nomeLider: string
  rede: string | null
  idRelatorio: string | null
  situacao: 'pendente' | 'atrasado'
  diasAtraso: number
  motivo: string
}

/** invariant: synthetic, obviously fake GCs and leaders only. */
function item(
  gc: string,
  overrides: Partial<Item> & Pick<Item, 'situacao' | 'diasAtraso'>
): Item {
  return {
    idGrupoCrescimento: `gc-fake-${gc}`,
    nomeGrupoCrescimento: `GC ${gc}`,
    idLider: `lider-fake-${gc}`,
    nomeLider: `Líder Fictício ${gc}`,
    rede: null,
    idRelatorio: `rel-fake-${gc}`,
    motivo: 'Motivo fictício',
    ...overrides
  }
}

const KPIS = {
  gcsEntregues: 12,
  gcsPendentesOuAtrasados: 3,
  totalGcs: 15,
  taxaConformidade: 80
}

function week(pendentes: Item[], kpis: object = KPIS) {
  return json({
    data: {
      semanaInicio: '2026-01-01',
      semanaFim: '2026-01-07',
      rotuloSemana: 'Semana fictícia',
      kpis,
      pendentes
    }
  })
}

type Answer = () => Response

/** invariant: answers `/admin/conformidade` by `semana`; a week left out is empty. */
function mockWeeks(answers: Partial<Record<string, Answer>>) {
  return jest.spyOn(global, 'fetch').mockImplementation(async input => {
    const url = new URL(String(input))
    if (url.pathname !== PATH) throw new Error(`unexpected ${url.pathname}`)
    const answer = answers[url.searchParams.get('semana') ?? '']
    return answer ? answer() : week([])
  })
}

beforeEach(async () => {
  jest.useFakeTimers({ now: NOW, advanceTimers: true })
  mockCookies = await signedInStore()
})

afterEach(() => {
  jest.useRealTimers()
  jest.restoreAllMocks()
})

describe('GET /api/home/late-groups — C33: five weeks of conformidade', () => {
  it('C33 calls the current week and the four before it with the session bearer', async () => {
    const fetchSpy = mockWeeks({})

    await GET()

    const calls = fetchSpy.mock.calls
    expect(calls).toHaveLength(5)
    expect(
      // why: the five calls run concurrently, so they may start in any order.
      calls
        .map(([input]) => new URL(String(input)).searchParams.get('semana'))
        .sort()
    ).toEqual([...WEEKS].sort())
    for (const [input, init] of calls) {
      expect(new URL(String(input)).pathname).toBe(PATH)
      expect(authorizationOf(init)).toBe('Bearer access-fake')
    }
  })
})

describe('GET /api/home/late-groups — C34: one row per late GC', () => {
  it('C34 keeps only late GCs, once each, counted and ordered by lateDays', async () => {
    mockWeeks({
      '2026-10-04': () =>
        week([
          item('a', { situacao: 'pendente', diasAtraso: 0 }),
          item('d', { situacao: 'pendente', diasAtraso: 0 })
        ]),
      '2026-09-27': () =>
        week([
          item('a', { situacao: 'atrasado', diasAtraso: 3 }),
          item('b', { situacao: 'atrasado', diasAtraso: 3 })
        ]),
      '2026-09-20': () =>
        week([item('a', { situacao: 'atrasado', diasAtraso: 10 })]),
      '2026-09-13': () =>
        week([item('c', { situacao: 'atrasado', diasAtraso: 17 })])
    })

    const res = await GET()

    expect(res.status).toBe(200)
    const body = (await res.json()) as {
      data: { kpis: unknown; groups: Array<Record<string, unknown>> }
    }
    expect(body.data.kpis).toEqual({ gcsEntregues: 12, totalGcs: 15 })
    expect(
      body.data.groups.map(({ groupId, reportCount, lateDays }) => ({
        groupId,
        reportCount,
        lateDays
      }))
    ).toEqual([
      { groupId: 'gc-fake-c', reportCount: 1, lateDays: 17 },
      { groupId: 'gc-fake-a', reportCount: 2, lateDays: 10 },
      { groupId: 'gc-fake-b', reportCount: 1, lateDays: 3 }
    ])
    expect(body.data.groups[0]).toEqual({
      groupId: 'gc-fake-c',
      groupName: 'GC c',
      leaderName: 'Líder Fictício c',
      reportId: 'rel-fake-c',
      lateDays: 17,
      reportCount: 1
    })
  })

  it('C34 takes the kpis of the current week', async () => {
    mockWeeks({
      '2026-10-04': () => week([], { gcsEntregues: 7, totalGcs: 9 }),
      '2026-09-27': () => week([], { gcsEntregues: 1, totalGcs: 2 })
    })

    const body = (await (await GET()).json()) as { data: { kpis: unknown } }

    expect(body.data.kpis).toEqual({ gcsEntregues: 7, totalGcs: 9 })
  })
})

describe('GET /api/home/late-groups — C35: the report to nudge', () => {
  it('C35 is the non-null idRelatorio of the oldest late week', async () => {
    mockWeeks({
      '2026-09-27': () =>
        week([
          item('a', {
            situacao: 'atrasado',
            diasAtraso: 3,
            idRelatorio: 'rel-fake-recente'
          })
        ]),
      '2026-09-20': () =>
        week([
          item('a', {
            situacao: 'atrasado',
            diasAtraso: 10,
            idRelatorio: 'rel-fake-antigo'
          })
        ]),
      '2026-09-13': () =>
        week([
          item('a', { situacao: 'atrasado', diasAtraso: 17, idRelatorio: null })
        ])
    })

    const body = (await (await GET()).json()) as {
      data: { groups: Array<{ reportId: unknown }> }
    }

    expect(body.data.groups[0]?.reportId).toBe('rel-fake-antigo')
  })

  it('C35 is null when no late item has an idRelatorio', async () => {
    mockWeeks({
      '2026-09-27': () =>
        week([
          item('a', { situacao: 'atrasado', diasAtraso: 3, idRelatorio: null })
        ]),
      '2026-09-20': () =>
        week([
          item('a', { situacao: 'atrasado', diasAtraso: 10, idRelatorio: null })
        ])
    })

    const body = (await (await GET()).json()) as {
      data: { groups: Array<{ reportId: unknown }> }
    }

    expect(body.data.groups[0]?.reportId).toBeNull()
  })
})

describe('GET /api/home/late-groups — C36: one failure fails the set', () => {
  it('C36 answers 500 when one of the five calls answers 500', async () => {
    mockWeeks({
      '2026-09-20': () => json({ message: 'Algo deu errado.' }, 500)
    })

    expect((await GET()).status).toBe(500)
  })

  it('C36 answers 403 when one of the five calls answers 403', async () => {
    mockWeeks({
      '2026-10-04': () =>
        json(
          { message: 'Acesso restrito para este perfil', statusCode: 403 },
          403
        )
    })

    expect((await GET()).status).toBe(403)
  })

  it.each([
    ['as a 200 without pendentes', () => json({ data: { kpis: KPIS } })],
    ['as a 200 without kpis', () => json({ data: { pendentes: [] } })],
    ['as a 200 without data', () => json({})],
    ['as a 204', () => new Response(null, { status: 204 })]
  ])('C36 answers 502 when a week comes %s', async (_case, answer) => {
    mockWeeks({ '2026-09-13': answer })

    expect((await GET()).status).toBe(502)
  })
})
