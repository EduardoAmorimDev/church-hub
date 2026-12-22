import { GET } from './route'
import { authorizationOf, json, mockBackend } from '~/test/backend'
import { signedInStore } from '~/test/routeSession'
import type { FakeCookieStore } from '~/test/session'

let mockCookies: FakeCookieStore

jest.mock('next/headers', () => ({
  cookies: async () => mockCookies.store
}))

const PATH = '/admin/inicio/atrasados'

/** invariant: synthetic, obviously fake GCs and leaders only. */
const item = (gc: string, extra: Record<string, unknown> = {}) => ({
  idGrupoCrescimento: `gc-fake-${gc}`,
  nomeGrupoCrescimento: `GC ${gc}`,
  diaReuniao: 'terca',
  lideres: [
    {
      idPessoa: `lider-fake-${gc}`,
      nome: `Fulano Fictício ${gc}`,
      primeiroNome: 'Fulano',
      vinculo: 'lider'
    }
  ],
  relatoriosAtrasados: [
    {
      idRelatorio: `rel-fake-${gc}`,
      semanaInicio: '2026-10-04',
      dataReuniao: '2026-10-06',
      atrasadoDesde: '2026-10-07'
    }
  ],
  diasAtraso: 1,
  cobradoHoje: null,
  ...extra
})

const data = (extra: Record<string, unknown> = {}) => ({
  escopo: { tipo: 'todos', totalGcs: 16 },
  semanaAtual: {
    semanaInicio: '2026-10-04',
    semanaFim: '2026-10-10',
    gcsEntregues: 12,
    totalGcs: 15,
    gcsAindaVaoSeReunir: 1,
    gcsQueJaSeReuniram: 14
  },
  itens: [item('a')],
  ...extra
})

const answers = (body: unknown, status = 200) =>
  mockBackend({ [PATH]: [() => json(body, status)] })

beforeEach(async () => {
  mockCookies = await signedInStore()
})

afterEach(() => {
  jest.restoreAllMocks()
})

describe('GET /api/home/late-groups — one backend call', () => {
  it('N1 calls /admin/inicio/atrasados once with the session bearer, and nothing else', async () => {
    const { callsTo, fetchSpy } = answers({ data: data() })

    await GET()

    expect(fetchSpy).toHaveBeenCalledTimes(1)
    expect(callsTo(PATH)).toHaveLength(1)
    expect(authorizationOf(callsTo(PATH)[0]?.[1])).toBe('Bearer access-fake')
  })
})

describe('GET /api/home/late-groups — the late GCs', () => {
  it('N2 maps each item and keeps the order of the backend', async () => {
    const two = item('z', {
      lideres: [
        {
          idPessoa: 'lider-fake-1',
          nome: 'Fulano Fictício',
          primeiroNome: 'Fulano',
          vinculo: 'lider'
        },
        {
          idPessoa: 'lider-fake-2',
          nome: 'Beltrana Fictícia',
          primeiroNome: 'Beltrana',
          vinculo: 'em_treinamento'
        }
      ],
      relatoriosAtrasados: [
        {
          idRelatorio: 'rel-fake-1',
          semanaInicio: '2026-09-20',
          dataReuniao: '2026-09-22',
          atrasadoDesde: '2026-09-23'
        },
        {
          idRelatorio: 'rel-fake-2',
          semanaInicio: '2026-09-27',
          dataReuniao: '2026-09-29',
          atrasadoDesde: '2026-09-30'
        }
      ],
      diasAtraso: 15,
      cobradoHoje: {
        idCobranca: 'cob-fake',
        porNome: 'Mentor Fictício',
        em: '2026-10-07T14:32:00-03:00'
      }
    })
    answers({ data: data({ itens: [item('a'), two] }) })

    const res = await GET()

    expect(res.status).toBe(200)
    await expect(res.json()).resolves.toEqual({
      data: {
        kpis: { gcsEntregues: 12, gcsQueJaSeReuniram: 14, totalGcs: 15 },
        scopeSize: 16,
        groups: [
          {
            groupId: 'gc-fake-a',
            groupName: 'GC a',
            leaders: [
              {
                id: 'lider-fake-a',
                name: 'Fulano Fictício a',
                firstName: 'Fulano'
              }
            ],
            lateDays: 1,
            reportCount: 1,
            meetingDate: '2026-10-06',
            lateSince: '2026-10-07',
            nudgedToday: null
          },
          {
            groupId: 'gc-fake-z',
            groupName: 'GC z',
            leaders: [
              {
                id: 'lider-fake-1',
                name: 'Fulano Fictício',
                firstName: 'Fulano'
              },
              {
                id: 'lider-fake-2',
                name: 'Beltrana Fictícia',
                firstName: 'Beltrana'
              }
            ],
            lateDays: 15,
            reportCount: 2,
            meetingDate: '2026-09-22',
            lateSince: '2026-09-23',
            nudgedToday: {
              by: 'Mentor Fictício',
              at: '2026-10-07T14:32:00-03:00'
            }
          }
        ]
      }
    })
  })

  it('N2 an empty carteira is a 200 with scopeSize 0', async () => {
    answers({
      data: data({ escopo: { tipo: 'carteira', totalGcs: 0 }, itens: [] })
    })

    const res = await GET()

    expect(res.status).toBe(200)
    expect((await res.json()).data).toMatchObject({ scopeSize: 0, groups: [] })
  })
})

describe('GET /api/home/late-groups — failures', () => {
  it.each([403, 500])('N3 relays a %i', async status => {
    answers({ message: 'Mensagem fictícia' }, status)

    expect((await GET()).status).toBe(status)
  })

  it('N3 answers 401 when the session cannot be renewed', async () => {
    mockBackend({
      [PATH]: [() => json({}, 401)],
      '/auth/refresh': [() => json({}, 401)]
    })

    expect((await GET()).status).toBe(401)
  })

  it('N3 answers 502 on a 204', async () => {
    mockBackend({ [PATH]: [() => new Response(null, { status: 204 })] })

    expect((await GET()).status).toBe(502)
  })

  it.each([
    ['no data', {}],
    ['no escopo', { data: data({ escopo: undefined }) }],
    ['no semanaAtual', { data: data({ semanaAtual: undefined }) }],
    [
      'no gcsQueJaSeReuniram',
      { data: data({ semanaAtual: { gcsEntregues: 12, totalGcs: 15 } }) }
    ],
    ['no itens', { data: data({ itens: undefined }) }],
    [
      'a GC with no leader',
      { data: data({ itens: [item('a', { lideres: [] })] }) }
    ],
    [
      'no GC id',
      { data: data({ itens: [item('a', { idGrupoCrescimento: undefined })] }) }
    ],
    [
      'no GC name',
      {
        data: data({ itens: [item('a', { nomeGrupoCrescimento: undefined })] })
      }
    ],
    [
      'no diasAtraso',
      { data: data({ itens: [item('a', { diasAtraso: undefined })] }) }
    ],
    [
      'a cobradoHoje with an invalid time',
      {
        data: data({
          itens: [
            item('a', {
              cobradoHoje: { porNome: 'Mentor Fictício', em: 'ontem' }
            })
          ]
        })
      }
    ],
    [
      'a leader with no name',
      { data: data({ itens: [item('a', { lideres: [{ idPessoa: 'x' }] })] }) }
    ],
    [
      'a GC with no late report',
      { data: data({ itens: [item('a', { relatoriosAtrasados: [] })] }) }
    ],
    [
      'a date off format',
      {
        data: data({
          itens: [
            item('a', {
              relatoriosAtrasados: [
                { dataReuniao: '06/10/2026', atrasadoDesde: '2026-10-07' }
              ]
            })
          ]
        })
      }
    ],
    [
      'a cobradoHoje with no name',
      {
        data: data({
          itens: [item('a', { cobradoHoje: { em: '2026-10-07T12:00:00Z' } })]
        })
      }
    ],
    [
      'no cobradoHoje',
      { data: data({ itens: [item('a', { cobradoHoje: undefined })] }) }
    ]
  ])('N3 answers 502 on a 200 with %s', async (_case, body) => {
    answers(body)

    expect((await GET()).status).toBe(502)
  })
})
