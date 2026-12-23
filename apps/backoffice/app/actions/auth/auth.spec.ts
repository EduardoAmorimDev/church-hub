import { login, logout } from './auth'
import { SESSION_COOKIE } from '~/lib/server/session'
import { authorizationOf, json, mockBackend, refreshed } from '~/test/backend'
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

const CREDENTIALS = { email: 'admin@example.test', password: 'SenhaFake123' }

function loginOk() {
  return json({
    data: {
      accessToken: 'access-fake-login',
      accessTokenExpiraEm: minutesFromNow(15),
      refreshToken: 'refresh-fake-login'
    }
  })
}

beforeEach(() => {
  mockCookies = createCookieStore()
})

afterEach(() => {
  jest.restoreAllMocks()
})

describe('login — C1: valid credentials → sealed cookie + /home', () => {
  it('C1 stores the three tokens in church_session and redirects to /home', async () => {
    const { callsTo } = mockBackend({ '/auth/login': [loginOk] })

    await expect(login(CREDENTIALS)).rejects.toThrow('NEXT_REDIRECT /home')

    expect(JSON.parse(String(callsTo('/auth/login')[0][1]?.body))).toEqual({
      email: CREDENTIALS.email,
      senha: CREDENTIALS.password
    })
    expect(mockCookies.writes.map(w => w.name)).toEqual(['church_session'])
    const write = mockCookies.writes[0]
    expect(write?.options).toMatchObject({
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      secure: false
    })
    await expect(unsealSession(write?.value ?? '')).resolves.toEqual({
      accessToken: 'access-fake-login',
      accessTokenExpiraEm: expect.any(String),
      refreshToken: 'refresh-fake-login',
      rememberMe: false
    })
  })

  it('marks the cookie Secure when NODE_ENV is production', async () => {
    jest.replaceProperty(process, 'env', {
      ...process.env,
      NODE_ENV: 'production'
    })
    mockBackend({ '/auth/login': [loginOk] })

    await expect(login(CREDENTIALS)).rejects.toThrow('NEXT_REDIRECT /home')

    expect(mockCookies.writes[0]?.options.secure).toBe(true)
  })

  it('deletes the legacy /api/auth cookies', async () => {
    mockBackend({ '/auth/login': [loginOk] })

    await expect(login(CREDENTIALS)).rejects.toThrow('NEXT_REDIRECT /home')

    expect(mockCookies.deletes).toEqual([
      { name: 'refreshToken', path: '/api/auth' },
      { name: 'rememberMe', path: '/api/auth' }
    ])
  })
})

describe('login — C2: no token reaches the browser', () => {
  it('returns no value on success and the cookie holds no plain token', async () => {
    mockBackend({ '/auth/login': [loginOk] })

    const outcome = await login(CREDENTIALS).then(
      value => ({ value }),
      (error: Error) => ({ error: error.message })
    )

    expect(outcome).toEqual({ error: 'NEXT_REDIRECT /home' })
    const sealed = mockCookies.lastWrite()?.value ?? ''
    expect(sealed).not.toContain('access-fake-login')
    expect(sealed).not.toContain('refresh-fake-login')
  })
})

describe('login — SI6: the session ends with the browser', () => {
  it('SI6 writes neither Max-Age nor Expires', async () => {
    mockBackend({ '/auth/login': [loginOk] })

    await login(CREDENTIALS).catch(() => undefined)

    const options = mockCookies.lastWrite()?.options
    expect(options).toBeDefined()
    expect(options?.maxAge).toBeUndefined()
    expect(options?.expires).toBeUndefined()
  })
})

describe('login — SI5, SI23 and SI25: where it lands', () => {
  it.each([
    ['SI5 without a kept page', undefined, '/home'],
    ['SI23 back to the page', '/members', '/members'],
    ['SI23 without its query', '/members?q=exemplo', '/members'],
    ['SI25 never on another site', '//example.test/x', '/home'],
    ['SI25 never on an access page', '/invite', '/home']
  ])('%s', async (_name, from, target) => {
    mockBackend({ '/auth/login': [loginOk] })

    await expect(login({ ...CREDENTIALS, from })).rejects.toThrow(
      new Error(`NEXT_REDIRECT ${target}`)
    )
  })
})

describe('login — SI7 to SI13: each refusal', () => {
  const until = () => minutesFromNow(15)

  it.each([
    ['SI7 a 401', () => json({ message: 'x' }, 401), false],
    ['SI7 with 2 left', () => json({ tentativasRestantes: 2 }, 401), false],
    ['SI8 with 1 left', () => json({ tentativasRestantes: 1 }, 401), true]
  ])('%s is a wrong credential', async (_name, answer, lastAttempt) => {
    mockBackend({ '/auth/login': [answer] })

    await expect(login(CREDENTIALS)).resolves.toEqual({
      kind: 'credentials',
      lastAttempt
    })
    expect(mockCookies.writes).toHaveLength(0)
  })

  it('SI9 a 423 says until when', async () => {
    const bloqueadoAte = until()
    mockBackend({ '/auth/login': [() => json({ bloqueadoAte }, 423)] })

    const failure = await login(CREDENTIALS)

    expect(failure).toEqual({
      kind: 'blocked',
      until: bloqueadoAte,
      waitMs: expect.any(Number)
    })
    const waitMs = failure.kind === 'blocked' ? failure.waitMs : 0
    expect(waitMs).toBeGreaterThan(14 * 60_000)
    expect(waitMs).toBeLessThanOrEqual(15 * 60_000)
  })

  it.each([undefined, 'ontem', 15, minutesFromNow(-1)])(
    'SI11 a 423 with bloqueadoAte %p has no hour',
    async bloqueadoAte => {
      mockBackend({ '/auth/login': [() => json({ bloqueadoAte }, 423)] })

      await expect(login(CREDENTIALS)).resolves.toEqual({
        kind: 'blocked',
        until: null,
        waitMs: 0
      })
    }
  )

  it.each([
    ['a 500', () => json({ message: 'detalhe interno' }, 500)],
    ['a 200 off contract', () => json({ data: { accessToken: 'a' } })],
    [
      'a backend out of reach',
      () => {
        throw new TypeError('fetch failed')
      }
    ]
  ])('SI13 %s is unavailable, without a cookie', async (_name, answer) => {
    mockBackend({ '/auth/login': [answer] })

    await expect(login(CREDENTIALS)).resolves.toEqual({ kind: 'unavailable' })
    expect(mockCookies.writes).toHaveLength(0)
  })
})

async function signedIn() {
  mockCookies = createCookieStore({
    [SESSION_COOKIE]: await sealSession({
      accessToken: 'access-fake-logout',
      accessTokenExpiraEm: minutesFromNow(15),
      refreshToken: 'refresh-fake-logout',
      rememberMe: true
    })
  })
}

describe('logout — C8: revokes, destroys and redirects', () => {
  it('posts the refresh token with the bearer, clears the cookie, goes to /login', async () => {
    await signedIn()
    const { callsTo } = mockBackend({ '/auth/logout': [() => json({})] })

    await expect(logout()).rejects.toThrow('NEXT_REDIRECT /login')

    const [call] = callsTo('/auth/logout')
    expect(call[1]?.method).toBe('POST')
    expect(JSON.parse(String(call[1]?.body))).toEqual({
      refreshToken: 'refresh-fake-logout'
    })
    expect(authorizationOf(call[1])).toBe('Bearer access-fake-logout')
    expect(mockCookies.lastWrite()?.options.maxAge).toBe(0)
  })
})

describe('logout — C9: backend failure does not keep the session', () => {
  it('still clears the cookie and redirects when the backend call rejects', async () => {
    await signedIn()
    mockBackend({
      '/auth/logout': [
        () => {
          throw new TypeError('fetch failed')
        }
      ]
    })

    await expect(logout()).rejects.toThrow('NEXT_REDIRECT /login')
    expect(mockCookies.lastWrite()?.options.maxAge).toBe(0)
  })

  it('still clears the cookie and redirects when the backend answers 500', async () => {
    await signedIn()
    const { callsTo } = mockBackend({
      '/auth/logout': [() => json({ message: 'Algo deu errado.' }, 500)]
    })

    await expect(logout()).rejects.toThrow('NEXT_REDIRECT /login')
    expect(callsTo('/auth/logout')).toHaveLength(1)
    expect(mockCookies.lastWrite()?.options.maxAge).toBe(0)
  })
})

describe('logout — C10: no session', () => {
  it('redirects to /login without calling the backend', async () => {
    const { fetchSpy } = mockBackend({})

    await expect(logout()).rejects.toThrow('NEXT_REDIRECT /login')
    expect(fetchSpy).not.toHaveBeenCalled()
  })
})

describe('logout — an access token that no longer works', () => {
  const signedInUntil = async (minutes: number) => {
    mockCookies = createCookieStore({
      [SESSION_COOKIE]: await sealSession({
        accessToken: 'access-fake-old',
        accessTokenExpiraEm: minutesFromNow(minutes),
        refreshToken: `refresh-fake-old-${minutes}`,
        rememberMe: false
      })
    })
  }
  const revoked = (init: RequestInit | undefined) => [
    authorizationOf(init),
    JSON.parse(String(init?.body)).refreshToken
  ]

  it('expired: renews first and revokes the new refresh token', async () => {
    await signedInUntil(-5)
    const { callsTo } = mockBackend({
      '/auth/refresh': [() => refreshed('fake-new')],
      '/auth/logout': [() => json({})]
    })

    await expect(logout()).rejects.toThrow('NEXT_REDIRECT /login')

    expect(callsTo('/auth/logout').map(([, init]) => revoked(init))).toEqual([
      ['Bearer access-fake-new', 'refresh-fake-new']
    ])
    expect(mockCookies.lastWrite()?.options.maxAge).toBe(0)
  })

  it('refused with a 401: renews and tries once more', async () => {
    await signedInUntil(10)
    const { callsTo } = mockBackend({
      '/auth/refresh': [() => refreshed('fake-new')],
      '/auth/logout': [() => json({}, 401), () => json({})]
    })

    await expect(logout()).rejects.toThrow('NEXT_REDIRECT /login')

    expect(callsTo('/auth/logout').map(([, init]) => revoked(init))).toEqual([
      ['Bearer access-fake-old', 'refresh-fake-old-10'],
      ['Bearer access-fake-new', 'refresh-fake-new']
    ])
  })

  it('a renewal that fails still clears the cookie and goes to /login', async () => {
    await signedInUntil(-6)
    const { callsTo } = mockBackend({
      '/auth/refresh': [() => json({}, 500)]
    })

    await expect(logout()).rejects.toThrow('NEXT_REDIRECT /login')
    expect(callsTo('/auth/logout')).toHaveLength(0)
    expect(mockCookies.lastWrite()?.options.maxAge).toBe(0)
  })
})
