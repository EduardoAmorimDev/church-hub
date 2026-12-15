import { apiFetch, notifyForbidden } from '~/lib/http'
import type { VisitorsResponse } from '~/types/visitors'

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

export const visitorsService = { list: listVisitors }
