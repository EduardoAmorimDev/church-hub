export type NudgeTarget = {
  groupId: string
  groupName: string
  leaderName: string
  /** invariant: the oldest late report; `null` when it was never generated. */
  reportId: string | null
  lateDays: number
}

export type NudgeMode = 'single' | 'batch'

export type NudgeRequest = { reportId: string; message: string }
