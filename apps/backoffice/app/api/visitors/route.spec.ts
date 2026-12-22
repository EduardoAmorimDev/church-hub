import fs from 'node:fs'
import path from 'node:path'
import { NextRequest } from 'next/server'
import { GET, POST } from './route'
import { GET as getVisitor, PATCH } from './[id]/route'
import { GET as getDuplicates } from './duplicates/route'
import { GET as getGroups } from '../groups/route'
import { GENERIC_ERROR_MESSAGE } from '~/lib/server/backend'
import { authorizationOf, json, mockBackend } from '~/test/backend'
import { SESSION_EXPIRED_BODY, signedInStore } from '~/test/routeSession'
import { createCookieStore, type FakeCookieStore } from '~/test/session'

let mockCookies: FakeCookieStore

jest.mock('next/headers', () => ({
  cookies: async () => mockCookies.store
}))

const fakeVisitor = {
  idPessoa: 'vis-01',
  nome: 'Visitante Exemplo 01',
  telefone: '11980000001',
  primeiraVisita: '2026-12-14',
  grupoCrescimento: null,
  possivelDuplicata: false
}

const fakeInput = {
  nome: 'Visitante Exemplo 99',
  telefone: '11980000099',
  email: 'visitante99@example.test',
  bairro: '',
  primeiraVisita: '2026-12-14',
  idGc: null,
  aceitarDuplicata: false
}

const FORBIDDEN_BODY = {
  message: 'Acesso restrito para este perfil',
  statusCode: 403
}

const listRequest = (search = '') =>
  new NextRequest(`http://localhost/api/visitors${search ? `?${search}` : ''}`)

const sentQuery = (
  calls: ReturnType<ReturnType<typeof mockBackend>['callsTo']>
) => new URL(String(calls[0]?.[0])).searchParams

const jsonRequest = (url: string, method: string, body: unknown) =>
  new Request(url, { method, body: JSON.stringify(body) })

const context = (id: string) => ({ params: Promise.resolve({ id }) })

beforeEach(async () => {
  mockCookies = await signedInStore()
})

afterEach(() => {
  jest.restoreAllMocks()
})

describe('GET /api/visitors — criterion 57', () => {
  it('C57 translates search, group and firstVisitFrom to busca, idGc and primeiraVisitaDe', async () => {
    const { callsTo } = mockBackend({
      '/admin/visitantes': [
        () =>
          json({ data: [fakeVisitor] }, 200, {
            'pagination-total': '60',
            'pagination-page': '2'
          })
      ]
    })

    const res = await GET(
      listRequest(
        'search=Exemplo+07&group=gc-1&firstVisitFrom=2026-11-15&page=2&limit=10&busca=crua'
      )
    )

    const query = sentQuery(callsTo('/admin/visitantes'))
    expect(Object.fromEntries(query)).toEqual({
      busca: 'Exemplo 07',
      idGc: 'gc-1',
      primeiraVisitaDe: '2026-11-15',
      page: '2',
      limit: '10'
    })
    expect(authorizationOf(callsTo('/admin/visitantes')[0]?.[1])).toBe(
      'Bearer access-fake'
    )
    expect(res.status).toBe(200)
    await expect(res.json()).resolves.toEqual({
      data: [fakeVisitor],
      total: 60,
      page: 2
    })
  })

  it('C57 a backend 403 reaches the browser as 403 with its body', async () => {
    mockBackend({ '/admin/visitantes': [() => json(FORBIDDEN_BODY, 403)] })

    const res = await GET(listRequest())

    expect(res.status).toBe(403)
    await expect(res.json()).resolves.toEqual(FORBIDDEN_BODY)
  })

  it('C57 every visitor route relays a backend 403 as 403', async () => {
    mockBackend({
      '/admin/visitantes': [() => json(FORBIDDEN_BODY, 403)],
      '/admin/visitantes/vis-01': [() => json(FORBIDDEN_BODY, 403)],
      '/admin/visitantes/duplicatas': [() => json(FORBIDDEN_BODY, 403)],
      '/admin/grupos-crescimento': [() => json(FORBIDDEN_BODY, 403)]
    })

    const answers = await Promise.all([
      POST(jsonRequest('http://localhost/api/visitors', 'POST', fakeInput)),
      getVisitor(new Request('http://localhost'), context('vis-01')),
      PATCH(
        jsonRequest('http://localhost/api/visitors/vis-01', 'PATCH', fakeInput),
        context('vis-01')
      ),
      getDuplicates(
        new NextRequest('http://localhost/api/visitors/duplicates?phone=1')
      ),
      getGroups()
    ])

    expect(answers.map(res => res.status)).toEqual([403, 403, 403, 403, 403])
  })

  it('C57 without a session it answers 401 and never calls the backend', async () => {
    mockCookies = createCookieStore()
    const { fetchSpy } = mockBackend({})

    const res = await GET(listRequest())

    expect(res.status).toBe(401)
    await expect(res.json()).resolves.toEqual(SESSION_EXPIRED_BODY)
    expect(fetchSpy).not.toHaveBeenCalled()
  })
})

describe('GET /api/visitors — criterion 16 (external-dependency failure)', () => {
  const reviewQueueItem = {
    idPessoa: 'vis-01',
    nome: 'Visitante Exemplo 01',
    telefone: '11980000001',
    criadoEm: '2026-12-14T12:00:00.000Z',
    gruposVinculados: ['gc-1'],
    possiveisDuplicatas: []
  }

  it('C16 BFF answers 502 for a body that is not the visitor list', async () => {
    const bodies: unknown[] = [
      [reviewQueueItem],
      { data: [reviewQueueItem] },
      { data: [fakeVisitor, { ...fakeVisitor, primeiraVisita: null }] },
      { data: null },
      { data: { items: [fakeVisitor] } },
      null
    ]
    mockBackend({
      '/admin/visitantes': bodies.map(body => () => json(body, 200))
    })

    for (const body of bodies) {
      const res = await GET(listRequest())

      expect({ body, status: res.status }).toEqual({ body, status: 502 })
      await expect(res.json()).resolves.toEqual({
        message: GENERIC_ERROR_MESSAGE
      })
    }
  })
})

describe('the other visitor routes', () => {
  it('POST sends the contract body and relays 201 with the detail', async () => {
    const { callsTo } = mockBackend({
      '/admin/visitantes': [() => json({ data: { idPessoa: 'vis-99' } }, 201)]
    })

    const res = await POST(
      jsonRequest('http://localhost/api/visitors', 'POST', fakeInput)
    )

    expect(
      JSON.parse(String(callsTo('/admin/visitantes')[0]?.[1]?.body))
    ).toEqual({
      ...fakeInput,
      bairro: null
    })
    expect(res.status).toBe(201)
    await expect(res.json()).resolves.toEqual({ data: { idPessoa: 'vis-99' } })
  })

  it('POST relays a 409 with its duplicata', async () => {
    const conflict = {
      error: 'PossivelDuplicataException',
      message: 'Já existe um cadastro com este telefone ou e-mail.',
      duplicata: { idPessoa: 'vis-03', nome: 'Visitante Exemplo 03' }
    }
    mockBackend({ '/admin/visitantes': [() => json(conflict, 409)] })

    const res = await POST(
      jsonRequest('http://localhost/api/visitors', 'POST', fakeInput)
    )

    expect(res.status).toBe(409)
    await expect(res.json()).resolves.toEqual(conflict)
  })

  it('POST answers 400 without calling the backend when the body is not an object', async () => {
    const { fetchSpy } = mockBackend({})

    const res = await POST(
      new Request('http://localhost/api/visitors', {
        method: 'POST',
        body: 'nao-json'
      })
    )

    expect(res.status).toBe(400)
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('GET /api/visitors/:id relays a 204 for an unknown visitor', async () => {
    mockBackend({
      '/admin/visitantes/nao-existe': [
        () => new Response(null, { status: 204 })
      ]
    })

    const res = await getVisitor(
      new Request('http://localhost'),
      context('nao-existe')
    )

    expect(res.status).toBe(204)
  })

  it('duplicates translates phone, email and ignoreId', async () => {
    const { callsTo } = mockBackend({
      '/admin/visitantes/duplicatas': [
        () => new Response(null, { status: 204 })
      ]
    })

    const res = await getDuplicates(
      new NextRequest(
        'http://localhost/api/visitors/duplicates?phone=11980000003&email=a%40example.test&ignoreId=vis-03'
      )
    )

    expect(
      Object.fromEntries(sentQuery(callsTo('/admin/visitantes/duplicatas')))
    ).toEqual({
      telefone: '11980000003',
      email: 'a@example.test',
      ignorarIdPessoa: 'vis-03'
    })
    expect(res.status).toBe(204)
  })
})

describe('visitor routes log nothing — criterion 58', () => {
  const ROUTE_FILES = [
    'route.ts',
    '[id]/route.ts',
    'duplicates/route.ts',
    '../groups/route.ts',
    '../../../lib/server/visitorRoute/visitorRoute.ts'
  ]

  it.each(ROUTE_FILES)('C58 %s has no console call', file => {
    const source = fs.readFileSync(path.join(__dirname, file), 'utf8')

    expect(source).not.toMatch(/console\./)
  })

  it('C58 serving, failing and conflicting never reaches the console', async () => {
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
    mockBackend({
      '/admin/visitantes': [
        () =>
          json({ data: [fakeVisitor] }, 200, {
            'pagination-total': '1',
            'pagination-page': '1'
          }),
        () => json({ error: 'Error', message: 'Falha' }, 500),
        () =>
          json(
            {
              error: 'PossivelDuplicataException',
              message: 'x',
              duplicata: {}
            },
            409
          )
      ],
      '/admin/visitantes/vis-01': [
        () => json({ data: { idPessoa: 'vis-01' } })
      ],
      '/admin/visitantes/duplicatas': [
        () => new Response(null, { status: 204 })
      ],
      '/admin/grupos-crescimento': [() => json({ data: [] })]
    })

    await GET(listRequest('search=Visitante'))
    await GET(listRequest())
    await POST(jsonRequest('http://localhost/api/visitors', 'POST', fakeInput))
    await getVisitor(new Request('http://localhost'), context('vis-01'))
    await getDuplicates(
      new NextRequest('http://localhost/api/visitors/duplicates?phone=1')
    )
    await getGroups()

    for (const spy of spies) expect(spy).not.toHaveBeenCalled()
  })
})
