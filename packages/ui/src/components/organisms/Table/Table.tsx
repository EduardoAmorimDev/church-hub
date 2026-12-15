'use client'

import { ReactNode, useCallback, useId, useMemo } from 'react'
import { twMerge } from '@church/ui/lib/tailwind-merge'
import { TableProvider } from './Table.context'
import { table as tableStyles } from './Table.styles'
import {
  ColumnDragDropProvider,
  ColumnDragOverlay
} from './hooks/useColumnDragDrop'
import { ColumnPreview } from './components'
import { useColumnOrder } from './hooks/useColumnOrder'
import {
  TableBody,
  TableCell,
  TableColumn,
  TableHead,
  TableHeader,
  TableRow
} from './components'
import {
  TableSelectionCell,
  TableSelectionHead,
  TableSkeletonBody
} from './components'
import { HeaderSelectionState, TableProps } from './Table.types'

type TableRootProps = TableProps & { children?: ReactNode }

const deriveHeaderSelection = (
  selectableIds: ReadonlyArray<string>,
  selected: ReadonlySet<string>
): HeaderSelectionState => {
  if (selectableIds.length === 0) return 'none'

  const count = selectableIds.filter(id => selected.has(id)).length

  if (count === 0) return 'none'

  return count === selectableIds.length ? 'all' : 'partial'
}

export const Table = ({
  caption,
  captionHidden = false,
  children,
  className,
  columnOrder,
  columns,
  density = 'default',
  emptyContent,
  errorContent,
  layout = 'row',
  loadingContent,
  onColumnOrderChange,
  onRowClick,
  onSelectionChange,
  onSortChange,
  rows,
  selectable = false,
  selectedIds,
  skeletonCount = 3,
  state = 'default'
}: TableRootProps) => {
  const slots = tableStyles({ captionHidden })
  const captionId = useId()
  const { columnIds, moveColumn, orderedColumns, setOrder } = useColumnOrder(
    columns,
    onColumnOrderChange,
    columnOrder
  )

  const selected = useMemo(() => new Set(selectedIds ?? []), [selectedIds])
  const selectableIds = useMemo(
    () => rows.filter(row => row.disabled !== true).map(row => row.id),
    [rows]
  )
  const headerSelectionState = deriveHeaderSelection(selectableIds, selected)

  const isRowSelected = useCallback(
    (rowId: string) => selected.has(rowId),
    [selected]
  )

  const toggleRow = useCallback(
    (rowId: string) => {
      const next = new Set(selected)
      if (next.has(rowId)) next.delete(rowId)
      else next.add(rowId)
      onSelectionChange?.(Array.from(next))
    },
    [onSelectionChange, selected]
  )

  // Disabled rows are never picked up by the header checkbox (FR-029).
  const toggleAllRows = useCallback(() => {
    onSelectionChange?.(
      headerSelectionState === 'all' ? [] : [...selectableIds]
    )
  }, [headerSelectionState, onSelectionChange, selectableIds])

  const contextValue = useMemo(
    () => ({
      columns: orderedColumns,
      density,
      headerSelectionState,
      isRowSelected,
      layout,
      moveColumn,
      onRowClick,
      onSortChange,
      rows,
      selectable,
      toggleAllRows,
      toggleRow
    }),
    [
      density,
      headerSelectionState,
      isRowSelected,
      layout,
      moveColumn,
      onRowClick,
      onSortChange,
      orderedColumns,
      rows,
      selectable,
      toggleAllRows,
      toggleRow
    ]
  )

  // why: Figma "cabeçalho real; linhas com células em Skeleton"; a consumer
  // message in `loadingContent` keeps the old single-row state.
  const skeleton =
    layout === 'row' && state === 'loading' && loadingContent === undefined

  const stateContent =
    state === 'loading'
      ? (loadingContent ?? null)
      : state === 'error'
        ? (errorContent ?? 'Não foi possível carregar os dados.')
        : rows.length === 0
          ? (emptyContent ?? 'Nenhum registro encontrado.')
          : null

  // Column headers stay visible in every non-default state so the table's shape
  // remains legible (FR-030).
  const body = skeleton ? (
    <TableSkeletonBody count={skeletonCount} />
  ) : stateContent === null ? (
    <TableBody />
  ) : (
    <tbody>
      <tr>
        <td colSpan={orderedColumns.length + (selectable ? 1 : 0)}>
          <div className={slots.stateMessage()}>{stateContent}</div>
        </td>
      </tr>
    </tbody>
  )

  const defaultComposition =
    layout === 'column' ? (
      <div aria-labelledby={captionId} role="group">
        <div className={slots.caption()} id={captionId}>
          {caption}
        </div>
        <div className={slots.columnGrid()}>
          {selectable && <TableColumn index={-1} />}
          {orderedColumns.map((column, index) => (
            <TableColumn column={column} index={index} key={column.id} />
          ))}
        </div>
      </div>
    ) : (
      <table
        aria-busy={skeleton ? 'true' : undefined}
        className={slots.grid()}
        data-density={density}
      >
        <caption className={slots.caption()}>{caption}</caption>
        <TableHeader />
        {body}
      </table>
    )

  return (
    <TableProvider value={contextValue}>
      <ColumnDragDropProvider columnIds={columnIds} onReorder={setOrder}>
        <div className={twMerge(slots.root(), className)}>
          {children ?? defaultComposition}
          {skeleton && (
            <span className="sr-only" role="status">
              Carregando…
            </span>
          )}
        </div>
        <ColumnDragOverlay>
          {columnId => {
            const dragged = orderedColumns.find(
              column => column.id === columnId
            )

            return dragged === undefined ? null : (
              <ColumnPreview column={dragged} rows={rows} />
            )
          }}
        </ColumnDragOverlay>
      </ColumnDragDropProvider>
    </TableProvider>
  )
}

Table.Body = TableBody
Table.Cell = TableCell
Table.Column = TableColumn
Table.Head = TableHead
Table.Header = TableHeader
Table.Row = TableRow
Table.SelectionCell = TableSelectionCell
Table.SelectionHead = TableSelectionHead
