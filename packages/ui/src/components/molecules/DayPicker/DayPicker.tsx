'use client'

import { useState } from 'react'
import { Icon } from '@church/ui/atoms/Icon'
import { IconButton } from '@church/ui/atoms/IconButton'
import { TYPOGRAPHY_VARIANTS } from '@church/ui/atoms/Typography/data'
import { tv } from '@church/ui/lib/tailwind-variants'
import {
  addDays,
  fromISO,
  ISODate,
  longLabel,
  monthLabel,
  sameDay,
  startOfToday,
  toISO,
  WEEK
} from '@church/ui/utils'

// why: Figma `mol_core_day_picker` (14243:741): 44px days with no gap, the
// weekday letter 4px above a 44px circle; today is a 2px border/control
// ring, the chosen day the platform primary fill. The 4px Event dot sits 4px
// below the circle in every state (`_atom_core_day`, 14288:432).
const dayPicker = tv({
  slots: {
    root: 'flex flex-col gap-3',
    header: 'flex items-center gap-2',
    month: [TYPOGRAPHY_VARIANTS.f3, 'text-primary'],
    days: 'flex items-start',
    day: 'flex w-11 flex-col items-center gap-1 rounded-full bg-transparent p-0',
    letter: [TYPOGRAPHY_VARIANTS.f4, 'text-secondary'],
    circle: [
      'flex size-11 items-center justify-center rounded-full border-2',
      TYPOGRAPHY_VARIANTS.f2,
      'transition-colors'
    ],
    event: 'size-1 rounded-full bg-accent-solid'
  },
  variants: {
    today: {
      true: { circle: 'border-control' },
      false: { circle: 'border-transparent' }
    },
    selected: {
      true: { circle: 'bg-action-primary text-on-primary' },
      false: { circle: 'text-primary hover:bg-hover' }
    }
  },
  defaultVariants: { selected: false, today: false }
})

export type DayPickerProps = {
  value?: ISODate | null
  onChange?: (value: ISODate) => void
  /** invariant: any day of the week to show; defaults to `value` or today. */
  week?: ISODate
  /** invariant: 7 = Sunday to Saturday; 5 = Monday to Friday. */
  days?: 7 | 5
  header?: boolean
  /** invariant: days with a commitment; each gets the accent dot. */
  events?: ISODate[]
  /** invariant: receives the first day of the week the arrows moved to. */
  onWeekChange?: (weekStart: ISODate) => void
  className?: string
}

const weekStartOf = (date: Date, days: 7 | 5) =>
  addDays(date, (days === 5 ? 1 : 0) - date.getDay())

export const DayPicker = ({
  className,
  days = 7,
  events = [],
  header = false,
  onChange,
  onWeekChange,
  value,
  week
}: DayPickerProps) => {
  const today = startOfToday()
  const [own, setOwn] = useState<ISODate | null>(null)
  const current = value !== undefined ? value : own
  const anchor = fromISO(week) ?? fromISO(current) ?? today
  const [ownStart, setOwnStart] = useState(() => weekStartOf(anchor, days))
  // why: a day set from outside brings its week along.
  const [shownValue, setShownValue] = useState(value)
  if (shownValue !== value) {
    setShownValue(value)
    if (fromISO(value)) setOwnStart(weekStartOf(anchor, days))
  }
  const start = week ? weekStartOf(anchor, days) : ownStart
  const chosen = fromISO(current)
  const slots = dayPicker()
  const shown = Array.from({ length: days }, (_, index) =>
    addDays(start, index)
  )

  const move = (step: 1 | -1) => {
    const next = addDays(start, step * 7)
    if (!week) setOwnStart(next)
    onWeekChange?.(toISO(next))
  }

  return (
    <div className={slots.root({ className })}>
      {header && (
        <div className={slots.header()}>
          <IconButton
            aria-label="Semana anterior"
            color="neutral"
            onClick={() => move(-1)}
            size="small"
            variant="transparent"
          >
            <Icon name="chevron_left" />
          </IconButton>
          <span className={slots.month()}>{monthLabel(start)}</span>
          <IconButton
            aria-label="Próxima semana"
            color="neutral"
            onClick={() => move(1)}
            size="small"
            variant="transparent"
          >
            <Icon name="chevron_right" />
          </IconButton>
        </div>
      )}
      <div className={slots.days()}>
        {shown.map(date => {
          const isToday = sameDay(date, today)
          const isSelected = sameDay(date, chosen)
          const hasEvent = events.includes(toISO(date))
          const day = dayPicker({ selected: isSelected, today: isToday })
          return (
            <button
              aria-current={isToday ? 'date' : undefined}
              aria-label={`${longLabel(date)}${hasEvent ? ', com compromisso' : ''}`}
              aria-pressed={isSelected}
              className={day.day()}
              key={toISO(date)}
              onClick={() => {
                if (value === undefined) setOwn(toISO(date))
                onChange?.(toISO(date))
              }}
              type="button"
            >
              <span aria-hidden className={day.letter()}>
                {WEEK[date.getDay()]?.[0].charAt(0).toUpperCase()}
              </span>
              <span aria-hidden className={day.circle()}>
                {date.getDate()}
              </span>
              {hasEvent && (
                <span aria-hidden className={day.event()} data-event />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
