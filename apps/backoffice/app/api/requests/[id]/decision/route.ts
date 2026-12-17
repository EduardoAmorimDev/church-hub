import { NextResponse } from 'next/server'
import { sessionFetch } from '~/lib/server/backend'
import {
  isChangeRequest,
  isTextList,
  readObject,
  relayContract
} from '~/lib/server/requestRoute'

type Context = { params: Promise<{ id: string }> }

const badRequest = (message: string) =>
  NextResponse.json({ message }, { status: 400 })

export async function POST(request: Request, { params }: Context) {
  const body = await readObject(request)
  const approved = body?.camposAprovados
  const refused = body?.camposRecusados
  if (!isTextList(approved) || !isTextList(refused))
    return badRequest('Dados da decisão inválidos.')

  const reason = typeof body?.motivo === 'string' ? body.motivo.trim() : ''
  // invariant: no field approved is a refusal of them all, listed or not.
  const refuses = refused.length > 0 || approved.length === 0
  if (refuses && reason === '') return badRequest('Informe o motivo da recusa.')

  const { id } = await params
  const res = await sessionFetch(
    `/admin/solicitacoes/${encodeURIComponent(id)}/decisao`,
    {
      method: 'POST',
      body: JSON.stringify({
        camposAprovados: approved,
        motivo: refuses ? reason : null
      })
    }
  )
  return relayContract(res, isChangeRequest)
}
