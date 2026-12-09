'use client'

import { twMerge } from '@church/ui/lib/tailwind-merge'
import { useTableContext } from '../Table.context'
import { densityCell, edgeOf, priorityCell, table } from '../Table.styles'
import { ColumnDefinition, TableRowData } from '../Table.types'

// invariant: `skeleton: 'avatar'` decides; otherwise the type of the first
// known cell, and with no row to read, a bar (Figma "barra, ou círculo e barra").
const isAvatarColumn = (
  column: ColumnDefinition,
  rows: ReadonlyArray<TableRowData>
) =>
  column.skeleton === 'avatar' ||
  rows.find(row => column.id in row.cells)?.cells[column.id]?.type === 'avatar'

type TableSkeletonBodyProps = {
  count: number
}

export const TableSkeletonBody = ({ count }: TableSkeletonBodyProps) => {
  const { columns, density, rows, selectable } = useTableContext()
  const slots = table()

  return (
    <tbody>
      {Array.from({ length: count }, (_, rowIndex) => (
        <tr aria-hidden="true" data-skeleton="" key={rowIndex}>
          {selectable && <td className={slots.selectionColumn()} />}
          {columns.map((column, index) => (
            <td
              className={
                priorityCell({
                  layout: 'row',
                  secondary: column.priority === 2
                }) || undefined
              }
              key={column.id}
            >
              <div
                className={twMerge(
                  slots.skeletonCell(),
                  densityCell({ density }),
                  edgeOf(columns, index, selectable)
                )}
              >
                {isAvatarColumn(column, rows) && (
                  <span className={slots.skeletonCircle()} />
                )}
                <span className={slots.skeletonLines()}>
                  <span className={slots.skeletonLine()}>
                    <span className={slots.skeletonBar()} />
                  </span>
                  <span className={slots.skeletonLine()}>
                    <span className={slots.skeletonBar()} />
                  </span>
                </span>
              </div>
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  )
}
