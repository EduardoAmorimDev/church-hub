import { NextRequest } from 'next/server'
import { GET as lateGroups } from '~/app/api/home/late-groups/route'
import {
  GET as listMembers,
  POST as createMember
} from '~/app/api/members/route'
import { GET as getMember } from '~/app/api/members/[id]/route'
import { POST as sendNudge } from '~/app/api/nudges/route'
import { GET as listGroups } from '~/app/api/groups/route'
import {
  GET as listVisitors,
  POST as createVisitor
} from '~/app/api/visitors/route'
import {
  GET as getVisitor,
  PATCH as updateVisitor
} from '~/app/api/visitors/[id]/route'
import { GET as findDuplicates } from '~/app/api/visitors/duplicates/route'
import { GET as profile } from '~/app/api/profile/route'
import { GET as listRequests } from '~/app/api/requests/route'
import { GET as getRequest } from '~/app/api/requests/[id]/route'
import { POST as decideRequest } from '~/app/api/requests/[id]/decision/route'
import { POST as approveRequests } from '~/app/api/requests/approve/route'
import { GET as requestsSummary } from '~/app/api/requests/summary/route'
import {
  GET as getMyProfile,
  PATCH as updateMyProfile
} from '~/app/api/settings/profile/route'
import { POST as changePassword } from '~/app/api/settings/password/route'
import { GET as listUsers } from '~/app/api/settings/users/route'
import {
  DELETE as deactivateUser,
  PUT as updateUser
} from '~/app/api/settings/users/[id]/route'
import { POST as createInvite } from '~/app/api/settings/invites/route'
import { DELETE as revokeInvite } from '~/app/api/settings/invites/[id]/route'
import { POST as resendInvite } from '~/app/api/settings/invites/[id]/resend/route'
import { readInviteLink, readResetLink } from '~/lib/server/accessLink'
import { readBackendSession } from '~/lib/server/backend'
import { SESSION_COOKIE } from '~/lib/server/session'
import { createAccess } from '~/app/actions/access'
import { createSeed } from '~/mock/db'
import { handle } from '~/mock/handlers'
import { request, routeFetchToMock, toResponse } from '~/test/mockApi'
import { signedInStore } from '~/test/routeSession'
import { fakePersonInput } from '~/test/person'
import {
  createCookieStore,
  sealSession,
  type FakeCookieStore
} from '~/test/session'

let mockCookies: FakeCookieStore

jest.mock('next/headers', () => ({
  cookies: async () => mockCookies.store
}))

// why: Wednesday, 7 October 2026, 12:00 in São Paulo.
const NOW = new Date('2026-10-07T15:00:00Z')

beforeEach(async () => {
  jest.useFakeTimers({ now: NOW, advanceTimers: true })
  mockCookies = await signedInStore()
})

afterEach(() => {
  jest.useRealTimers()
  jest.restoreAllMocks()
})

const membersRequest = (query: string) =>
  new NextRequest(`http://localhost/api/members?${query}`)

describe('the BFF reads every mock answer — criterion 24', () => {
  it('C24 readBackendSession accepts the mock login', async () => {
    const answer = handle(
      createSeed(),
      request('POST', '/auth/login', {
        body: { email: 'a@example.test', senha: 'x' }
      })
    )
    if (!answer) throw new Error('login is not mocked')

    await expect(readBackendSession(toResponse(answer))).resolves.toEqual({
      accessToken: expect.any(String),
      accessTokenExpiraEm: expect.any(String),
      refreshToken: expect.any(String)
    })
  })

  it('C10 /api/profile shows Admin Exemplo as admin with a mock session', async () => {
    const login = handle(
      createSeed(),
      request('POST', '/auth/login', {
        body: { email: 'a@example.test', senha: 'x' }
      })
    )
    const session = login && (await readBackendSession(toResponse(login)))
    if (!session) throw new Error('no mock session')
    mockCookies = createCookieStore({
      [SESSION_COOKIE]: await sealSession({ ...session, rememberMe: false })
    })
    routeFetchToMock()

    const res = await profile()

    expect(await res.json()).toEqual({
      name: 'Admin Exemplo',
      roles: ['admin']
    })
  })

  it('C12 /api/members totals read 30, 24 active and 6 inactive', async () => {
    routeFetchToMock()

    const totals = await Promise.all(
      ['limit=1', 'limit=1&status=ativo', 'limit=1&status=inativo'].map(
        async query =>
          (await (await listMembers(membersRequest(query))).json()).total
      )
    )

    expect(totals).toEqual([30, 24, 6])
  })

  it('C16 a member created through the BFF reads back with an ISO birth date', async () => {
    routeFetchToMock()
    const input = { ...fakePersonInput, dataNascimento: '1991-02-03' }

    const created = await createMember(
      new Request('http://localhost/api/members', {
        method: 'POST',
        body: JSON.stringify(input)
      })
    )
    expect(created.status).toBe(201)
    const { data } = await created.json()

    const read = await getMember(new Request('http://localhost'), {
      params: Promise.resolve({ id: data.id })
    })
    expect(read.status).toBe(200)
    expect((await read.json()).data).toMatchObject({
      nome: input.nome,
      dataNascimento: '1991-02-03',
      status: 'ativo'
    })
  })

  it('N4c /api/home/late-groups reads 5 of 8 and four late groups in order', async () => {
    routeFetchToMock()

    const res = await lateGroups()

    expect(res.status).toBe(200)
    const { data } = await res.json()
    expect(data.kpis).toEqual({
      gcsEntregues: 5,
      gcsQueJaSeReuniram: 7,
      totalGcs: 8
    })
    expect(
      data.groups.map(
        (group: {
          groupId: string
          lateDays: number
          reportCount: number
          leaders: unknown[]
        }) => [
          group.groupId,
          group.lateDays,
          group.reportCount,
          group.leaders.length
        ]
      )
    ).toEqual([
      ['gc-5', 24, 1, 1],
      ['gc-1', 17, 3, 2],
      ['gc-4', 9, 1, 1],
      ['gc-2', 1, 1, 1]
    ])
  })

  it('N9c /api/nudges nudges a GC and the next read shows who did it', async () => {
    routeFetchToMock()

    const res = await sendNudge(
      new Request('http://localhost/api/nudges', {
        method: 'POST',
        body: JSON.stringify({
          groupId: 'gc-1',
          message: 'Mensagem',
          recipientIds: ['lider-1', 'colider-1']
        })
      })
    )

    expect(res.status).toBe(201)
    expect((await res.json()).data.idCobranca).toBe('cobranca-1')
    const { data } = await (await lateGroups()).json()
    expect(data.groups.at(-1)).toMatchObject({
      groupId: 'gc-1',
      nudgedToday: { by: 'Admin Exemplo', at: expect.any(String) }
    })
  })

  it('/api/nudges relays the 429 of a GC nudged again at once', async () => {
    routeFetchToMock()
    const nudgeAgain = () =>
      sendNudge(
        new Request('http://localhost/api/nudges', {
          method: 'POST',
          body: JSON.stringify({
            groupId: 'gc-1',
            message: 'Mensagem',
            recipientIds: ['lider-1']
          })
        })
      )

    expect((await nudgeAgain()).status).toBe(201)
    const res = await nudgeAgain()

    expect(res.status).toBe(429)
    await expect(res.json()).resolves.toMatchObject({
      message: 'Este GC acabou de ser cobrado'
    })
  })
})

// why: Tuesday, 15 December 2026, 12:00 in São Paulo — the seed's reference day.
const VISITORS_NOW = new Date('2026-12-15T15:00:00Z')

const visitorInput = {
  nome: 'Visitante Exemplo 99',
  telefone: '11980000099',
  email: null,
  bairro: null,
  primeiraVisita: '2026-12-14',
  idGc: 'gc-1',
  aceitarDuplicata: false
}

const groupShape = { id: expect.any(String), nome: expect.any(String) }

const itemShape = {
  idPessoa: expect.any(String),
  nome: expect.any(String),
  telefone: expect.stringMatching(/^\d{10,11}$/),
  primeiraVisita: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
  possivelDuplicata: expect.any(Boolean)
}

const detailShape = {
  idPessoa: expect.any(String),
  nome: expect.any(String),
  telefone: expect.stringMatching(/^\d{10,11}$/),
  primeiraVisita: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
  totalVisitas: expect.any(Number),
  origem: expect.stringMatching(/^(app|painel)$/),
  novo: expect.any(Boolean),
  historico: expect.any(Array)
}

const duplicateShape = {
  idPessoa: expect.any(String),
  nome: expect.any(String),
  tipo: expect.stringMatching(/^(visitante|membro)$/),
  campo: expect.stringMatching(/^(telefone|email)$/)
}

const visitorsRequest = (query = '') =>
  new NextRequest(`http://localhost/api/visitors${query ? `?${query}` : ''}`)

const visitorContext = (id: string) => ({ params: Promise.resolve({ id }) })

const jsonRequest = (method: string, body: unknown) =>
  new Request('http://localhost/api/visitors', {
    method,
    body: JSON.stringify(body)
  })

describe('visitors through the BFF over the mock — criteria 56 and 59', () => {
  beforeEach(() => {
    jest.setSystemTime(VISITORS_NOW)
  })

  it('C56 with the seed intact /api/visitors reads total 60 and 10 items', async () => {
    routeFetchToMock()

    for (const query of ['', 'page=1&limit=10']) {
      const res = await listVisitors(visitorsRequest(query))
      const body = await res.json()

      expect(res.status).toBe(200)
      expect(body.total).toBe(60)
      expect(body.page).toBe(1)
      expect(body.data).toHaveLength(10)
    }
  })

  it('C59 the list reads as { data, total, page } of visitor items', async () => {
    routeFetchToMock()

    const body = await (
      await listVisitors(visitorsRequest('search=Exemplo+03&limit=10'))
    ).json()

    expect(body).toEqual({
      data: [
        {
          ...itemShape,
          grupoCrescimento: { ...groupShape, rede: 'Rede Exemplo' }
        }
      ],
      total: 1,
      page: 1
    })
  })

  it('C59 the detail reads as { data } in the §3 shape', async () => {
    routeFetchToMock()

    const res = await getVisitor(
      new Request('http://localhost'),
      visitorContext('vis-06')
    )

    expect(res.status).toBe(200)
    expect((await res.json()).data).toMatchObject({
      ...detailShape,
      idPessoa: 'vis-06',
      possivelDuplicataDe: {
        idPessoa: 'vis-05',
        nome: 'Visitante Exemplo 05',
        tipo: 'visitante'
      }
    })
  })

  it('C59 a duplicate reads 200 with the §4 shape, and 204 without a match', async () => {
    routeFetchToMock()

    const found = await findDuplicates(
      new NextRequest(
        'http://localhost/api/visitors/duplicates?phone=11980000003'
      )
    )
    const none = await findDuplicates(
      new NextRequest(
        'http://localhost/api/visitors/duplicates?phone=11999999999'
      )
    )

    expect(found.status).toBe(200)
    expect((await found.json()).data).toEqual({
      ...duplicateShape,
      nomeGrupoCrescimento: 'GC Exemplo 1',
      primeiraVisita: '2026-12-13'
    })
    expect(none.status).toBe(204)
  })

  it('C59 POST reads 201 with the detail, and 409 with the duplicata', async () => {
    routeFetchToMock()

    const created = await createVisitor(jsonRequest('POST', visitorInput))
    const conflict = await createVisitor(
      jsonRequest('POST', { ...visitorInput, telefone: '11980000003' })
    )

    expect(created.status).toBe(201)
    expect((await created.json()).data).toMatchObject({
      ...detailShape,
      nome: 'Visitante Exemplo 99',
      origem: 'painel'
    })
    expect(conflict.status).toBe(409)
    expect(await conflict.json()).toEqual({
      error: 'PossivelDuplicataException',
      message: expect.any(String),
      duplicata: {
        ...duplicateShape,
        idPessoa: 'vis-03',
        nomeGrupoCrescimento: 'GC Exemplo 1',
        primeiraVisita: '2026-12-13'
      }
    })
  })

  it('C59 PATCH reads 200 with the merged detail', async () => {
    routeFetchToMock()

    const res = await updateVisitor(
      jsonRequest('PATCH', {
        ...visitorInput,
        nome: 'Visitante Exemplo Editado',
        telefone: '11980000004'
      }),
      visitorContext('vis-04')
    )

    expect(res.status).toBe(200)
    expect((await res.json()).data).toMatchObject({
      ...detailShape,
      idPessoa: 'vis-04',
      nome: 'Visitante Exemplo Editado'
    })
  })

  it('C59 the groups read as { data } ordered by name', async () => {
    routeFetchToMock()

    const res = await listGroups()
    const { data } = await res.json()

    expect(res.status).toBe(200)
    expect(data).toEqual([
      { id: 'gc-1', nome: 'GC Exemplo 1', rede: 'Rede Exemplo' },
      { id: 'gc-2', nome: 'GC Exemplo 2', rede: 'Rede Exemplo' },
      { id: 'gc-3', nome: 'GC Exemplo 3', rede: 'Rede Exemplo' },
      { id: 'gc-4', nome: 'GC Exemplo 4', rede: 'Rede Exemplo' },
      { id: 'gc-5', nome: 'GC Exemplo 5', rede: 'Rede Exemplo' },
      { id: 'gc-6', nome: 'GC Exemplo 6', rede: 'Rede Exemplo' },
      { id: 'gc-7', nome: 'GC Exemplo 7', rede: 'Rede Exemplo' },
      { id: 'gc-8', nome: 'GC Exemplo 8', rede: 'Rede Exemplo' }
    ])
  })
})

describe('visitors created through the BFF over the mock — criteria 37 and 42', () => {
  beforeEach(() => {
    jest.setSystemTime(VISITORS_NOW)
  })

  const totalOf = async (query = '') =>
    (await (await listVisitors(visitorsRequest(query))).json()).total

  it('C37 a POST 201 takes the list total from 60 to 61', async () => {
    routeFetchToMock()
    expect(await totalOf()).toBe(60)

    const created = await createVisitor(jsonRequest('POST', visitorInput))

    expect(created.status).toBe(201)
    expect(await totalOf()).toBe(61)
  })

  it('C42 a POST with aceitarDuplicata: true is listed with possivelDuplicata: true', async () => {
    routeFetchToMock()
    const input = {
      ...visitorInput,
      telefone: '11980000003',
      aceitarDuplicata: true
    }

    const created = await createVisitor(jsonRequest('POST', input))

    expect(created.status).toBe(201)
    const { data } = await (
      await listVisitors(visitorsRequest('search=Exemplo+99'))
    ).json()
    expect(data).toEqual([
      expect.objectContaining({
        nome: 'Visitante Exemplo 99',
        telefone: '11980000003',
        possivelDuplicata: true
      })
    ])
  })
})

describe('change requests through the BFF over the mock — criterion 67', () => {
  const requestsOf = (query: string) =>
    listRequests(new NextRequest(`http://localhost/api/requests?${query}`))
  const postTo = (body: unknown) =>
    new Request('http://localhost/api/requests', {
      method: 'POST',
      body: JSON.stringify(body)
    })
  const contextOf = (id: string) => ({ params: Promise.resolve({ id }) })
  const detailOf = (id: string) =>
    getRequest(new Request('http://localhost'), contextOf(id))

  it('CR67 the summary reads as { data } of the §7 shape', async () => {
    routeFetchToMock()

    const res = await requestsSummary()

    expect(res.status).toBe(200)
    expect((await res.json()).data).toMatchObject({
      total: 10,
      dePerfil: 8,
      deGc: 2,
      maisAntigaHaDias: 9,
      aprovaveisEmLote: 9,
      primeiras: [{}, {}, {}]
    })
  })

  it.each([
    ['pending', 10],
    ['decided', 17]
  ])(
    'CR67 the whole %s list reads as { data, total, page }',
    async (status, total) => {
      routeFetchToMock()

      const res = await requestsOf(`status=${status}&limit=100`)
      const body = await res.json()

      expect(res.status).toBe(200)
      expect(body.data).toHaveLength(total)
      expect(body).toMatchObject({ total, page: 1 })
      expect(
        body.data.every(
          (item: { decisao: unknown }) =>
            (item.decisao !== null) === (status === 'decided')
        )
      ).toBe(true)
    }
  )

  it('CR67 every request of the seed opens in the detail; an unknown one is 204', async () => {
    const { db } = routeFetchToMock()

    for (const { idSolicitacao } of db.solicitacoes) {
      const res = await detailOf(idSolicitacao)
      expect(res.status).toBe(200)
      expect((await res.json()).data).toMatchObject({
        idSolicitacao,
        origem: 'app'
      })
    }
    expect((await detailOf('nao-existe')).status).toBe(204)
  })

  it('CR67 a partial decision reads the decided request, and then the 409', async () => {
    routeFetchToMock()
    const body = {
      camposAprovados: ['telefone', 'endereco'],
      camposRecusados: ['dataNascimento'],
      motivo: 'O dado informado não existe'
    }

    const first = await decideRequest(postTo(body), contextOf('sol-03'))
    const second = await decideRequest(postTo(body), contextOf('sol-03'))

    expect(first.status).toBe(200)
    expect((await first.json()).data.decisao).toMatchObject({
      resultado: 'parcial',
      camposAprovados: ['telefone', 'endereco'],
      motivo: 'O dado informado não existe'
    })
    expect(second.status).toBe(409)
    expect(await second.json()).toEqual({
      error: 'SolicitacaoJaDecididaException',
      message: 'Esta solicitação já foi decidida.'
    })
  })

  it('CR67 the bulk approval reads as { data: { aprovadas, falhas } }', async () => {
    routeFetchToMock()

    const res = await approveRequests(
      postTo({ idsSolicitacao: ['sol-01', 'sol-03'] })
    )

    expect(res.status).toBe(200)
    expect((await res.json()).data).toEqual({
      aprovadas: ['sol-01'],
      falhas: [
        {
          idSolicitacao: 'sol-03',
          mensagem: 'Pedidos de vários campos são revisados um a um.'
        }
      ]
    })
  })
})

describe('the settings routes read every mock answer', () => {
  const send = (method: string, body?: unknown) =>
    new Request('http://localhost/api/settings', {
      method,
      body: body === undefined ? undefined : JSON.stringify(body)
    })
  const withId = (id: string) => ({ params: Promise.resolve({ id }) })

  beforeEach(async () => {
    const login = handle(
      createSeed(),
      request('POST', '/auth/login', {
        body: { email: 'a@example.test', senha: 'x' }
      })
    )
    const session = login && (await readBackendSession(toResponse(login)))
    if (!session) throw new Error('no mock session')
    mockCookies = createCookieStore({
      [SESSION_COOKIE]: await sealSession({ ...session, rememberMe: false })
    })
    routeFetchToMock()
  })

  it('ST61 profile and password', async () => {
    const mine = await getMyProfile()
    expect(mine.status).toBe(200)
    const { data } = await mine.json()

    const saved = await updateMyProfile(
      send('PATCH', { ...data, name: 'Admin Novo Exemplo' })
    )
    await expect(saved.json()).resolves.toEqual({
      data: { ...data, name: 'Admin Novo Exemplo' }
    })
    const changed = await changePassword(
      send('POST', { currentPassword: 'atual', newPassword: 'nova-fake-1' })
    )
    expect(changed.status).toBe(204)
    expect((await getMyProfile()).status).toBe(200)
  })

  it('ST61 users: list, edit and deactivate', async () => {
    const { data } = await (await listUsers()).json()
    expect(data.users).toHaveLength(6)
    expect(data.invites).toHaveLength(2)

    const edited = await updateUser(
      send('PUT', { roles: ['mentor'], groupIds: ['gc-2'] }),
      withId('usuario-secretaria')
    )
    await expect(edited.json()).resolves.toMatchObject({
      data: { roles: ['mentor'], groupIds: ['gc-2'] }
    })
    const removed = await deactivateUser(
      send('DELETE'),
      withId('usuario-secretaria')
    )
    expect(removed.status).toBe(200)
  })

  it('ST61 invites: create, resend and revoke', async () => {
    const created = await createInvite(
      send('POST', { email: 'novo@example.test', roles: ['admin'] })
    )
    expect(created.status).toBe(201)
    const { data } = await created.json()

    const sent = await resendInvite(send('POST'), withId(data.id))
    await expect(sent.json()).resolves.toEqual({ data })
    expect((await revokeInvite(send('DELETE'), withId(data.id))).status).toBe(
      200
    )
    expect((await revokeInvite(send('DELETE'), withId(data.id))).status).toBe(
      204
    )
  })
})

describe('the access pages and actions read every mock answer', () => {
  beforeEach(() => {
    routeFetchToMock()
  })

  it('SI30 the invite of the seed opens with its e-mail and roles', async () => {
    await expect(readInviteLink('convite-pendente')).resolves.toEqual({
      kind: 'valid',
      email: 'convite-pendente@example.test',
      name: '',
      roles: ['secretaria']
    })
  })

  it.each([
    ['convite-expirado', 'expired'],
    ['convite-usado', 'used'],
    ['convite-cancelado', 'cancelled'],
    ['outro', 'invalid']
  ])('SI31 SI32 SI33 SI34 %s reads as %s', async (token, problem) => {
    await expect(readInviteLink(token)).resolves.toEqual({
      kind: 'problem',
      problem
    })
  })

  it.each([
    ['senha-valida', { kind: 'valid' }],
    ['senha-expirada', { kind: 'problem', problem: 'expired' }],
    ['senha-usada', { kind: 'problem', problem: 'used' }],
    ['outro', { kind: 'problem', problem: 'invalid' }]
  ])('SI22 the password link %s reads as %o', async (token, link) => {
    await expect(readResetLink(token)).resolves.toEqual(link)
  })

  it('SI30 accepting the invite of the mock signs in', async () => {
    mockCookies = createCookieStore()

    await expect(
      createAccess({
        token: 'convite-pendente',
        name: 'Pessoa Exemplo',
        password: 'senhaFake123'
      })
    ).rejects.toThrow('NEXT_REDIRECT')
    expect(mockCookies.writes.map(({ name }) => name)).toEqual([SESSION_COOKIE])
  })
})
