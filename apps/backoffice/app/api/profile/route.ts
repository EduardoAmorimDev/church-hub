import { NextResponse } from 'next/server'
import { relayError, sessionFetch } from '~/lib/server/backend'
import { rolesFromToken } from '~/lib/server/role'
import { getSession, hasTokens } from '~/lib/server/session'
import type { Profile } from '~/types/profile'

export async function GET() {
  const res = await sessionFetch('/perfil')

  if (res.status === 204) return new NextResponse(null, { status: 204 })
  if (!res.ok) return relayError(res)

  const envelope = (await res.json()) as { data?: { nome?: unknown } }
  const name = envelope.data?.nome
  if (typeof name !== 'string') return new NextResponse(null, { status: 204 })

  // why: read after sessionFetch, so a renewed token is the one decoded.
  const session = await getSession()
  const roles = hasTokens(session) ? rolesFromToken(session.accessToken) : []

  return NextResponse.json({ name, roles } satisfies Profile)
}
