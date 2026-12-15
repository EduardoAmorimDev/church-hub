import { apiFetch, HttpError, notifyForbidden } from '~/lib/http'
import type {
  VisitorDetail,
  VisitorDuplicate,
  VisitorInput,
  VisitorsResponse
} from '~/types/visitors'

export type ListVisitorsParams = {
  search: string
  group: string | null
  /** invariant: `YYYY-MM-DD`, inclusive. */
  firstVisitFrom: string | null
  page: number
  limit: number
}

const EMPTY: VisitorsResponse = { data: [], total: 0, page: 1 }

/**
 * invariant: never toasts a failure, which the list shows in place
 * (criterion 16), except a 403, which still owes the permission toast
 * (criterion 57); rejects on any failure.
 */
async function listVisitors({
  search,
  group,
  firstVisitFrom,
  page,
  limit
}: ListVisitorsParams): Promise<VisitorsResponse> {
  const params = new URLSearchParams()
  if (search.trim() !== '') params.set('search', search)
  if (group) params.set('group', group)
  if (firstVisitFrom) params.set('firstVisitFrom', firstVisitFrom)
  params.set('page', String(page))
  params.set('limit', String(limit))
  try {
    const result = await apiFetch<VisitorsResponse>(
      `/api/visitors?${params.toString()}`,
      {},
      { toastErrors: false }
    )
    return result ?? EMPTY
  } catch (error) {
    // hazard: apiFetch reports the status only in the message ("HTTP 403").
    if (error instanceof Error && error.message === 'HTTP 403')
      notifyForbidden()
    throw error
  }
}

/** invariant: the permission toast still shows for a caller that shows
 * its other failures inline. */
function rethrow(error: unknown): never {
  if (error instanceof HttpError && error.status === 403) notifyForbidden()
  throw error
}

const visitorPath = (id: string) => `/api/visitors/${encodeURIComponent(id)}`

/** The detail (contract §3); `null` when the visitor does not exist (204).
 * invariant: a failure shows in the drawer, not as a toast (Unresolved 10). */
async function getVisitor(id: string): Promise<VisitorDetail | null> {
  const result = await apiFetch<{ data: VisitorDetail }>(
    visitorPath(id),
    {},
    { toastErrors: false }
  ).catch(rethrow)
  return result?.data ?? null
}

export type CreateVisitorResult =
  | { status: 'created'; visitor: VisitorDetail }
  | { status: 'duplicate'; duplicate: VisitorDuplicate }

const isDuplicate = (value: unknown): value is VisitorDuplicate =>
  typeof value === 'object' &&
  value !== null &&
  'idPessoa' in value &&
  typeof value.idPessoa === 'string' &&
  'nome' in value &&
  typeof value.nome === 'string'

/**
 * `POST` (contract §5). A `409 PossivelDuplicataException` resolves as the
 * duplicate it names; any other failure rejects without a toast, as the
 * modal shows it in place (criteria 38 and 44).
 */
async function createVisitor(
  input: VisitorInput
): Promise<CreateVisitorResult> {
  try {
    const result = await apiFetch<{ data: VisitorDetail }>(
      '/api/visitors',
      { method: 'POST', body: JSON.stringify(input) },
      { toastErrors: false }
    )
    if (!result) throw new Error('POST /api/visitors answered no visitor')
    return { status: 'created', visitor: result.data }
  } catch (error) {
    if (
      error instanceof HttpError &&
      error.status === 409 &&
      typeof error.body === 'object' &&
      error.body !== null &&
      'duplicata' in error.body &&
      isDuplicate(error.body.duplicata)
    ) {
      return { status: 'duplicate', duplicate: error.body.duplicata }
    }
    return rethrow(error)
  }
}

/** `PATCH` (contract §5); `null` when the visitor no longer exists (204).
 * invariant: a failure, a 409 included, is the apiFetch toast (Unresolved 14). */
async function updateVisitor(
  id: string,
  input: VisitorInput
): Promise<VisitorDetail | null> {
  const result = await apiFetch<{ data: VisitorDetail }>(visitorPath(id), {
    method: 'PATCH',
    body: JSON.stringify(input)
  })
  return result?.data ?? null
}

export type DuplicateQuery = { phone: string } | { email: string }

/**
 * The first visitor or member with this phone or e-mail (contract §4), or
 * `null`. invariant: the check only warns, so a failure reads as no match.
 */
async function findDuplicate(
  query: DuplicateQuery
): Promise<VisitorDuplicate | null> {
  const params = new URLSearchParams(query)
  try {
    const result = await apiFetch<{ data: VisitorDuplicate }>(
      `/api/visitors/duplicates?${params.toString()}`,
      {},
      { toastErrors: false }
    )
    return result?.data ?? null
  } catch {
    return null
  }
}

export const visitorsService = {
  list: listVisitors,
  get: getVisitor,
  create: createVisitor,
  update: updateVisitor,
  findDuplicate
}
