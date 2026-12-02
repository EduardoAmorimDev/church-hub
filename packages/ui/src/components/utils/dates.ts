/** invariant: a local calendar date `YYYY-MM-DD`, with no time or zone. */
export type ISODate = string

export const MONTHS = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro'
] as const

// invariant: Sunday first, as Lamb's grid; [column header, full name].
export const WEEK = [
  ['dom', 'domingo'],
  ['seg', 'segunda-feira'],
  ['ter', 'terça-feira'],
  ['qua', 'quarta-feira'],
  ['qui', 'quinta-feira'],
  ['sex', 'sexta-feira'],
  ['sáb', 'sábado']
] as const

const pad = (value: number) => String(value).padStart(2, '0')

export const toISO = (date: Date): ISODate =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

// why: anything other than a real `YYYY-MM-DD` day (e.g. "2026-02-31") is
// treated as no value (task Unresolved 5), never as a shifted date.
export const fromISO = (iso: ISODate | null | undefined): Date | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? '')
  if (!match) return null
  const [year, month, day] = match.slice(1).map(Number)
  if (year === undefined || month === undefined || day === undefined)
    return null
  const date = new Date(year, month - 1, day)
  return toISO(date) === iso ? date : null
}

export const formatBR = (date: Date) =>
  `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`

export const longLabel = (date: Date) =>
  `${WEEK[date.getDay()]?.[1]}, ${date.getDate()} de ${MONTHS[date.getMonth()]} de ${date.getFullYear()}`

// why: Figma `mol_core_day_picker` (14288:507) titles the week "Novembro
// 2026": capitalised month, no "de".
export const monthLabel = (date: Date) => {
  const month = MONTHS[date.getMonth()] ?? ''
  return `${month.charAt(0).toUpperCase()}${month.slice(1)} ${date.getFullYear()}`
}

export const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)

export const sameDay = (a: Date | null, b: Date | null) =>
  a !== null && b !== null && toISO(a) === toISO(b)

export const startOfToday = () => {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}
