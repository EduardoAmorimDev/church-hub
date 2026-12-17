import { NextResponse } from 'next/server'
import { sessionFetch } from '~/lib/server/backend'
import {
  isBulkApproval,
  isTextList,
  readObject,
  relayContract
} from '~/lib/server/requestRoute'

export async function POST(request: Request) {
  const ids = (await readObject(request))?.idsSolicitacao
  if (!isTextList(ids))
    return NextResponse.json(
      { message: 'Informe de 1 a 100 solicitações.' },
      { status: 400 }
    )

  const res = await sessionFetch('/admin/solicitacoes/aprovar', {
    method: 'POST',
    body: JSON.stringify({ idsSolicitacao: ids })
  })
  return relayContract(res, isBulkApproval)
}
