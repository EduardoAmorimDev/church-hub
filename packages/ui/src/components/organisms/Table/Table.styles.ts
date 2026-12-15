import { tv } from '@church/ui/lib/tailwind-variants'
import { SKELETON_PULSE } from '@church/ui/utils'
import { ColumnDefinition } from './Table.types'

// invariant: Figma Table divider "1 px, some na última linha" in
// border/default; the frame's own border closes the last row.
export const rowSurface = tv({
  base: [
    'border-b border-default bg-surface last:border-b-0',
    'hover:bg-hover'
  ],
  variants: {
    // why: Lamb "linha atenuada (GC inativo)" paints the text text/secondary;
    // a selected row keeps its fill under the pointer, as in Lamb.
    disabled: { true: 'text-secondary' },
    selected: { true: 'bg-selected hover:bg-selected' },
    // why: a clickable row (`onRowClick`) is one target, so it takes the
    // pointer and the focus ring of a control.
    clickable: {
      true: [
        'cursor-pointer',
        'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring'
      ]
    }
  }
})

// invariant: the Cell owns the default height (56, 64 with a paragraph);
// compact is 48 with no vertical padding and dense, code only, 32.
export const densityCell = tv({
  variants: {
    density: {
      default: '',
      compact: 'h-12 py-0',
      dense: 'h-8 py-1'
    }
  },
  defaultVariants: { density: 'default' }
})

// invariant: Figma Table "16 na lateral externa": the outer side of the first
// and last columns, over the Cell's 8px.
export const edgeCell = tv({
  variants: {
    first: { true: 'pl-4' },
    last: { true: 'pr-4' }
  }
})

// why: a `priority: 2` column leaves the layout below 1024 (Figma #69
// "Largura"); the row layout hides each cell, the column layout the column.
export const priorityCell = tv({
  variants: {
    layout: {
      row: '',
      column: ''
    },
    secondary: { true: '', false: '' }
  },
  compoundVariants: [
    { layout: 'row', secondary: true, class: 'hidden desktop-up:table-cell' },
    { layout: 'column', secondary: true, class: 'hidden desktop-up:flex' }
  ]
})

// why: with trailing or leading `priority: 2` columns, the last or first
// column shown below 1024 takes the 16px outer side only there.
export const narrowEdgeCell = tv({
  variants: {
    first: { true: 'pl-4 desktop-up:pl-2' },
    last: { true: 'pr-4 desktop-up:pr-2' }
  }
})

export const columnAlign = tv({
  variants: {
    align: {
      left: '',
      right: 'justify-end text-right tabular-nums'
    }
  },
  defaultVariants: { align: 'left' }
})

export const table = tv({
  slots: {
    // why: Figma #69 "nunca rola na horizontal" on Mobile (user, 2026-12-08);
    // the clip keeps the 16px radius, and from 768 the old scroll stays.
    root: [
      'w-full overflow-hidden tablet-up:overflow-x-auto',
      'rounded-2xl border border-default bg-surface'
    ],
    grid: 'w-full border-collapse text-left',
    columnGrid: 'grid w-full grid-flow-col auto-cols-fr',
    column: 'flex flex-col',
    headerRow: 'border-b border-default bg-subtle',
    caption: 'pb-2 text-left font-medium text-secondary text-size-50',
    selectionColumn: 'w-14 pl-4',
    sortButton: 'inline-flex cursor-pointer items-center gap-1 rounded-sm',
    stateMessage:
      'flex items-center justify-center px-4 py-10 text-secondary text-size-50',
    skeletonCell: 'flex h-14 items-center gap-2 px-2 py-1',
    skeletonCircle: ['size-8 shrink-0 rounded-full bg-hover', SKELETON_PULSE],
    skeletonLines: 'flex flex-col',
    skeletonLine: 'flex h-4 w-12 items-center',
    skeletonBar: ['block h-2.5 w-12 rounded-lg bg-hover', SKELETON_PULSE]
  },
  variants: {
    captionHidden: {
      true: { caption: 'sr-only' }
    }
  }
})

export const edgeOf = (
  columns: ReadonlyArray<ColumnDefinition>,
  index: number,
  selectable: boolean
) => {
  const shown = columns.filter(column => column.priority !== 2)
  const id = columns[index]?.id
  const last = index === columns.length - 1

  return [
    edgeCell({ first: !selectable && index === 0, last }),
    narrowEdgeCell({
      first: !selectable && index !== 0 && shown[0]?.id === id,
      last: !last && shown[shown.length - 1]?.id === id
    })
  ].join(' ')
}
