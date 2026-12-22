'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { HOME_PATH, returnPath } from '~/lib/returnPath'
import { backendFetch, readBackendSession } from '~/lib/server/backend'
import { getSession, hasTokens, saveSession } from '~/lib/server/session'

export type LoginInput = {
  email: string
  password: string
  /** invariant: untrusted, it comes from the URL; `returnPath` decides. */
  from?: string
}

export type LoginFailure =
  | { kind: 'credentials'; lastAttempt: boolean }
  | { kind: 'blocked'; until: string | null; waitMs: number }
  | { kind: 'unavailable' }

// why: cookies written by the former /api/auth routes; a delete only matches
// the path they were set with.
const LEGACY_COOKIES = ['refreshToken', 'rememberMe']
const LEGACY_COOKIE_PATH = '/api/auth'

async function failureOf(res: Response): Promise<LoginFailure> {
  const body = ((await res.json().catch(() => null)) ?? {}) as {
    tentativasRestantes?: unknown
    bloqueadoAte?: unknown
  }
  if (res.status === 401)
    return { kind: 'credentials', lastAttempt: body.tentativasRestantes === 1 }
  if (res.status !== 423) return { kind: 'unavailable' }
  const until = body.bloqueadoAte
  // why: the wait is measured here because the person's clock may be wrong.
  const waitMs = typeof until === 'string' ? Date.parse(until) - Date.now() : 0
  return typeof until === 'string' && waitMs > 0
    ? { kind: 'blocked', until, waitMs }
    : { kind: 'blocked', until: null, waitMs: 0 }
}

/** invariant: signs in and redirects to `from` or /home; resolves only a failure. */
export async function login(input: LoginInput): Promise<LoginFailure> {
  let res: Response
  try {
    res = await backendFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: input.email, senha: input.password })
    })
  } catch {
    return { kind: 'unavailable' }
  }

  if (!res.ok) return failureOf(res)

  const backendSession = await readBackendSession(res)
  if (!backendSession) return { kind: 'unavailable' }

  const session = await getSession()
  await saveSession(session, { ...backendSession, rememberMe: false })

  const cookieStore = await cookies()
  for (const name of LEGACY_COOKIES) {
    cookieStore.delete({ name, path: LEGACY_COOKIE_PATH })
  }

  redirect(returnPath(input.from) ?? HOME_PATH)
}

export async function logout(): Promise<void> {
  const session = await getSession()

  if (hasTokens(session)) {
    await backendFetch('/auth/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${session.accessToken}` },
      body: JSON.stringify({ refreshToken: session.refreshToken })
    }).catch(() => undefined)
  }

  session.destroy()
  redirect('/login')
}
