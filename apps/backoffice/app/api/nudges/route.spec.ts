import { POST } from './route'
import { authorizationOf, json, mockBackend } from '~/test/backend'
import { signedInStore } from '~/test/routeSession'
import type { FakeCookieStore } from '~/test/session'

let mockCookies: FakeCookieStore

jest.mock('next/headers', () => ({
  cookies: async () => mockCookies.store
}))

const PATH = '/admin/cobrancas'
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
  it('C22 sends idRelatorio and mensagem with the session bearer; 201 → 201', async () => {
    const created = { idCobranca: 'cob-fake-1', deepLink: 'ibfcapp://x' }
    const { callsTo } = mockBackend({
      [PATH]: [() => json({ data: created }, 201)]
    })

    const res = await POST(
      request({ reportId: 'rel-fake-1', message: 'Oi, Fulano!' })
    )

    const init = callsTo(PATH)[0][1]
    expect(init?.method).toBe('POST')
    expect(authorizationOf(init)).toBe('Bearer access-fake')
    expect(JSON.parse(String(init?.body))).toEqual({
      idRelatorio: 'rel-fake-1',
      mensagem: 'Oi, Fulano!'
    })
    expect(res.status).toBe(201)
    await expect(res.json()).resolves.toEqual({ data: created })
  })

  it('C22 answers 204 when the report is gone', async () => {
    mockBackend({ [PATH]: [() => new Response(null, { status: 204 })] })

    const res = await POST(request({ reportId: 'rel-fake-1', message: 'Oi' }))

    expect(res.status).toBe(204)
  })

  it('C22 relays a 400 with its body', async () => {
    const body = {
      error: 'BusinessException',
      message: 'Relatório já entregue não pode ser cobrado'
    }
    mockBackend({ [PATH]: [() => json(body, 400)] })

    const res = await POST(request({ reportId: 'rel-fake-1', message: 'Oi' }))

    expect(res.status).toBe(400)
    await expect(res.json()).resolves.toEqual(body)
  })
})

describe('POST /api/nudges — C23: body validation', () => {
  it.each([
    ['no reportId', { message: 'Oi' }],
    ['an empty reportId', { reportId: '', message: 'Oi' }],
    ['a blank reportId', { reportId: ' ', message: 'Oi' }],
    ['an empty message', { reportId: 'rel-fake-1', message: '' }],
    ['a blank message', { reportId: 'rel-fake-1', message: '   ' }],
    [
      'a 281-character message',
      { reportId: 'rel-fake-1', message: 'a'.repeat(281) }
    ],
    ['no body', null]
  ])(
    'C23 answers 400 without calling the backend for %s',
    async (_case, body) => {
      const { fetchSpy } = mockBackend({})

      const res = await POST(request(body))

      expect(res.status).toBe(400)
      expect(fetchSpy).not.toHaveBeenCalled()
    }
  )

  it('C23 accepts exactly 280 characters', async () => {
    const { callsTo } = mockBackend({ [PATH]: [() => json({ data: {} }, 201)] })

    const res = await POST(
      request({ reportId: 'rel-fake-1', message: 'a'.repeat(280) })
    )

    expect(res.status).toBe(201)
    expect(callsTo(PATH)).toHaveLength(1)
  })
})
