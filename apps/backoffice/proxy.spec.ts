import { NextRequest } from 'next/server'
import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server'
import nextConfig from './next.config.js'
import { config, proxy } from './proxy'
import { SESSION_COOKIE } from '~/lib/server/session'
import { minutesFromNow, sealSession } from '~/test/session'

function request(path: string, cookie?: string) {
  return new NextRequest(`http://localhost${path}`, {
    headers: cookie ? { cookie: `${SESSION_COOKIE}=${cookie}` } : {}
  })
}

async function validCookie() {
  return sealSession({
    accessToken: 'access-fake',
    accessTokenExpiraEm: minutesFromNow(15),
    refreshToken: 'refresh-fake',
    rememberMe: false
  })
}

function redirectTarget(res: Response): string | null {
  const location = res.headers.get('location')
  return location ? new URL(location).pathname : null
}

describe('proxy — C11: no session → /login', () => {
  it.each(['/', '/people', '/people/id-fake-001'])(
    '%s answers 307 to /login',
    async path => {
      const res = await proxy(request(path))

      expect(res.status).toBe(307)
      expect(redirectTarget(res)).toBe('/login')
    }
  )
})

describe('proxy — C12: signed in → /login sends to /home', () => {
  it('answers 307 to /home', async () => {
    const res = await proxy(request('/login', await validCookie()))

    expect(res.status).toBe(307)
    expect(redirectTarget(res)).toBe('/home')
  })

  it('lets a protected page through', async () => {
    const res = await proxy(request('/people', await validCookie()))

    expect(redirectTarget(res)).toBeNull()
  })
})

describe('proxy — C13: tampered cookie counts as signed out', () => {
  it('sends /people to /login', async () => {
    const res = await proxy(request('/people', 'adulterado~2'))

    expect(res.status).toBe(307)
    expect(redirectTarget(res)).toBe('/login')
  })

  it('lets /login render', async () => {
    const res = await proxy(request('/login', 'adulterado~2'))

    expect(redirectTarget(res)).toBeNull()
  })
})

describe('proxy — C14: matcher', () => {
  it.each([
    ['/api/members', false],
    ['/_next/static/chunk.js', false],
    ['/_next/image', false],
    ['/favicon.ico', false],
    ['/people', true],
    ['/login', true],
    ['/', true]
  ])('%s → runs: %s', (path, runs) => {
    expect(
      unstable_doesMiddlewareMatch({ config, url: `http://localhost${path}` })
    ).toBe(runs)
  })
})

describe('proxy — C3: a signed-in /login lands on /home', () => {
  it('C3 answers 307 with Location /home', async () => {
    const res = await proxy(request('/login', await validCookie()))

    expect(res.status).toBe(307)
    expect(redirectTarget(res)).toBe('/home')
  })
})

describe('proxy — SI23 and SI24: no session keeps the page', () => {
  it.each([
    ['/members?q=exemplo&page=2', '/login?from=%2Fmembers'],
    ['/members/id-fake-001', '/login?from=%2Fmembers%2Fid-fake-001'],
    ['/home', '/login'],
    ['/', '/login']
  ])('SI23 %s goes to %s, without a notice (SI24 )', async (path, target) => {
    const res = await proxy(request(path))

    expect(res.headers.get('location')).toBe(`http://localhost${target}`)
  })
})

describe('proxy — SI42 and SI43: the pages of a link', () => {
  it.each(['/forgot-password', '/reset-password?token=x', '/invite?token=x'])(
    'SI42 %s opens with and without a session',
    async path => {
      for (const cookie of [undefined, await validCookie()])
        expect(redirectTarget(await proxy(request(path, cookie)))).toBeNull()
    }
  )

  it('SI42 /login opens without a session, and a lookalike does not', async () => {
    expect(redirectTarget(await proxy(request('/login')))).toBeNull()
    expect(redirectTarget(await proxy(request('/invites')))).toBe('/login')
  })

  it.each(['/invite?token=x', '/reset-password?token=x'])(
    'SI43 %s answers with Referrer-Policy: no-referrer',
    async path => {
      const res = await proxy(request(path))

      expect(res.headers.get('Referrer-Policy')).toBe('no-referrer')
    }
  )

  it('SI43 `next dev` logs neither these pages nor the action arguments', () => {
    const logging = nextConfig.logging || undefined
    const requests = logging?.incomingRequests
    const patterns = typeof requests === 'object' ? requests.ignore : undefined
    const ignored = (url: string) =>
      patterns?.some(pattern => pattern.test(url))

    expect(logging?.serverFunctions).toBe(false)
    expect(ignored('/invite?token=x')).toBe(true)
    expect(ignored('/reset-password?token=x')).toBe(true)
    expect(ignored('/people')).toBe(false)
  })
})
