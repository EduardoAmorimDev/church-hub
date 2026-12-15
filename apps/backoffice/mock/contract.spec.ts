import { NextRequest } from 'next/server'
import { GET as lateGroups } from '~/app/api/home/late-groups/route'
import {
  GET as listMembers,
  POST as createMember
} from '~/app/api/members/route'
import { GET as getMember } from '~/app/api/members/[id]/route'
import { POST as sendNudge } from '~/app/api/nudges/route'
import { GET as profile } from '~/app/api/profile/route'
import { readBackendSession } from '~/lib/server/backend'
import { SESSION_COOKIE } from '~/lib/server/session'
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

    expect(await res.json()).toEqual({ name: 'Admin Exemplo', role: 'admin' })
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

  it('C19 /api/home/late-groups reads 5 of 8 and four late groups in order', async () => {
    routeFetchToMock()

    const res = await lateGroups()

    expect(res.status).toBe(200)
    const { data } = await res.json()
    expect(data.kpis).toEqual({ gcsEntregues: 5, totalGcs: 8 })
    expect(
      data.groups.map(
        (group: {
          groupId: string
          lateDays: number
          reportCount: number
          reportId: string | null
        }) => [group.groupId, group.lateDays, group.reportCount, group.reportId]
      )
    ).toEqual([
      ['gc-5', 24, 1, null],
      ['gc-1', 17, 3, 'rel-gc-1-w2'],
      ['gc-4', 9, 1, 'rel-gc-4-w1'],
      ['gc-2', 1, 1, 'rel-gc-2-w0']
    ])
  })

  it('C20 /api/nudges relays the mock cobrança as 201', async () => {
    routeFetchToMock()

    const res = await sendNudge(
      new Request('http://localhost/api/nudges', {
        method: 'POST',
        body: JSON.stringify({ reportId: 'rel-gc-1-w2', message: 'Mensagem' })
      })
    )

    expect(res.status).toBe(201)
    expect((await res.json()).data.idCobranca).toBe('cobranca-1')
  })
})
