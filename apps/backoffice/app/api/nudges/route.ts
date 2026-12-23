import { NextResponse } from 'next/server'
import { sessionFetch } from '~/lib/server/backend'
import { outOfContract, readContract } from '~/lib/server/requestRoute'
import { relayData } from '~/lib/server/visitorRoute'
import { MAX_NUDGE_LENGTH } from '~/lib/nudgeMessage'
import type { NudgeRequest } from '~/types/nudge'

const INVALID_BODY = { message: 'Cobrança inválida.' }

const isFilled = (value: unknown): value is string =>
  typeof value === 'string' && value.trim() !== ''

const isNudge = (value: unknown): value is { idCobranca: string } =>
  typeof value === 'object' &&
  value !== null &&
  'idCobranca' in value &&
  isFilled(value.idCobranca)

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

  if (res.status === 204 || !res.ok) return relayData(res)
  const data = await readContract(res, isNudge)
  return data === null
    ? outOfContract()
    : NextResponse.json({ data }, { status: 201 })
}
