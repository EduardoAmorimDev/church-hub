import { type NextRequest, NextResponse } from 'next/server'
import { relayError, sessionFetch } from '~/lib/server/backend'
import {
  isRequestList,
  outOfContract,
  readContract
} from '~/lib/server/requestRoute'
import { backendQuery } from '~/lib/server/visitorRoute'

const LIST_QUERY = {
  status: 'situacao',
  search: 'busca',
  page: 'page',
  limit: 'limit'
} as const

const STATUS: ReadonlyMap<string, string> = new Map([
  ['pending', 'pendente'],
  ['decided', 'decidida']
])

export async function GET(request: NextRequest) {
  const params = new URLSearchParams(request.nextUrl.searchParams)
  const status = params.get('status')
  // why: an unknown status goes as it came, for the backend's own 400.
  if (status !== null) params.set('status', STATUS.get(status) ?? status)
  const res = await sessionFetch(
    `/admin/solicitacoes${backendQuery(params, LIST_QUERY)}`
  )

  if (!res.ok) return relayError(res)

  const data = await readContract(res, isRequestList)
  if (!data) return outOfContract()
  const total = parseInt(res.headers.get('pagination-total') ?? '0', 10)
  const page = parseInt(res.headers.get('pagination-page') ?? '1', 10)

  return NextResponse.json({ data, total, page })
}
