import { type NextRequest, NextResponse } from 'next/server'
import {
  GENERIC_ERROR_MESSAGE,
  relayError,
  sessionFetch
} from '~/lib/server/backend'
import {
  backendQuery,
  readVisitorInput,
  relayData
} from '~/lib/server/visitorRoute'
import type { VisitorItem } from '~/types/visitors'

const LIST_QUERY = {
  search: 'busca',
  group: 'idGc',
  firstVisitFrom: 'primeiraVisitaDe',
  page: 'page',
  limit: 'limit'
} as const

const LIST_ITEM_KEYS = [
  'idPessoa',
  'nome',
  'telefone',
  'primeiraVisita'
] as const

function isVisitorItem(item: unknown): item is VisitorItem {
  if (typeof item !== 'object' || item === null) return false
  const fields = new Map(Object.entries(item))
  return LIST_ITEM_KEYS.every(key => typeof fields.get(key) === 'string')
}

// why: a backend without the contract still answers 200 (the old review
// queue); any body that is not the list becomes the 502 the screen shows.
function visitorList(body: unknown): VisitorItem[] | null {
  if (typeof body !== 'object' || body === null || !('data' in body))
    return null
  const { data } = body
  return Array.isArray(data) && data.every(isVisitorItem) ? data : null
}

export async function GET(request: NextRequest) {
  const query = backendQuery(request.nextUrl.searchParams, LIST_QUERY)
  const res = await sessionFetch(`/admin/visitantes${query}`)

  if (!res.ok) return relayError(res)

  const data = visitorList(await res.json().catch(() => null))
  if (!data)
    return NextResponse.json(
      { message: GENERIC_ERROR_MESSAGE },
      { status: 502 }
    )
  const total = parseInt(res.headers.get('pagination-total') ?? '0', 10)
  const page = parseInt(res.headers.get('pagination-page') ?? '1', 10)

  return NextResponse.json({ data, total, page })
}

export async function POST(request: Request) {
  const input = await readVisitorInput(request)
  if (input instanceof NextResponse) return input

  const res = await sessionFetch('/admin/visitantes', {
    method: 'POST',
    body: JSON.stringify(input)
  })
  return relayData(res, 201)
}
