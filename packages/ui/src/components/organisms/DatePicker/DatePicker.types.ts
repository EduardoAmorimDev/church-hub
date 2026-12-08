import { ComponentProps } from 'react'

import type { ISODate } from '@church/ui/utils'

export type { ISODate }

export type DateRange = { start: ISODate | null; end: ISODate | null }

export type DatePickerShortcut = 'today' | 'yesterday'

type DatePickerCommon = Omit<
  ComponentProps<'div'>,
  'children' | 'defaultValue' | 'onChange'
> & {
  min?: ISODate
  max?: ISODate
  /** why: `true` or a reason blocks the day; the reason is read in its name
   * and shown in a Tooltip ("Data indisponível" for `true`). */
  disabledDates?: (iso: ISODate) => boolean | string
  /** invariant: `single` applies the day; `range` drafts it as start = end. */
  shortcuts?: DatePickerShortcut[]
  /** invariant: shown above the shortcuts; defaults to "Filtros rápidos". */
  shortcutsLabel?: string
  yearRange?: [number, number]
  initialMonth?: ISODate
  // invariant: called on Esc inside the grid and on "Cancelar" (range); the
  // picker never closes itself.
  onCancel?: () => void
  /** invariant: names the calendar `role="group"`; defaults to "Calendário". */
  label?: string
}

export type DatePickerSingleProps = DatePickerCommon & {
  mode?: 'single'
  value?: ISODate | null
  onChange?: (value: ISODate) => void
}

export type DatePickerRangeProps = DatePickerCommon & {
  mode: 'range'
  // invariant: clicks build a draft (first `start`, then `end`, ascending);
  // only "Aplicar" calls `onChange`, always with both ends.
  value?: DateRange | null
  onChange?: (value: DateRange) => void
}

export type DatePickerProps = DatePickerSingleProps | DatePickerRangeProps
