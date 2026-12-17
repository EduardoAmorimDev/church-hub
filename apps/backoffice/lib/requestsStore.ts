'use client'

import { useEffect, useState } from 'react'
import { toast } from '@church/ui/molecules/Toast'
import {
  bulkApprovedText,
  bulkFailedText,
  refusedText,
  reviewedText
} from '~/lib/requestText'
import { conflictOf, isForbidden, requestsService } from '~/services/requests'
import type {
  ChangeRequest,
  DecisionInput,
  RequestField,
  RequestsSummary
} from '~/types/requests'

export const UNDO_WINDOW_MS = 4000

export const REQUEST_NOT_FOUND = 'Solicitação não encontrada.'
const APPROVE_FAILED = 'Não foi possível aprovar. Tente de novo.'
const REFUSE_FAILED = 'Não foi possível recusar. Tente de novo.'

/** invariant: a decision between its click and the end of the reload that
 * follows it; a screen shows the server's data minus `requests`. */
export type RequestHold = {
  key: number
  requests: ChangeRequest[]
  /** invariant: only `waiting` can be undone; `accepted` awaits the reload. */
  status: 'waiting' | 'sending' | 'accepted'
  /** why: a row approval shows an alert in the row's place, not a toast;
   * its layout is resolved at the click, as `isDesktopUp` demands. */
  rowAlert: 'inline' | 'stacked' | null
}

type Holds = ReadonlyArray<RequestHold>

/** invariant: resolves once the caller shows data newer than the decision. */
type DecidedListener = () => Promise<void>

type Submission = {
  requests: ChangeRequest[]
  rowAlert?: RequestHold['rowAlert']
  toastTitle?: string
  /** invariant: resolves the ids that were not decided; rejects when none
   * was. */
  send: (requests: ChangeRequest[]) => Promise<string[]>
  failure: string
}

type Window = { timer: ReturnType<typeof setTimeout>; toastId: string | null }

let holds: Holds = []
let nextKey = 1
const windows = new Map<number, Window>()
const holdListeners = new Set<() => void>()
const decidedListeners = new Set<DecidedListener>()

function setHolds(next: Holds): void {
  holds = next
  holdListeners.forEach(listener => listener())
}

const patchHold = (key: number, patch: Partial<RequestHold>) =>
  setHolds(holds.map(hold => (hold.key === key ? { ...hold, ...patch } : hold)))

const release = (key: number) =>
  setHolds(holds.filter(hold => hold.key !== key))

function closeWindow(key: number): void {
  const open = windows.get(key)
  if (!open) return
  clearTimeout(open.timer)
  if (open.toastId) toast.dismiss(open.toastId)
  windows.delete(key)
}

/** hazard: not `useSyncExternalStore`, whose updates are always synchronous:
 * a release would paint before the reloaded data set in the same tick, and
 * the counters would bounce back up for a frame (CR87). */
export function useRequestHolds(): Holds {
  const [current, setCurrent] = useState(holds)
  useEffect(() => {
    const update = () => setCurrent(holds)
    update()
    holdListeners.add(update)
    return () => {
      holdListeners.delete(update)
    }
  }, [])
  return current
}

/** invariant: called after a decision the server took; the ids stay on hold
 * until every listener resolves. */
export function onRequestsDecided(listener: DecidedListener): () => void {
  decidedListeners.add(listener)
  return () => {
    decidedListeners.delete(listener)
  }
}

/** invariant: read it when a fetch starts; its answer already reflects these
 * holds, so subtracting them again would count a decision twice. */
export const acceptedHolds = (): ReadonlySet<number> =>
  new Set(
    holds.filter(hold => hold.status === 'accepted').map(hold => hold.key)
  )

export const heldIds = (current: Holds): ReadonlySet<string> =>
  new Set(
    current.flatMap(hold => hold.requests.map(request => request.idSolicitacao))
  )

export function summaryWithout(
  summary: RequestsSummary,
  current: Holds
): RequestsSummary {
  const requests = current.flatMap(hold => hold.requests)
  const ids = heldIds(current)
  const less = (value: number, held: ChangeRequest[]) =>
    Math.max(0, value - held.length)
  return {
    ...summary,
    total: less(summary.total, requests),
    dePerfil: less(
      summary.dePerfil,
      requests.filter(({ tipo }) => tipo === 'perfil')
    ),
    deGc: less(
      summary.deGc,
      requests.filter(({ tipo }) => tipo === 'gc')
    ),
    aprovaveisEmLote: less(
      summary.aprovaveisEmLote,
      requests.filter(({ alteracoes }) => alteracoes.length === 1)
    ),
    primeiras: summary.primeiras.filter(
      ({ idSolicitacao }) => !ids.has(idSolicitacao)
    )
  }
}

async function settle(key: number): Promise<void> {
  patchHold(key, { status: 'accepted' })
  await Promise.allSettled([...decidedListeners].map(listener => listener()))
  release(key)
}

async function deliver(
  key: number,
  { failure, requests, send }: Submission
): Promise<void> {
  patchHold(key, { status: 'sending' })
  let failed: string[]
  try {
    failed = await send(requests)
  } catch (error) {
    const conflict = conflictOf(error)
    if (!isForbidden(error))
      toast.error({ title: conflict?.message ?? failure })
    // why: someone else decided it, so it must not come back as pending.
    if (conflict?.kind === 'already-decided') await settle(key)
    else release(key)
    return
  }
  if (failed.length > 0) {
    toast.error({ title: bulkFailedText(failed.length) })
    patchHold(key, {
      requests: requests.filter(
        ({ idSolicitacao }) => !failed.includes(idSolicitacao)
      )
    })
  }
  await settle(key)
}

/**
 * hazard: the send lives only in this tab's timer; closing or reloading the
 * tab inside the window drops it (criterion 27), and nothing is stored.
 */
function submit(submission: Submission): void {
  const ids = heldIds(holds)
  // invariant: a request on hold is never sent twice (a double click, CR88).
  const requests = submission.requests.filter(
    ({ idSolicitacao }) => !ids.has(idSolicitacao)
  )
  if (requests.length === 0) return
  const key = nextKey++
  const toastId = submission.toastTitle ? `request-decision-${key}` : null
  const timer = setTimeout(() => {
    closeWindow(key)
    void deliver(key, { ...submission, requests })
  }, UNDO_WINDOW_MS)
  windows.set(key, { timer, toastId })
  setHolds([
    ...holds,
    {
      key,
      requests,
      status: 'waiting',
      rowAlert: submission.rowAlert ?? null
    }
  ])
  if (toastId && submission.toastTitle)
    toast.success({
      id: toastId,
      title: submission.toastTitle,
      autoClose: UNDO_WINDOW_MS,
      action: { label: 'Desfazer', onClick: () => undoDecision(key, toastId) }
    })
}

/** invariant: past the window it only closes the toast it came from. */
export function undoDecision(key: number, toastId?: string): void {
  if (toastId) toast.dismiss(toastId)
  if (!windows.has(key)) return
  closeWindow(key)
  release(key)
}

const decide =
  ({ idSolicitacao }: ChangeRequest, input: DecisionInput) =>
  async (): Promise<string[]> => {
    const decided = await requestsService.decide(idSolicitacao, input)
    if (!decided) toast.error({ title: REQUEST_NOT_FOUND })
    return []
  }

const fieldsOf = ({ alteracoes }: ChangeRequest): RequestField[] =>
  alteracoes.map(({ campo }) => campo)

/** invariant: the alert takes the row's place (criterion 23). */
export function approveRequest(
  request: ChangeRequest,
  rowAlert: 'inline' | 'stacked'
): void {
  submit({
    requests: [request],
    rowAlert,
    send: decide(request, {
      camposAprovados: fieldsOf(request),
      camposRecusados: [],
      motivo: null
    }),
    failure: APPROVE_FAILED
  })
}

/** invariant: one call with every id; only the failed ones come back
 * (criteria 33 and 34). */
export function approveRequests(requests: ChangeRequest[]): void {
  submit({
    requests,
    toastTitle: bulkApprovedText(requests.length),
    send: async sent => {
      const { falhas } = await requestsService.approve(
        sent.map(({ idSolicitacao }) => idSolicitacao)
      )
      return falhas.map(({ idSolicitacao }) => idSolicitacao)
    },
    failure: bulkFailedText(requests.length)
  })
}

/** invariant: a row with "Recusar" always has one field (RN-07). */
export function refuseRequest(request: ChangeRequest, reason: string): void {
  const [change] = request.alteracoes
  if (!change) return
  submit({
    requests: [request],
    toastTitle: refusedText(change),
    send: decide(request, {
      camposAprovados: [],
      camposRecusados: fieldsOf(request),
      motivo: reason
    }),
    failure: REFUSE_FAILED
  })
}

/** invariant: what is not in `approved` is refused with `reason` (RN-06). */
export function reviewRequest(
  request: ChangeRequest,
  approved: RequestField[],
  reason: string | null
): void {
  const refused = fieldsOf(request).filter(field => !approved.includes(field))
  submit({
    requests: [request],
    toastTitle: reviewedText(request.titulo, approved.length, refused.length),
    send: decide(request, {
      camposAprovados: approved,
      camposRecusados: refused,
      motivo: reason
    }),
    failure: approved.length > 0 ? APPROVE_FAILED : REFUSE_FAILED
  })
}

/** why: the store outlives a screen; the specs start each case without holds. */
export function resetRequestHolds(): void {
  for (const key of [...windows.keys()]) closeWindow(key)
  setHolds([])
}
