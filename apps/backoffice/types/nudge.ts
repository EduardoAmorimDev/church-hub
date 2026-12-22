import type { LateGroup } from '~/types/home'

export type NudgeTarget = Pick<
  LateGroup,
  | 'groupId'
  | 'groupName'
  | 'leaders'
  | 'lateDays'
  | 'meetingDate'
  | 'nudgedToday'
>

export type NudgeMode = 'single' | 'batch'

export type NudgeRequest = {
  groupId: string
  message: string
  recipientIds: string[]
}
