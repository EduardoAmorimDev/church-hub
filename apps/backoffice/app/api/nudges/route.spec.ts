import { POST } from './route'
import { authorizationOf, json, mockBackend } from '~/test/backend'
import { signedInStore } from '~/test/routeSession'
import type { FakeCookieStore } from '~/test/session'

let mockCookies: FakeCookieStore

jest.mock('next/headers', () => ({
  cookies: async () => mockCookies.store
}))

const PATH = '/admin/cobrancas'
const IDS = ['lider-fake-1', 'lider-fake-2']
const VALID = { groupId: 'gc-fake-1', message: 'Oi', recipientIds: IDS }
const request = (body: unknown) =>
  new Request('http://localhost/api/nudges', {
    method: 'POST',
    body: JSON.stringify(body)
  })

beforeEach(async () => {
  mockCookies = await signedInStore()
})

afterEach(() => {
  jest.restoreAllMocks()
})

describe('POST /api/nudges — C22: relays to POST /admin/cobrancas', () => {
  it('N9b sends the GC, the message and the recipients with the session bearer; 201 → 201', async () => {
    const created = { idCobranca: 'cob-fake-1', deepLink: 'ibfcapp://x' }
    const { callsTo } = mockBackend({
      [PATH]: [() => json({ data: created }, 201)]
    })

    const res = await POST(
      request({
        groupId: 'gc-fake-1',
        message: 'Oi, Fulano!',
        recipientIds: IDS
      })
    )

    const init = callsTo(PATH)[0][1]
    expect(init?.method).toBe('POST')
    expect(authorizationOf(init)).toBe('Bearer access-fake')
    expect(JSON.parse(String(init?.body))).toEqual({
      idGrupoCrescimento: 'gc-fake-1',
      mensagem: 'Oi, Fulano!',
      idsDestinatarios: IDS
    })
    expect(res.status).toBe(201)
    await expect(res.json()).resolves.toEqual({ data: created })
  })

  it('C22 answers 204 when the GC is gone', async () => {
    mockBackend({ [PATH]: [() => new Response(null, { status: 204 })] })

    const res = await POST(request(VALID))

    expect(res.status).toBe(204)
  })

  it('C22 relays a 400 with its body', async () => {
    const body = {
      error: 'CobrancaException',
      message: 'Este GC não tem relatório atrasado'
    }
    mockBackend({ [PATH]: [() => json(body, 400)] })

    const res = await POST(request(VALID))

    expect(res.status).toBe(400)
    await expect(res.json()).resolves.toEqual(body)
  })
})

describe('POST /api/nudges — C23: body validation', () => {
  it.each([
    ['no groupId', { message: 'Oi', recipientIds: IDS }],
    ['a blank groupId', { ...VALID, groupId: ' ' }],
    ['no recipients', { groupId: 'gc-fake-1', message: 'Oi' }],
    ['an empty list of recipients', { ...VALID, recipientIds: [] }],
    ['a blank recipient', { ...VALID, recipientIds: ['lider-fake-1', ' '] }],
    ['a recipient that is not text', { ...VALID, recipientIds: [1] }],
    ['an empty message', { ...VALID, message: '' }],
    ['a blank message', { ...VALID, message: '   ' }],
    ['a 281-character message', { ...VALID, message: 'a'.repeat(281) }],
    ['no body', null]
  ])(
    'N10 answers 400 without calling the backend for %s',
    async (_case, body) => {
      const { fetchSpy } = mockBackend({})

      const res = await POST(request(body))

      expect(res.status).toBe(400)
      expect(fetchSpy).not.toHaveBeenCalled()
    }
  )

  it('N10 accepts exactly 280 characters', async () => {
    const { callsTo } = mockBackend({
      [PATH]: [() => json({ data: { idCobranca: 'cob-fake-1' } }, 201)]
    })

    const res = await POST(request({ ...VALID, message: 'a'.repeat(280) }))

    expect(res.status).toBe(201)
    expect(callsTo(PATH)).toHaveLength(1)
  })
})

describe('POST /api/nudges — an answer off contract', () => {
  it.each([
    ['no data', {}],
    ['no idCobranca', { data: {} }],
    ['a blank idCobranca', { data: { idCobranca: '' } }],
    ['a list', { data: [] }]
  ])('answers 502 with the generic message for %s', async (_case, body) => {
    mockBackend({ [PATH]: [() => json(body, 201)] })

    const res = await POST(request(VALID))

    expect(res.status).toBe(502)
    await expect(res.json()).resolves.toEqual({
      message: 'Algo deu errado. Tente novamente em instantes.'
    })
  })
})
