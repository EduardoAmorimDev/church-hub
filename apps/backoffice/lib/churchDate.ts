import { CHURCH_TIME_ZONE } from '~/lib/greeting'

const DAY_MS = 86_400_000

const CALENDAR_DATE = new Intl.DateTimeFormat('en-CA', {
  timeZone: CHURCH_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
})

const CLOCK = new Intl.DateTimeFormat('en-GB', {
  timeZone: CHURCH_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
})

/** invariant: the church's time zone, as `HH:mm`. */
export function churchTime(date: Date): string {
  return CLOCK.format(date)
}

/** The church's calendar day of `now`, as `YYYY-MM-DD`. */
export function churchToday(now: Date): string {
  return CALENDAR_DATE.format(now)
}

/** invariant: plain calendar arithmetic over `YYYY-MM-DD`, free of offsets. */
export function daysBefore(day: string, days: number): string {
  const time = Date.parse(`${day}T00:00:00Z`)
  return new Date(time - days * DAY_MS).toISOString().slice(0, 10)
}
