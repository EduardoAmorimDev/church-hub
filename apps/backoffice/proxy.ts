import { type NextRequest, NextResponse } from 'next/server'
import { getIronSession, nextProxyCookies } from 'iron-session'
import { ACCESS_PATHS, loginPath } from '~/lib/returnPath'
import {
  hasTokens,
  sessionOptions,
  type SessionData
} from '~/lib/server/session'

// why: optimistic check only (no backend call); pages and route handlers
// still verify the session themselves.
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (pathname !== '/login' && ACCESS_PATHS.includes(pathname)) {
    // why: the e-mail link carries its token in the URL; it must not reach
    // another address through the Referer header.
    const response = NextResponse.next()
    response.headers.set('Referrer-Policy', 'no-referrer')
    return response
  }

  const session = await getIronSession<SessionData>(
    nextProxyCookies(request, NextResponse.next()),
    sessionOptions(true)
  )
  const signedIn = hasTokens(session)

  if (pathname === '/login') {
    return signedIn
      ? NextResponse.redirect(new URL('/home', request.url))
      : NextResponse.next()
  }

  return signedIn
    ? NextResponse.next()
    : NextResponse.redirect(new URL(loginPath(pathname), request.url))
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)']
}
