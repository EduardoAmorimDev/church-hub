import type { ISODate } from '../DatePicker.types'
import { formatBR, toISO } from '@church/ui/utils'

// why: the calendar helpers moved to `@church/ui/utils` so molecules
// (DayPicker, WeekNavigator) reach them without importing an organism.
export {
  addDays,
  formatBR,
  fromISO,
  longLabel,
  MONTHS,
  sameDay,
  startOfToday,
  toISO,
  WEEK
} from '@church/ui/utils'

// invariant: Lamb's day is 40px in Painel and the 44px touch target in App.
// Base = App; `panel:` and an ancestor `[data-viewport]` switch to Painel
// (Stack `auto` pattern). Literal so Tailwind sees every class.
export const DAY_SIZE =
  'size-11 panel:not-in-data-[viewport=mobile]:size-10 in-data-[viewport=desktop]:size-10'

// invariant: keeps the day of month, clamped to the target month's last day.
export const addMonths = (date: Date, months: number) => {
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1)
  const last = new Date(
    target.getFullYear(),
    target.getMonth() + 1,
    0
  ).getDate()
  return new Date(
    target.getFullYear(),
    target.getMonth(),
    Math.min(date.getDate(), last)
  )
}

// why: the reason a day cannot be picked, or false; read in the day's name.
export const blockReason = (
  date: Date,
  min: Date | null,
  max: Date | null,
  disabledDates?: (iso: ISODate) => boolean | string
): string | false => {
  if (min && date < min)
    return `Antes de ${formatBR(min)}, a primeira data permitida`
  if (max && date > max)
    return `Depois de ${formatBR(max)}, a última data permitida`
  const blocked = disabledDates?.(toISO(date))
  if (!blocked) return false
  return typeof blocked === 'string' ? blocked : 'Data indisponível'
}

// invariant: one row per week, Sunday first, `null` for padding cells.
export const monthWeeks = (focus: Date) => {
  const first = new Date(focus.getFullYear(), focus.getMonth(), 1)
  const days = new Date(focus.getFullYear(), focus.getMonth() + 1, 0).getDate()
  const cells: (Date | null)[] = Array.from(
    { length: first.getDay() },
    () => null
  )
  for (let day = 1; day <= days; day++)
    cells.push(new Date(focus.getFullYear(), focus.getMonth(), day))
  while (cells.length % 7) cells.push(null)
  const weeks: (Date | null)[][] = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return weeks
}
