'use client'

import { KeyboardEvent, MouseEvent } from 'react'
import { useTableContext } from '../Table.context'
import { rowSurface } from '../Table.styles'
import { TableCell } from './TableCell'
import { TableSelectionCell } from './TableSelectionCell'
import { TableRowData } from '../Table.types'

type TableRowProps = {
  row: TableRowData
}

// invariant: a click from inside one of these belongs to the control, never
// to the row (`onRowClick`).
const CONTROL =
  'a, button, input, select, textarea, label, [role="menu"], [role="menuitem"], [role="checkbox"]'

/** Whether a click on `target` is the row's own, not a cell control's. */
const isRowClick = (row: HTMLElement, target: EventTarget) => {
  // why: React bubbles portalled content through the row; only DOM
  // descendants count as a click on the row.
  if (!(target instanceof Element) || !row.contains(target)) return false
  const control = target.closest(CONTROL)
  return control === null || !row.contains(control)
}

/** Row-composed layout. The row container carries fill, divider and state,
 * which is exactly what the column layout cannot do (FR-021). */
export const TableRow = ({ row }: TableRowProps) => {
  const { columns, isRowSelected, onRowClick, selectable } = useTableContext()
  const selected = isRowSelected(row.id)
  const clickable = onRowClick !== undefined

  const onClick = (event: MouseEvent<HTMLTableRowElement>) => {
    if (isRowClick(event.currentTarget, event.target)) onRowClick?.(row.id)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLTableRowElement>) => {
    if (event.key !== 'Enter' || event.target !== event.currentTarget) return
    event.preventDefault()
    onRowClick?.(row.id)
  }

  return (
    <tr
      aria-selected={selectable ? selected : undefined}
      className={rowSurface({
        clickable,
        disabled: row.disabled === true,
        selected
      })}
      data-disabled={row.disabled === true || undefined}
      data-selected={selected || undefined}
      onClick={clickable ? onClick : undefined}
      onKeyDown={clickable ? onKeyDown : undefined}
      tabIndex={clickable ? 0 : undefined}
    >
      {selectable && <TableSelectionCell row={row} />}
      {columns.map(column => (
        <TableCell column={column} key={column.id} row={row} />
      ))}
    </tr>
  )
}
