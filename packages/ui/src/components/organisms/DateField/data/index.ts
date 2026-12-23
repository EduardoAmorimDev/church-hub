import {
  blockReason,
  formatBR,
  fromISO,
  toISO
} from '@church/ui/organisms/DatePicker'
import type { ISODate } from '@church/ui/organisms/DatePicker'

export const FORMAT_HINT = 'Use dia, mês e ano.'
export const INCOMPLETE_DATE = 'Data incompleta. Use dd/mm/aaaa.'
export const NONEXISTENT_DATE = 'Essa data não existe. Confira dia e mês.'

/** invariant: only digits count, at most 8; the slashes come by themselves
 * ("1503" → "15/03", "15032026" → "15/03/2026"). */
export const maskBR = (raw: string) => {
  const digits = raw.replace(/\D/g, '').slice(0, 8)
  if (digits.length > 4)
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`
  if (digits.length > 2) return `${digits.slice(0, 2)}/${digits.slice(2)}`
  return digits
}

// why: `setFullYear` keeps years below 100 from shifting to 19xx, and the
// ISO round trip rejects years the `YYYY-MM-DD` value cannot hold.
export const parseBR = (text: string): { date: Date } | { error: string } => {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text)
  if (!match) return { error: INCOMPLETE_DATE }
  const [day = 0, month = 0, year = 0] = match.slice(1).map(Number)
  const date = new Date(2000, 0, 1)
  date.setFullYear(year, month - 1, day)
  const exists =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day &&
    fromISO(toISO(date)) !== null
  return exists ? { date } : { error: NONEXISTENT_DATE }
}

type Limits = {
  min?: ISODate
  max?: ISODate
  disabledDates?: (iso: ISODate) => boolean | string
}

/** The date a complete text stands for, or why it is refused. */
export const readDate = (
  text: string,
  { min, max, disabledDates }: Limits
): { iso: ISODate } | { error: string } => {
  const parsed = parseBR(text)
  if ('error' in parsed) return parsed
  const reason = blockReason(
    parsed.date,
    fromISO(min),
    fromISO(max),
    disabledDates
  )
  return reason ? { error: `${reason}.` } : { iso: toISO(parsed.date) }
}

/** invariant: what a form holds for the text on screen: an ISO date, `null`
 * when empty, or the refused text itself, which a schema must reject. */
export const formValueOf = (text: string, limits: Limits): string | null => {
  if (text === '') return null
  const read = readDate(text, limits)
  return 'iso' in read ? read.iso : text
}

/** The rule behind `rules`: `true`, or why the held text is no date. */
export const checkFormValue = (
  value: unknown,
  limits: Limits
): string | true => {
  if (typeof value !== 'string' || value === '' || fromISO(value)) return true
  const read = readDate(value, limits)
  return 'error' in read ? read.error : INCOMPLETE_DATE
}

export const formatISO = (iso: ISODate | null | undefined) => {
  const date = fromISO(iso)
  return date ? formatBR(date) : ''
}
