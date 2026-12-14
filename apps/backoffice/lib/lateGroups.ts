import { CHURCH_TIME_ZONE } from '~/lib/greeting'
import type { LateGroup } from '~/types/home'
import type { NudgeTarget } from '~/types/nudge'

const DAY_MS = 86_400_000
const WEEKDAYS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'] as const

const CALENDAR_DATE = new Intl.DateTimeFormat('en-CA', {
  timeZone: CHURCH_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
})

/** why: a UTC midnight keeps day arithmetic free of the time zone's offset. */
function churchDay(date: Date): number {
  return Date.parse(`${CALENDAR_DATE.format(date)}T00:00:00Z`)
}

/**
 * invariant: newest first, each the Sunday (`YYYY-MM-DD`) of a week that
 * runs Sunday to Saturday (backend `PrazoRelatorio`).
 */
export function weekStarts(now: Date, weeksBack: number): string[] {
  const today = churchDay(now)
  const sunday = today - new Date(today).getUTCDay() * DAY_MS
  return Array.from({ length: weeksBack + 1 }, (_, index) =>
    new Date(sunday - index * 7 * DAY_MS).toISOString().slice(0, 10)
  )
}

/** invariant: more than 14 days late reads in `text-danger` (Figma 829:161991). */
export function isLongLate(lateDays: number): boolean {
  return lateDays > 14
}

/**
 * why: Unresolved 4 ("2 relatórios", "há 1 semana", "desde ter"); the
 * backend's `diasAtraso` is 1 on the first late day, so that day is
 * today − (lateDays − 1).
 */
export function lateSuffix(
  { reportCount, lateDays }: Pick<LateGroup, 'reportCount' | 'lateDays'>,
  today: Date
): string {
  if (reportCount >= 2) return `${reportCount} relatórios`
  if (lateDays >= 7) {
    const weeks = Math.floor(lateDays / 7)
    return `há ${weeks} ${weeks === 1 ? 'semana' : 'semanas'}`
  }
  const firstLateDay = churchDay(today) - (lateDays - 1) * DAY_MS
  return `desde ${WEEKDAYS[new Date(firstLateDay).getUTCDay()]}`
}

export function toNudgeTarget({
  groupId,
  groupName,
  leaderName,
  reportId,
  lateDays
}: LateGroup): NudgeTarget {
  return { groupId, groupName, leaderName, reportId, lateDays }
}
