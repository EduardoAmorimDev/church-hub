import { apiFetch, HttpError, notifyForbidden } from '~/lib/http'
import type {
  BulkApproval,
  ChangeRequest,
  ChangeRequestDetail,
  DecisionInput,
  RequestsResponse,
  RequestsSummary
} from '~/types/requests'

// invariant: no call toasts its own failure, which the screen words or shows
// in place; the permission toast is the one exception (criterion 64).
const QUIET = { toastErrors: false }

/** why: Unresolved 6, the first 100 of each list and no pagination. */
export const REQUESTS_LIMIT = 100

export type RequestStatus = 'pending' | 'decided'

export type SummaryResult =
  | { kind: 'ok'; summary: RequestsSummary }
  | { kind: 'forbidden' }

/** why: the 403 is already toasted here, so a caller that words its own
 * failures leaves this one out. */
export const isForbidden = (error: unknown): boolean =>
  error instanceof HttpError && error.status === 403

/** hazard: the 403 was already toasted here when the caller's catch runs;
 * a second toast there would contradict it. */
function rethrow(error: unknown): never {
  if (isForbidden(error)) notifyForbidden()
  throw error
}

function required<T>(result: { data: T } | null): T {
  if (!result) throw new Error('The answer has no body')
  return result.data
}

/** invariant: a 403 resolves `forbidden` without a toast, as the card is
 * hidden (criterion 7); any other failure rejects. */
async function summary(): Promise<SummaryResult> {
  try {
    const result = await apiFetch<{ data: RequestsSummary }>(
      '/api/requests/summary',
      {},
      QUIET
    )
    return { kind: 'ok', summary: required(result) }
  } catch (error) {
    if (isForbidden(error)) return { kind: 'forbidden' }
    throw error
  }
}

async function list(
  status: RequestStatus,
  search = ''
): Promise<RequestsResponse> {
  const params = new URLSearchParams({ status })
  if (search.trim() !== '') params.set('search', search)
  params.set('limit', String(REQUESTS_LIMIT))
  const result = await apiFetch<RequestsResponse>(
    `/api/requests?${params.toString()}`,
    {},
    QUIET
  ).catch(rethrow)
  return result ?? { data: [], total: 0, page: 1 }
}

const requestPath = (id: string) => `/api/requests/${encodeURIComponent(id)}`

/** invariant: `null` when the request does not exist (204, §4). */
async function get(id: string): Promise<ChangeRequestDetail | null> {
  const result = await apiFetch<{ data: ChangeRequestDetail }>(
    requestPath(id),
    {},
    QUIET
  ).catch(rethrow)
  return result?.data ?? null
}

/** invariant: `null` when the request does not exist (204, §5); a
 * 409 rejects; `conflictOf` reads it. */
async function decide(
  id: string,
  input: DecisionInput
): Promise<ChangeRequest | null> {
  const result = await apiFetch<{ data: ChangeRequest }>(
    `${requestPath(id)}/decision`,
    { method: 'POST', body: JSON.stringify(input) },
    QUIET
  ).catch(rethrow)
  return result?.data ?? null
}

/** invariant: it resolves even when some requests fail (§6); those come in `falhas`. */
async function approve(ids: string[]): Promise<BulkApproval> {
  const result = await apiFetch<{ data: BulkApproval }>(
    '/api/requests/approve',
    { method: 'POST', body: JSON.stringify({ idsSolicitacao: ids }) },
    QUIET
  ).catch(rethrow)
  return required(result)
}

export type DecisionConflict = {
  kind: 'already-decided' | 'email-in-use'
  message: string
}

const CONFLICT_KIND: ReadonlyMap<unknown, DecisionConflict['kind']> = new Map([
  ['SolicitacaoJaDecididaException', 'already-decided'],
  ['EmailEmUsoException', 'email-in-use']
])

/** invariant: `null` for anything but a known 409 of a decision (Unresolved 12 and 25). */
export function conflictOf(error: unknown): DecisionConflict | null {
  if (!(error instanceof HttpError) || error.status !== 409) return null
  const { body } = error
  if (typeof body !== 'object' || body === null) return null
  if (!('error' in body) || !('message' in body)) return null
  const kind = CONFLICT_KIND.get(body.error)
  return kind && typeof body.message === 'string'
    ? { kind, message: body.message }
    : null
}

export const requestsService = { summary, list, get, decide, approve }
