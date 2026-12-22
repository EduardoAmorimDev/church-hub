import 'server-only'

import { NextResponse } from 'next/server'
import { relayError } from '~/lib/server/backend'

export const INVALID_VISITOR_MESSAGE = 'Dados do visitante inválidos.'

/**
 * invariant: the browser speaks English and the backend Portuguese
 * (`.checks/visitors.md`, Landing); a name outside `names` is dropped.
 */
export function backendQuery(
  params: URLSearchParams,
  names: Readonly<Record<string, string>>
): string {
  const query = new URLSearchParams()
  for (const [name, backendName] of Object.entries(names)) {
    const value = params.get(name)
    if (value !== null && value !== '') query.set(backendName, value)
  }
  const text = query.toString()
  return text ? `?${text}` : ''
}

const textOrNull = (value: unknown) =>
  typeof value === 'string' && value.trim() !== '' ? value : null

/** The contract §5 body, or the 400 to answer with; the backend validates
 * the fields themselves and answers its own messages. */
export async function readVisitorInput(
  request: Request
): Promise<Record<string, unknown> | NextResponse> {
  const body: unknown = await request.json().catch(() => null)
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return NextResponse.json(
      { message: INVALID_VISITOR_MESSAGE },
      { status: 400 }
    )
  }
  const input = body as Record<string, unknown>
  return {
    nome: typeof input.nome === 'string' ? input.nome : '',
    telefone: typeof input.telefone === 'string' ? input.telefone : '',
    email: textOrNull(input.email),
    bairro: textOrNull(input.bairro),
    primeiraVisita:
      typeof input.primeiraVisita === 'string' ? input.primeiraVisita : '',
    idGc: textOrNull(input.idGc),
    aceitarDuplicata: input.aceitarDuplicata === true
  }
}

/** Relays a `{ data }` answer: 204 stays 204, errors keep status and body. */
export async function relayData(
  res: Response,
  status = res.status
): Promise<NextResponse> {
  if (res.status === 204) return new NextResponse(null, { status: 204 })
  if (!res.ok) return relayError(res)
  const body = (await res.json().catch(() => null)) as { data?: unknown } | null
  return NextResponse.json({ data: body?.data ?? null }, { status })
}
