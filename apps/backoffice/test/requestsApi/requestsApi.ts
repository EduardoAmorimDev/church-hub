import type {
  BulkApproval,
  ChangeRequest,
  DecisionInput,
  RequestDecision,
  RequestsSummary
} from '~/types/requests'

type Answer = Response | Promise<Response>

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' }
  })

export const noContent = () => new Response(null, { status: 204 })

export function deferred() {
  let release: (response: Response) => void = () => {}
  const promise = new Promise<Response>(resolve => {
    release = resolve
  })
  return { promise, release }
}

export const decisionOf = (
  extra: Partial<RequestDecision> = {}
): RequestDecision => ({
  resultado: 'aprovada',
  camposAprovados: ['telefone'],
  motivo: null,
  decididaPor: 'Admin Exemplo',
  decididaEm: '2026-12-15T13:12:00.000Z',
  ...extra
})

const bodyOf = (init: RequestInit | undefined) =>
  typeof init?.body === 'string' ? init.body : '{}'

/** invariant: a decision moves the request from `pending` to `decided`; a test
 * replaces one answer through `routes`. */
export function fakeRequestsApi(
  seed: { pending?: ChangeRequest[]; decided?: ChangeRequest[] } = {}
) {
  const db = {
    pending: [...(seed.pending ?? [])],
    decided: [...(seed.decided ?? [])]
  }
  const calls: Array<{ method: string; url: URL; body: string | null }> = []

  const decide = (
    id: string,
    { camposAprovados, motivo }: Omit<DecisionInput, 'camposRecusados'>
  ): ChangeRequest | null => {
    const request = db.pending.find(item => item.idSolicitacao === id)
    if (!request) return null
    const decided: ChangeRequest = {
      ...request,
      decisao: decisionOf({
        resultado:
          camposAprovados.length === 0
            ? 'recusada'
            : camposAprovados.length < request.alteracoes.length
              ? 'parcial'
              : 'aprovada',
        camposAprovados,
        motivo
      })
    }
    db.pending = db.pending.filter(item => item !== request)
    db.decided = [decided, ...db.decided]
    return decided
  }

  const summary = (): RequestsSummary => ({
    total: db.pending.length,
    dePerfil: db.pending.filter(({ tipo }) => tipo === 'perfil').length,
    deGc: db.pending.filter(({ tipo }) => tipo === 'gc').length,
    maisAntigaHaDias: db.pending.length > 0 ? 2 : null,
    aprovaveisEmLote: db.pending.filter(
      ({ alteracoes }) => alteracoes.length === 1
    ).length,
    primeiras: db.pending
      .slice(0, 3)
      .map(({ idSolicitacao, tipo, titulo }) => ({
        idSolicitacao,
        tipo,
        titulo,
        campo: 'Telefone'
      }))
  })

  const routes = {
    summary: (): Answer => json({ data: summary() }),
    list: (url: URL): Answer => {
      const search = (url.searchParams.get('search') ?? '').toLowerCase()
      const status = url.searchParams.get('status')
      const all = status === 'decided' ? db.decided : db.pending
      const found = all.filter(({ titulo }) =>
        titulo.toLowerCase().includes(search)
      )
      return json({ data: found.slice(0, 100), total: found.length, page: 1 })
    },
    detail: (id: string): Answer => {
      const found = [...db.pending, ...db.decided].find(
        item => item.idSolicitacao === id
      )
      return found
        ? json({
            data: {
              ...found,
              subtitulo: 'Membro · GC Exemplo 1',
              origem: 'app'
            }
          })
        : noContent()
    },
    decision: (id: string, body: string): Answer => {
      const decided = decide(id, JSON.parse(body))
      return decided ? json({ data: decided }) : noContent()
    },
    approve: (body: string): Answer => {
      const { idsSolicitacao }: { idsSolicitacao: string[] } = JSON.parse(body)
      const result: BulkApproval = { aprovadas: [], falhas: [] }
      for (const id of idsSolicitacao) {
        const request = db.pending.find(item => item.idSolicitacao === id)
        decide(id, {
          camposAprovados: request?.alteracoes.map(({ campo }) => campo) ?? [],
          motivo: null
        })
        result.aprovadas.push(id)
      }
      return json({ data: result })
    }
  }

  /** invariant: `null` when the call is not one of `/api/requests`. */
  const answer = (
    input: RequestInfo | URL,
    init?: RequestInit
  ): Answer | null => {
    const url = new URL(String(input), 'http://localhost')
    const method = init?.method ?? 'GET'
    const [, , root, id, action] = url.pathname.split('/')
    if (root !== 'requests') return null
    const body = bodyOf(init)
    calls.push({ method, url, body: method === 'GET' ? null : body })
    if (id === undefined) return routes.list(url)
    if (id === 'summary') return routes.summary()
    if (id === 'approve') return routes.approve(body)
    if (action === 'decision') return routes.decision(id, body)
    return routes.detail(id)
  }

  return {
    db,
    routes,
    answer,
    calls,
    posts: () => calls.filter(({ method }) => method === 'POST'),
    lists: (status: 'pending' | 'decided') =>
      calls.filter(
        ({ url }) =>
          url.pathname === '/api/requests' &&
          url.searchParams.get('status') === status
      ),
    details: () =>
      calls.filter(
        ({ method, url }) =>
          method === 'GET' &&
          url.pathname.startsWith('/api/requests/') &&
          url.pathname !== '/api/requests/summary'
      ),
    summaries: () =>
      calls.filter(({ url }) => url.pathname === '/api/requests/summary')
  }
}

export type FakeRequestsApi = ReturnType<typeof fakeRequestsApi>
