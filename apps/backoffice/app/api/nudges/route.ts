import { NextResponse } from 'next/server'
import { relayError, sessionFetch } from '~/lib/server/backend'
import { MAX_NUDGE_LENGTH } from '~/lib/nudgeMessage'
import type { NudgeRequest } from '~/types/nudge'

const INVALID_BODY = { message: 'Cobrança inválida.' }

function readNudge(body: unknown): NudgeRequest | null {
  if (typeof body !== 'object' || body === null) return null
  const { reportId, message } = body as Record<string, unknown>
  if (typeof reportId !== 'string' || reportId.trim() === '') return null
  if (typeof message !== 'string' || message.trim() === '') return null
  if (message.length > MAX_NUDGE_LENGTH) return null
  return { reportId, message }
}

export async function POST(request: Request) {
  const nudge = readNudge(await request.json().catch(() => null))
  if (!nudge) return NextResponse.json(INVALID_BODY, { status: 400 })

  const res = await sessionFetch('/admin/cobrancas', {
    method: 'POST',
    body: JSON.stringify({
      idRelatorio: nudge.reportId,
      mensagem: nudge.message
    })
  })

  if (res.status === 204) return new NextResponse(null, { status: 204 })
  if (!res.ok) return relayError(res)

  const body: unknown = await res.json().catch(() => null)
  const data =
    typeof body === 'object' && body !== null && 'data' in body
      ? body.data
      : null
  return NextResponse.json({ data }, { status: 201 })
}
