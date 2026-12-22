import { createAccess, requestPasswordReset, resetPassword } from './access'
import { SESSION_COOKIE } from '~/lib/server/session'
import { json, mockBackend, refreshed } from '~/test/backend'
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

jest.mock('next/navigation', () => ({
  redirect: (url: string) => {
    throw new Error(`NEXT_REDIRECT ${url}`)
  }
}))

const RESET = { token: 'token-fake', password: 'senhaFake123' }
const ACCESS = { ...RESET, name: 'Pessoa Exemplo' }

const unreachable = () => {
  throw new TypeError('fetch failed')
}
const refusal = (status: number, error: string) => () =>
  json({ error, message: `Mensagem de ${error}` }, status)

beforeEach(async () => {
  mockCookies = createCookieStore({
    [SESSION_COOKIE]: await sealSession({
      accessToken: 'access-de-outra-pessoa',
      accessTokenExpiraEm: minutesFromNow(15),
      refreshToken: 'refresh-de-outra-pessoa',
      rememberMe: true
    })
  })
})

afterEach(() => jest.restoreAllMocks())

describe('requestPasswordReset', () => {
  it('SI16 and SI17 answers the same for any e-mail, never the link', async () => {
    const { callsTo } = mockBackend({
      '/auth/recuperacao-senha': [
        () => json({ data: { link: 'https://example.test/?token=x' } }, 202),
        () => json({}, 202)
      ]
    })

    const known = await requestPasswordReset('pessoa@example.test')
    const unknown = await requestPasswordReset('ninguem@example.test')

    expect(known).toEqual({ kind: 'sent' })
    expect(unknown).toEqual(known)
    expect(
      callsTo('/auth/recuperacao-senha').map(([, init]) => init?.body)
    ).toEqual([
      JSON.stringify({ email: 'pessoa@example.test' }),
      JSON.stringify({ email: 'ninguem@example.test' })
    ])
  })

  it.each([() => json({}, 500), unreachable])(
    'SI19 a failed request is unavailable',
    async answer => {
      mockBackend({ '/auth/recuperacao-senha': [answer] })

      await expect(
        requestPasswordReset('pessoa@example.test')
      ).resolves.toEqual({ kind: 'unavailable' })
    }
  )
})

describe('resetPassword', () => {
  it('SI21 saves, ends this session and goes to the login', async () => {
    const { callsTo } = mockBackend({
      '/auth/redefinir-senha': [() => json({})]
    })

    await expect(resetPassword(RESET)).rejects.toThrow(
      'NEXT_REDIRECT /login?password=changed'
    )

    const [call] = callsTo('/auth/redefinir-senha')
    expect(JSON.parse(String(call?.[1]?.body))).toEqual({
      token: 'token-fake',
      senha: 'senhaFake123'
    })
    expect(mockCookies.lastWrite()?.options.maxAge).toBe(0)
  })

  it.each([
    [410, 'TokenExpiradoException', { kind: 'problem', problem: 'expired' }],
    [409, 'TokenJaUtilizadoException', { kind: 'problem', problem: 'used' }],
    [422, 'TokenInvalidoException', { kind: 'problem', problem: 'invalid' }],
    [500, 'Error', { kind: 'unavailable' }]
  ])('SI22 a %i %s keeps the session', async (status, error, failure) => {
    mockBackend({ '/auth/redefinir-senha': [refusal(status, error)] })

    await expect(resetPassword(RESET)).resolves.toEqual(failure)
    expect(mockCookies.writes).toHaveLength(0)
  })

  it('SI38 a weak password brings the backend message', async () => {
    mockBackend({
      '/auth/redefinir-senha': [refusal(422, 'SenhaFracaException')]
    })

    await expect(resetPassword(RESET)).resolves.toEqual({
      kind: 'password',
      message: 'Mensagem de SenhaFracaException'
    })
  })

  it('SI40 a backend out of reach is unavailable', async () => {
    mockBackend({ '/auth/redefinir-senha': [unreachable] })

    await expect(resetPassword(RESET)).resolves.toEqual({ kind: 'unavailable' })
  })
})

describe('createAccess', () => {
  it('SI30 and SI6 signs in over the other session, until the browser closes', async () => {
    const { callsTo } = mockBackend({
      '/auth/ativar-conta': [() => refreshed('convite')]
    })

    await expect(createAccess(ACCESS)).rejects.toThrow('NEXT_REDIRECT /home')

    const [call] = callsTo('/auth/ativar-conta')
    expect(JSON.parse(String(call?.[1]?.body))).toEqual({
      token: 'token-fake',
      senha: 'senhaFake123',
      nome: 'Pessoa Exemplo'
    })
    const write = mockCookies.lastWrite()
    expect(write?.options.maxAge).toBeUndefined()
    await expect(unsealSession(write?.value ?? '')).resolves.toMatchObject({
      accessToken: 'access-convite',
      refreshToken: 'refresh-convite',
      rememberMe: false
    })
  })

  it.each([
    [410, 'TokenExpiradoException', { kind: 'problem', problem: 'expired' }],
    [409, 'TokenJaUtilizadoException', { kind: 'problem', problem: 'used' }],
    [
      410,
      'ConviteCanceladoException',
      { kind: 'problem', problem: 'cancelled' }
    ],
    [422, 'TokenInvalidoException', { kind: 'problem', problem: 'invalid' }],
    [
      422,
      'SenhaFracaException',
      { kind: 'password', message: 'Mensagem de SenhaFracaException' }
    ],
    [
      409,
      'CredencialJaAtivadaException',
      {
        kind: 'refused',
        message: 'Mensagem de CredencialJaAtivadaException'
      }
    ],
    [500, 'Error', { kind: 'unavailable' }]
  ])('SI35 SI36 SI38 a %i %s', async (status, error, failure) => {
    mockBackend({ '/auth/ativar-conta': [refusal(status, error)] })

    await expect(createAccess(ACCESS)).resolves.toEqual(failure)
    expect(mockCookies.writes).toHaveLength(0)
  })

  it.each([
    ['SI44 a 200 without a session', () => json({ data: {} })],
    ['SI40 a backend out of reach', unreachable]
  ])('%s is unavailable', async (_name, answer) => {
    mockBackend({ '/auth/ativar-conta': [answer] })

    await expect(createAccess(ACCESS)).resolves.toEqual({ kind: 'unavailable' })
    expect(mockCookies.writes).toHaveLength(0)
  })
})
