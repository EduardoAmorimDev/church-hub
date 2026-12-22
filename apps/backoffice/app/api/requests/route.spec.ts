import fs from 'node:fs'
import path from 'node:path'
import { NextRequest } from 'next/server'
import { GET } from './route'
import { GET as getRequest } from './[id]/route'
import { POST as decide } from './[id]/decision/route'
import { POST as approve } from './approve/route'
import { GET as getSummary } from './summary/route'
import { GENERIC_ERROR_MESSAGE } from '~/lib/server/backend'
import { authorizationOf, json, mockBackend } from '~/test/backend'
import {
  FAKE_CHANGES,
  fakeRequest,
  fakeRequestDetail,
  fakeSummary
} from '~/test/requests'
import { SESSION_EXPIRED_BODY, signedInStore } from '~/test/routeSession'
import { createCookieStore, type FakeCookieStore } from '~/test/session'

let mockCookies: FakeCookieStore

jest.mock('next/headers', () => ({
  cookies: async () => mockCookies.store
}))

const LIST = '/admin/solicitacoes'
const SUMMARY = '/admin/inicio/solicitacoes/resumo'
const DETAIL = '/admin/solicitacoes/sol-fake-01'
const DECISION = `${DETAIL}/decisao`
const BULK = '/admin/solicitacoes/aprovar'

const FORBIDDEN_BODY = {
  message: 'Acesso restrito para este perfil',
  statusCode: 403
}
const decided = fakeRequest(1, {
  decisao: {
    resultado: 'aprovada',
    camposAprovados: ['telefone'],
    motivo: null,
    decididaPor: 'Admin Exemplo',
    decididaEm: '2026-12-15T12:00:00.000Z'
  }
})
const bulk = { aprovadas: ['sol-fake-01'], falhas: [] }

const listRequest = (query = '') =>
  new NextRequest(`http://localhost/api/requests${query ? `?${query}` : ''}`)
const post = (body: unknown) =>
  new Request('http://localhost/api/requests', {
    method: 'POST',
    body: JSON.stringify(body)
  })
const context = { params: Promise.resolve({ id: 'sol-fake-01' }) }

const callDetail = () => getRequest(new Request('http://localhost'), context)
const callDecision = () =>
  decide(
    post({ camposAprovados: ['telefone'], camposRecusados: [], motivo: null }),
    context
  )
const callBulk = () => approve(post({ idsSolicitacao: ['sol-fake-01'] }))

beforeEach(async () => {
  mockCookies = await signedInStore()
})

afterEach(() => {
  jest.restoreAllMocks()
})

describe('GET /api/requests', () => {
  it.each([
    ['pending', 'pendente'],
    ['decided', 'decidida']
  ])(
    'translates status=%s to situacao=%s and search to busca',
    async (status, situacao) => {
      const { callsTo } = mockBackend({
        [LIST]: [
          () =>
            json({ data: [fakeRequest(1)] }, 200, {
              'pagination-total': '17',
              'pagination-page': '2'
            })
        ]
      })

      const res = await GET(
        listRequest(
          `status=${status}&search=Exemplo+1&page=2&limit=100&busca=crua`
        )
      )

      const [call] = callsTo(LIST)
      expect(
        Object.fromEntries(new URL(String(call?.[0])).searchParams)
      ).toEqual({ situacao, busca: 'Exemplo 1', page: '2', limit: '100' })
      expect(authorizationOf(call?.[1])).toBe('Bearer access-fake')
      expect(res.status).toBe(200)
      await expect(res.json()).resolves.toEqual({
        data: [fakeRequest(1)],
        total: 17,
        page: 2
      })
    }
  )

  it('without a session it answers 401 and never calls the backend', async () => {
    mockCookies = createCookieStore()
    const { fetchSpy } = mockBackend({})

    const res = await GET(listRequest())

    expect(res.status).toBe(401)
    await expect(res.json()).resolves.toEqual(SESSION_EXPIRED_BODY)
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('every request route relays a backend 403 as 403', async () => {
    const refuse = () => json(FORBIDDEN_BODY, 403)
    mockBackend({
      [LIST]: [refuse],
      [SUMMARY]: [refuse],
      [DETAIL]: [refuse],
      [DECISION]: [refuse],
      [BULK]: [refuse]
    })

    const answers = await Promise.all([
      GET(listRequest()),
      getSummary(),
      callDetail(),
      callDecision(),
      callBulk()
    ])

    for (const res of answers) {
      expect(res.status).toBe(403)
      await expect(res.json()).resolves.toEqual(FORBIDDEN_BODY)
    }
  })

  it('the detail relays a 204 for an unknown request', async () => {
    mockBackend({ [DETAIL]: [() => new Response(null, { status: 204 })] })

    expect((await callDetail()).status).toBe(204)
  })

  it('the bulk approval answers 400 without the backend when ids is no list', async () => {
    const { fetchSpy } = mockBackend({})

    const res = await approve(post({ idsSolicitacao: 'sol-fake-01' }))

    expect(res.status).toBe(400)
    await expect(res.json()).resolves.toEqual({
      message: 'Informe de 1 a 100 solicitações.'
    })
    expect(fetchSpy).not.toHaveBeenCalled()
  })
})

describe('a body outside the contract — criterion 67', () => {
  const with1 = (extra: object) => ({ ...fakeRequest(1), ...extra })
  const withChange = (extra: object) =>
    with1({ alteracoes: [{ ...FAKE_CHANGES.telefone, ...extra }] })

  const BAD_REQUESTS: Array<[string, unknown]> = [
    ['not an object', 'sol-fake-01'],
    ['no id', with1({ idSolicitacao: undefined })],
    ['an unknown tipo', with1({ tipo: 'ministerio' })],
    ['no solicitante', with1({ solicitante: null })],
    ['an unreadable date', with1({ enviadaEm: 'ontem' })],
    ['no change', with1({ alteracoes: [] })],
    ['an unknown campo', withChange({ campo: 'foto' })],
    ['a phone that is not text', withChange({ novo: 11988880002 })],
    ['a phone left out', withChange({ atual: undefined })],
    ['an unreadable conflict date', withChange({ alteradoNoPainelEm: 'x' })],
    [
      'an address without a street',
      withChange({ campo: 'endereco', atual: null, novo: { numero: '1' } })
    ],
    [
      'a spouse without a name',
      withChange({
        campo: 'estadoCivil',
        atual: null,
        novo: { estado: 'Casada', conjuge: { idPessoa: 'pessoa-22' } }
      })
    ],
    [
      'an unknown day',
      withChange({
        campo: 'diaHorario',
        atual: { diaSemana: 'sab', hora: '17:00' },
        novo: { diaSemana: 'sabado', hora: '18:00' }
      })
    ],
    [
      'a removed meeting time',
      withChange({
        campo: 'diaHorario',
        atual: { diaSemana: 'sabado', hora: '17:00' },
        novo: null
      })
    ],
    [
      'an unknown resultado',
      with1({ decisao: { ...decided.decisao, resultado: 'talvez' } })
    ]
  ]

  const expect502 = async (res: Response) => {
    expect(res.status).toBe(502)
    await expect(res.json()).resolves.toEqual({
      message: GENERIC_ERROR_MESSAGE
    })
  }

  it.each(BAD_REQUESTS)(
    'CR67 %s is a 502 in the list, the detail and the decision',
    async (_case, item) => {
      mockBackend({
        [LIST]: [() => json({ data: [fakeRequest(2), item] })],
        [DETAIL]: [
          () =>
            json({
              data:
                typeof item === 'object'
                  ? { ...item, subtitulo: null, origem: 'app' }
                  : item
            })
        ],
        [DECISION]: [() => json({ data: item })]
      })

      await expect502(await GET(listRequest()))
      await expect502(await callDetail())
      await expect502(await callDecision())
    }
  )

  it('CR67 the control: the same routes accept every field of the contract', async () => {
    const full = { ...decided, alteracoes: Object.values(FAKE_CHANGES) }
    mockBackend({
      [LIST]: [() => json({ data: [full] })],
      [DETAIL]: [
        () => json({ data: { ...full, subtitulo: null, origem: 'app' } })
      ],
      [DECISION]: [() => json({ data: full })]
    })

    for (const res of [
      await GET(listRequest()),
      await callDetail(),
      await callDecision()
    ])
      expect(res.status).toBe(200)
  })

  it.each<[string, unknown]>([
    ['no envelope', [fakeRequest(1)]],
    ['data null', { data: null }],
    ['data that is not a list', { data: { items: [] } }],
    ['no body', null]
  ])('CR67 a list with %s is a 502', async (_case, body) => {
    mockBackend({ [LIST]: [() => json(body)] })

    await expect502(await GET(listRequest()))
  })

  it.each<[string, unknown]>([
    ['no origem', { ...fakeRequestDetail(1), origem: undefined }],
    ['a numeric subtitulo', { ...fakeRequestDetail(1), subtitulo: 1 }]
  ])('CR67 a detail with %s is a 502', async (_case, data) => {
    mockBackend({ [DETAIL]: [() => json({ data })] })

    await expect502(await callDetail())
  })

  it.each<[string, unknown]>([
    ['null', null],
    ['a total that is text', { ...fakeSummary(), total: '10' }],
    ['no oldest age', { ...fakeSummary(), maisAntigaHaDias: undefined }],
    ['primeiras left out', { ...fakeSummary(), primeiras: undefined }],
    ['an item without campo', { ...fakeSummary(), primeiras: [{}] }]
  ])('CR67 a summary with %s is a 502', async (_case, data) => {
    mockBackend({ [SUMMARY]: [() => json({ data })] })

    await expect502(await getSummary())
  })

  it.each<[string, unknown]>([
    ['null', null],
    ['no falhas', { aprovadas: [] }],
    ['numeric ids', { aprovadas: [1], falhas: [] }],
    [
      'a falha without mensagem',
      { aprovadas: [], falhas: [{ idSolicitacao: 'sol-fake-01' }] }
    ]
  ])('CR67 a bulk answer with %s is a 502', async (_case, data) => {
    mockBackend({ [BULK]: [() => json({ data })] })

    await expect502(await callBulk())
  })
})

describe('the request routes log nothing — criterion 66', () => {
  const ROUTE_FILES = [
    'route.ts',
    'summary/route.ts',
    '[id]/route.ts',
    '[id]/decision/route.ts',
    'approve/route.ts',
    '../../../lib/server/requestRoute/requestRoute.ts'
  ]

  it.each(ROUTE_FILES)('CR66 %s has no console call', file => {
    const source = fs.readFileSync(path.join(__dirname, file), 'utf8')

    expect(source).not.toMatch(/console\./)
  })

  it('CR66 serving, failing and reading a bad body never reach the console', async () => {
    const spies = (
      [
        'log',
        'info',
        'debug',
        'warn',
        'error',
        'table',
        'dir',
        'trace'
      ] as const
    ).map(method => jest.spyOn(console, method).mockImplementation(() => {}))
    const fail = () => json({ error: 'Error', message: 'Falha' }, 500)
    const bad = () => json({ data: 'x' })
    mockBackend({
      [LIST]: [() => json({ data: [fakeRequest(1)] }), fail, bad],
      [SUMMARY]: [() => json({ data: fakeSummary() }), fail, bad],
      [DETAIL]: [() => json({ data: fakeRequestDetail(1) }), fail, bad],
      [DECISION]: [() => json({ data: decided }), fail, bad],
      [BULK]: [() => json({ data: bulk }), fail, bad]
    })

    for (const status of [200, 500, 502]) {
      const answers = [
        await GET(listRequest('search=Pessoa')),
        await getSummary(),
        await callDetail(),
        await callDecision(),
        await callBulk()
      ]
      expect(answers.map(res => res.status)).toEqual(Array(5).fill(status))
    }

    for (const spy of spies) expect(spy).not.toHaveBeenCalled()
  })
})
