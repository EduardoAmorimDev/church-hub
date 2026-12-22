export const CHURCH_TIME_ZONE = 'America/Sao_Paulo'

const BANNER_DATE = new Intl.DateTimeFormat('pt-BR', {
  timeZone: CHURCH_TIME_ZONE,
  weekday: 'long',
  day: 'numeric',
  month: 'long'
})

const HOUR = new Intl.DateTimeFormat('en-US', {
  timeZone: CHURCH_TIME_ZONE,
  hour: 'numeric',
  hourCycle: 'h23'
})

/** invariant: the church's time zone and lower case (`domingo, 4 de outubro`). */
export function formatBannerDate(date: Date): string {
  return BANNER_DATE.format(date).toLowerCase()
}

export type Greeting = 'Bom dia' | 'Boa tarde' | 'Boa noite'

// invariant: 05:00–11:59 morning, 12:00–17:59 afternoon, the rest night
// (task Unresolved 5).
export function greetingFor(date: Date): Greeting {
  const hour = Number(HOUR.format(date))
  if (hour >= 5 && hour < 12) return 'Bom dia'
  if (hour >= 12 && hour < 18) return 'Boa tarde'
  return 'Boa noite'
}

/** invariant: the first name only, and the greeting alone without a name. */
export function greetingLine(date: Date, name?: string | null): string {
  const first = name?.trim().split(/\s+/)[0]
  const greeting = greetingFor(date)
  return first ? `${greeting}, ${first}` : greeting
}
