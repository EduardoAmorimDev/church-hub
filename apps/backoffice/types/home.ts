/** invariant: a GC with at least one late report in the weeks looked back on. */
export type LateGroup = {
  groupId: string
  groupName: string
  leaderName: string
  /** invariant: the oldest late report; `null` when it was never generated. */
  reportId: string | null
  /** invariant: the largest `diasAtraso` among its late reports. */
  lateDays: number
  reportCount: number
}

/** invariant: the backend's `kpis` of the current week, names kept. */
export type LateGroupsKpis = {
  gcsEntregues: number
  totalGcs: number
}

export type LateGroupsResponse = {
  data: { kpis: LateGroupsKpis; groups: LateGroup[] }
}
