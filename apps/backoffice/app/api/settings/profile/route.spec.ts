import { GET, PATCH } from './route'
import { json, mockBackend } from '~/test/backend'
import { signedInStore } from '~/test/routeSession'
import type { FakeCookieStore } from '~/test/session'

let mockCookies: FakeCookieStore

jest.mock('next/headers', () => ({
  cookies: async () => mockCookies.store
}))

const RAW = {
  id: 'pessoa-exemplo-1',
  nome: 'Pessoa Exemplo 1',
  email: 'pessoa1@example.test',
  telefone: '11900000001'
}
const PROFILE = {
  name: 'Pessoa Exemplo 1',
  phone: '11900000001',
  email: 'pessoa1@example.test'
}

const patch = (body: unknown) =>
  PATCH(
    new Request('http://localhost/api/settings/profile', {
      method: 'PATCH',
      body: JSON.stringify(body)
    })
  )

beforeEach(async () => {
  mockCookies = await signedInStore()
})
afterEach(() => jest.restoreAllMocks())

describe('/api/settings/profile', () => {
  it('ST8 GET answers only the three fields of the form', async () => {
    mockBackend({ '/perfil': [() => json({ data: RAW })] })

    const res = await GET()

    expect(res.status).toBe(200)
    await expect(res.json()).resolves.toEqual({ data: PROFILE })
  })

  it('ST12 PATCH sends the contract names and answers the saved profile', async () => {
    const { callsTo } = mockBackend({
      '/admin/perfil': [() => json({ data: RAW })]
    })

    const res = await patch(PROFILE)

    expect(res.status).toBe(200)
    await expect(res.json()).resolves.toEqual({ data: PROFILE })
    const [, init] = callsTo('/admin/perfil')[0] ?? []
    expect(init?.method).toBe('PATCH')
    expect(JSON.parse(String(init?.body))).toEqual({
      nome: PROFILE.name,
      telefone: PROFILE.phone,
      email: PROFILE.email
    })
  })

  it('ST13 PATCH passes the 409 with its code and message', async () => {
    const taken = {
      error: 'EmailEmUsoException',
      message: 'Este e-mail já está em uso.'
    }
    mockBackend({ '/admin/perfil': [() => json(taken, 409)] })

    const res = await patch(PROFILE)

    expect(res.status).toBe(409)
    await expect(res.json()).resolves.toMatchObject(taken)
  })

  it.each([null, {}, { ...PROFILE, phone: 11 }, [PROFILE]])(
    'ST11 PATCH answers 400 to %j without calling the backend',
    async body => {
      const { fetchSpy } = mockBackend({})

      expect((await patch(body)).status).toBe(400)
      expect(fetchSpy).not.toHaveBeenCalled()
    }
  )

  it.each([{}, { data: null }, { data: { ...RAW, telefone: null } }])(
    'ST61 a body off contract is a 502: %j',
    async body => {
      mockBackend({
        '/perfil': [() => json(body)],
        '/admin/perfil': [() => json(body)]
      })

      for (const res of [await GET(), await patch(PROFILE)]) {
        expect(res.status).toBe(502)
        await expect(res.json()).resolves.toMatchObject({
          message: 'Algo deu errado. Tente novamente em instantes.'
        })
      }
    }
  )
})
