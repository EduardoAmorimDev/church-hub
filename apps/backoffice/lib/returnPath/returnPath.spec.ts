import { loginPath, returnPath } from './returnPath'

describe('returnPath', () => {
  it.each([
    ['/members', '/members'],
    ['/members/id-1', '/members/id-1'],
    ['/members?q=exemplo#fim', '/members'],
    ['/invites', '/invites']
  ])('SI23 %s goes back to %s', (value, expected) => {
    expect(returnPath(value)).toBe(expected)
  })

  it.each([
    undefined,
    ['/members'],
    '',
    'members',
    'https://example.test/members',
    '//example.test',
    '//example.test/members',
    '/\\example.test',
    '/\t/example.test',
    '/.//example.test',
    'javascript:alert(1)',
    '/',
    '/home',
    '/login',
    '/login?from=/members',
    '/forgot-password',
    '/reset-password',
    '/invite',
    '/invite/x',
    '/members/../login',
    '/api/members'
  ])('SI25 %p is no page to go back to', value => {
    expect(returnPath(value)).toBeNull()
  })
})

describe('loginPath', () => {
  it('SI23 keeps the path, and says when the session expired', () => {
    expect(loginPath('/members')).toBe('/login?from=%2Fmembers')
    expect(loginPath('/members', { expired: true })).toBe(
      '/login?session=expired&from=%2Fmembers'
    )
    expect(loginPath('/home')).toBe('/login')
  })
})
