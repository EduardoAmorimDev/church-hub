import { GET } from './route'
import { json, mockBackend } from '~/test/backend'
import { signedInStore } from '~/test/routeSession'
import { createCookieStore, type FakeCookieStore } from '~/test/session'

let mockCookies: FakeCookieStore

jest.mock('next/headers', () => ({
  cookies: async () => mockCookies.store
}))

beforeEach(async () => {
  mockCookies = await signedInStore()
})

afterEach(() => jest.restoreAllMocks())

describe('GET /api/groups', () => {
  it('relays the active groups as { data }', async () => {
    const groups = [{ id: 'gc-1', nome: 'GC Exemplo 1', rede: null }]
    mockBackend({ '/admin/grupos-crescimento': [() => json({ data: groups })] })

    const res = await GET()

    expect(res.status).toBe(200)
    await expect(res.json()).resolves.toEqual({ data: groups })
  })

  it('answers 401 without a session and never calls the backend', async () => {
    mockCookies = createCookieStore()
    const { fetchSpy } = mockBackend({})

    const res = await GET()

    expect(res.status).toBe(401)
    expect(fetchSpy).not.toHaveBeenCalled()
  })
})
