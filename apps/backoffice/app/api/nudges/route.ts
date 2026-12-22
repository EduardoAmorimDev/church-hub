import { NextResponse } from 'next/server'
import { relayError, sessionFetch } from '~/lib/server/backend'
import { MAX_NUDGE_LENGTH } from '~/lib/nudgeMessage'
import type { NudgeRequest } from '~/types/nudge'

const INVALID_BODY = { message: 'Cobrança inválida.' }

const isFilled = (value: unknown): value is string =>
  typeof value === 'string' && value.trim() !== ''

function readNudge(body: unknown): NudgeRequest | null {
  if (typeof body !== 'object' || body === null) return null
  const { groupId, message, recipientIds } = body as Record<string, unknown>
  if (!isFilled(groupId) || !isFilled(message)) return null
  if (message.length > MAX_NUDGE_LENGTH) return null
  if (!Array.isArray(recipientIds) || recipientIds.length === 0) return null
  if (!recipientIds.every(isFilled)) return null
  return { groupId, message, recipientIds }
}

export async function POST(request: Request) {
  const nudge = readNudge(await request.json().catch(() => null))
  if (!nudge) return NextResponse.json(INVALID_BODY, { status: 400 })

  const res = await sessionFetch('/admin/cobrancas', {
    method: 'POST',
    body: JSON.stringify({
      idGrupoCrescimento: nudge.groupId,
      mensagem: nudge.message,
      idsDestinatarios: nudge.recipientIds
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
