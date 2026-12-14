import { apiFetch } from '~/lib/http'
import type {
  LateGroup,
  LateGroupsKpis,
  LateGroupsResponse
} from '~/types/home'

export type LateGroupsResult =
  | { kind: 'ok'; kpis: LateGroupsKpis; groups: LateGroup[] }
  | { kind: 'forbidden' }

const isNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value)

function isLateGroup(value: unknown): value is LateGroup {
  if (typeof value !== 'object' || value === null) return false
  const group = value as Record<string, unknown>
  return (
    typeof group.groupId === 'string' &&
    typeof group.groupName === 'string' &&
    typeof group.leaderName === 'string' &&
    (group.reportId === null || typeof group.reportId === 'string') &&
    isNumber(group.lateDays) &&
    isNumber(group.reportCount)
  )
}

function readBody(body: LateGroupsResponse | null): LateGroupsResult {
  const data = body?.data
  if (
    !data ||
    !isNumber(data.kpis?.gcsEntregues) ||
    !isNumber(data.kpis?.totalGcs) ||
    !Array.isArray(data.groups) ||
    !data.groups.every(isLateGroup)
  ) {
    throw new Error('Invalid late-groups body')
  }
  return { kind: 'ok', kpis: data.kpis, groups: data.groups }
}

/**
 * invariant: never toasts; rejects on 5xx, network or an invalid body, and
 * resolves `forbidden` on a 403 (the card is hidden, criterion 25).
 */
async function lateGroups(): Promise<LateGroupsResult> {
  try {
    const body = await apiFetch<LateGroupsResponse>(
      '/api/home/late-groups',
      {},
      { toastErrors: false }
    )
    return readBody(body)
  } catch (error) {
    // hazard: apiFetch reports the status only in the message ("HTTP 403").
    if (error instanceof Error && error.message === 'HTTP 403')
      return { kind: 'forbidden' }
    throw error
  }
}

export const homeService = { lateGroups }
