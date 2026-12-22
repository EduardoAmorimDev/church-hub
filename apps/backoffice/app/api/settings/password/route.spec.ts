import { POST } from './route'
import { SESSION_COOKIE } from '~/lib/server/session'
import { json, mockBackend } from '~/test/backend'
import {
  createCookieStore,
  minutesFromNow,
  sealSession,
  unsealSession,
  type FakeCookieStore
} from '~/test/session'

let mockCookies: FakeCookieStore

jest.mock('next/headers', () => ({
  cookies: async () => mockCookies.store
}))

const PATH = '/admin/perfil/senha'
const INPUT = { currentPassword: 'atual-fake-1', newPassword: 'nova-fake-2' }

const RENEWED = {
  accessToken: 'access-novo-fake',
  accessTokenExpiraEm: minutesFromNow(15),
  refreshToken: 'refresh-novo-fake'
}

const post = (body: unknown) =>
  POST(
    new Request('http://localhost/api/settings/password', {
      method: 'POST',
      body: JSON.stringify(body)
    })
  )

const sealed = () => String(mockCookies.store.get(SESSION_COOKIE)?.value)

const signedIn = async (rememberMe: boolean) =>
  createCookieStore({
    [SESSION_COOKIE]: await sealSession({
      accessToken: 'access-fake',
      accessTokenExpiraEm: minutesFromNow(15),
      refreshToken: 'refresh-fake',
      rememberMe
    })
  })

beforeEach(async () => {
  mockCookies = await signedIn(false)
})
afterEach(() => jest.restoreAllMocks())

describe('POST /api/settings/password', () => {
  it.each([true, false])(
    'ST19 keeps this session with the new tokens (rememberMe %s)',
    async rememberMe => {
      mockCookies = await signedIn(rememberMe)
      mockBackend({ [PATH]: [() => json({ data: RENEWED })] })

      const res = await post(INPUT)

      expect(res.status).toBe(204)
      await expect(unsealSession(sealed())).resolves.toEqual({
        ...RENEWED,
        rememberMe
      })
    }
  )

  it('ST21 the passwords travel only in the body, and come back nowhere', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined)
    const error = jest
      .spyOn(console, 'error')
      .mockImplementation(() => undefined)
    const { fetchSpy } = mockBackend({
      [PATH]: [
        () =>
          json(
            { error: 'SenhaAtualIncorretaException', message: 'Não confere.' },
            422
          )
      ]
    })

    const res = await post(INPUT)

    const [url, init] = fetchSpy.mock.calls[0] ?? []
    expect(String(url)).not.toMatch(/fake-[12]/)
    expect(JSON.parse(String(init?.body))).toEqual({
      senhaAtual: INPUT.currentPassword,
      novaSenha: INPUT.newPassword
    })
    expect(await res.text()).not.toMatch(/fake-[12]/)
    expect(warn).not.toHaveBeenCalled()
    expect(error).not.toHaveBeenCalled()
  })

  it.each([
    [422, 'SenhaAtualIncorretaException'],
    [422, 'SenhaFracaException'],
    [423, 'CredencialBloqueadaException']
  ])('ST18 passes a %i %s and keeps the session', async (status, code) => {
    const before = sealed()
    mockBackend({
      [PATH]: [() => json({ error: code, message: 'Recusada.' }, status)]
    })

    const res = await post(INPUT)

    expect(res.status).toBe(status)
    await expect(res.json()).resolves.toMatchObject({
      error: code,
      message: 'Recusada.'
    })
    expect(sealed()).toBe(before)
  })

  it.each([null, {}, { ...INPUT, newPassword: '' }, { currentPassword: 'x' }])(
    'ST17 answers 400 to %j without calling the backend',
    async body => {
      const { fetchSpy } = mockBackend({})

      expect((await post(body)).status).toBe(400)
      expect(fetchSpy).not.toHaveBeenCalled()
    }
  )

  it('ST61 an answer without a session is a 502 and keeps the cookie', async () => {
    const before = sealed()
    mockBackend({ [PATH]: [() => json({ data: {} })] })

    expect((await post(INPUT)).status).toBe(502)
    expect(sealed()).toBe(before)
  })
})
