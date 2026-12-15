import { type NextRequest, NextResponse } from 'next/server'
import { relayError, sessionFetch } from '~/lib/server/backend'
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

export async function GET(request: NextRequest) {
  const query = backendQuery(request.nextUrl.searchParams, LIST_QUERY)
  const res = await sessionFetch(`/admin/visitantes${query}`)

  if (!res.ok) return relayError(res)

  const envelope = (await res.json()) as { data: VisitorItem[] }
  const total = parseInt(res.headers.get('pagination-total') ?? '0', 10)
  const page = parseInt(res.headers.get('pagination-page') ?? '1', 10)

  return NextResponse.json({ data: envelope.data, total, page })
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
