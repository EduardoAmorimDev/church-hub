import { NextResponse } from 'next/server'
import { sessionFetch } from '~/lib/server/backend'
import { readVisitorInput, relayData } from '~/lib/server/visitorRoute'

type Context = { params: Promise<{ id: string }> }

const visitorPath = async ({ params }: Context) =>
  `/admin/visitantes/${encodeURIComponent((await params).id)}`

export async function GET(_request: Request, context: Context) {
  return relayData(await sessionFetch(await visitorPath(context)))
}

export async function PATCH(request: Request, context: Context) {
  const input = await readVisitorInput(request)
  if (input instanceof NextResponse) return input

  const res = await sessionFetch(await visitorPath(context), {
    method: 'PATCH',
    body: JSON.stringify(input)
  })
  return relayData(res)
}
