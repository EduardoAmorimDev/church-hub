export type GroupLeader = { id: string; name: string; firstName: string }

/** invariant: the latest nudge of the church's current day; `at` is ISO. */
export type NudgedToday = { by: string; at: string }

/** invariant: a GC with at least one late report, of any week. */
export type LateGroup = {
  groupId: string
  groupName: string
  /** invariant: at least one, leaders in training included. */
  leaders: GroupLeader[]
  /** invariant: counted from the oldest late report. */
  lateDays: number
  reportCount: number
  /** invariant: the oldest late report's meeting day, `YYYY-MM-DD`. */
  meetingDate: string
  /** invariant: the first late day of that report, `YYYY-MM-DD`. */
  lateSince: string
  nudgedToday: NudgedToday | null
}

/** invariant: the backend's numbers of the current week, names kept. */
export type LateGroupsKpis = {
  gcsEntregues: number
  totalGcs: number
  /** invariant: the GCs whose meeting day this week is today or past. */
  gcsQueJaSeReuniram: number
}

export type LateGroupsResponse = {
  data: {
    kpis: LateGroupsKpis
    /** invariant: the active GCs in the reader's scope; 0 is an empty carteira. */
    scopeSize: number
    groups: LateGroup[]
  }
}
