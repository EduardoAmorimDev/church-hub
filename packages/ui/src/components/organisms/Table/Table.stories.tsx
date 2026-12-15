import { useState } from 'react'
import type { Meta, StoryFn, StoryObj } from '@storybook/nextjs'
import { Table } from './Table'
import { tableDensities, tableLayouts, tableStates } from './data'
import { ColumnDefinition, SortDirection, TableRowData } from './Table.types'
import { Icon } from '@church/ui/atoms/Icon'
import { Tag } from '@church/ui/atoms/Tag'

// Synthetic data only — a members table is exactly where real personal data
// would leak into a repository (constitution, Principle V).
const columns: ColumnDefinition[] = [
  { header: 'Nome', id: 'name' },
  { header: 'Ministério', id: 'ministry' },
  { header: 'Situação', id: 'status', sortable: true, sortDirection: 'none' },
  { align: 'right', header: 'Presenças', id: 'attendance' },
  { header: 'Ações', id: 'actions', reorderable: false }
]

const rows: TableRowData[] = [
  {
    cells: {
      actions: {
        actions: [
          {
            'aria-label': 'Editar',
            icon: <Icon name="edit" />,
            onClick: () => {}
          },
          {
            'aria-label': 'Remover',
            icon: <Icon name="delete" />,
            onClick: () => {}
          }
        ],
        type: 'action'
      },
      ministry: {
        icon: <Icon name="music_note" />,
        label: 'Louvor',
        type: 'default'
      },
      name: {
        label: 'Pessoa Exemplo A',
        paragraph: 'Membro desde 2019',
        type: 'avatar'
      },
      attendance: { label: '1.024', type: 'default' },
      status: { tag: <Tag size="small">Ativa</Tag>, type: 'tag' }
    },
    id: 'r1'
  },
  {
    cells: {
      actions: {
        actions: [
          {
            'aria-label': 'Editar',
            icon: <Icon name="edit" />,
            onClick: () => {}
          }
        ],
        type: 'action'
      },
      ministry: { label: 'Diaconia', type: 'default' },
      name: {
        label: 'Pessoa Exemplo B',
        paragraph: 'Membro desde 2021',
        type: 'avatar'
      },
      attendance: { label: '87', type: 'default' },
      status: { tag: <Tag size="small">Ativo</Tag>, type: 'tag' }
    },
    id: 'r2'
  },
  {
    cells: {
      actions: { actions: [], type: 'action' },
      ministry: { label: 'Ensino', type: 'default' },
      name: {
        label: 'Pessoa Exemplo C',
        paragraph: 'Visitante',
        type: 'avatar'
      },
      attendance: { label: '3', type: 'default' },
      status: { tag: <Tag size="small">Inativa</Tag>, type: 'tag' }
    },
    disabled: true,
    id: 'r3'
  }
]

const meta: Meta<typeof Table> = {
  title: 'organisms/Table',
  component: Table,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=13616-5097&m=dev'
    },
    docs: {
      description: {
        component:
          'The Lamb DS `Table` organism (`org_painel_table`, `13616:5097`). Compound API: `Table.Header`, `Table.Body`, `Table.Row`, `Table.Column`, `Table.Head`, `Table.Cell`. Column order and selection live in the root. A column with `priority: 2` is hidden below 1024px, and below 768px the table never scrolls sideways.'
      }
    },
    layout: 'padded'
  },
  args: { caption: 'Membros', columns, rows, selectable: true },
  argTypes: {
    captionHidden: {
      control: 'boolean',
      table: { defaultValue: { summary: 'false' } }
    },
    density: {
      control: 'select',
      options: tableDensities,
      table: {
        type: { summary: tableDensities.join(' | ') },
        defaultValue: { summary: 'default' }
      }
    },
    layout: {
      control: 'select',
      options: tableLayouts,
      table: {
        type: { summary: tableLayouts.join(' | ') },
        defaultValue: { summary: 'row' }
      }
    },
    state: {
      control: 'select',
      options: tableStates,
      table: {
        type: { summary: tableStates.join(' | ') },
        defaultValue: { summary: 'default' }
      }
    },
    selectable: {
      control: 'boolean',
      table: { defaultValue: { summary: 'false' } }
    },
    skeletonCount: {
      control: 'number',
      table: { defaultValue: { summary: '3' } }
    }
  }
}
export default meta

const Selectable: StoryFn<typeof Table> = args => {
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  return (
    <Table
      {...args}
      onSelectionChange={setSelectedIds}
      selectedIds={selectedIds}
    />
  )
}

// invariant: Figma use case `14301:7839`, "Tabela de membros".
export const Default: StoryObj<typeof Table> = { render: Selectable }

const OrderControlled: StoryFn<typeof Table> = args => {
  const [columnOrder, setColumnOrder] = useState<string[]>([
    'status',
    'name',
    'ministry',
    'attendance',
    'actions'
  ])

  return (
    <Table
      {...args}
      columnOrder={columnOrder}
      onColumnOrderChange={setColumnOrder}
    />
  )
}

/** The consumer owns the order, e.g. to restore one saved earlier. */
export const ControlledColumnOrder: StoryObj<typeof Table> = {
  render: OrderControlled
}

export const ColumnLayout: StoryObj<typeof Table> = {
  args: { layout: 'column' },
  render: Selectable
}

/** The single highest-value visual check in the feature: both layouts must be
 * indistinguishable (FR-020). */
export const LayoutParity: StoryFn<typeof Table> = args => (
  <div className="flex flex-col gap-8">
    <section>
      <h3 className="text-neutral-83 text-size-50 mb-2">Row layout</h3>
      <Table {...args} layout="row" />
    </section>
    <section>
      <h3 className="text-neutral-83 text-size-50 mb-2">Column layout</h3>
      <Table {...args} layout="column" />
    </section>
  </div>
)

const PreSelected: StoryFn<typeof Table> = args => {
  const [selectedIds, setSelectedIds] = useState<string[]>(['r1'])

  return (
    <Table
      {...args}
      onSelectionChange={setSelectedIds}
      selectedIds={selectedIds}
    />
  )
}

export const PartialSelection: StoryObj<typeof Table> = { render: PreSelected }

const Sortable: StoryFn<typeof Table> = args => {
  const [sort, setSort] = useState<{ id: string; direction: SortDirection }>({
    direction: 'none',
    id: 'status'
  })

  return (
    <Table
      {...args}
      columns={args.columns.map(column =>
        column.sortable
          ? {
              ...column,
              sortDirection: column.id === sort.id ? sort.direction : 'none'
            }
          : column
      )}
      onSortChange={(id, direction) => setSort({ direction, id })}
    />
  )
}

export const Sorting: StoryObj<typeof Table> = { render: Sortable }

export const Densities: StoryFn<typeof Table> = args => (
  <div className="flex flex-col gap-8">
    {tableDensities.map(density => (
      <Table
        {...args}
        caption={`Densidade ${density}`}
        density={density}
        key={density}
      />
    ))}
  </div>
)

export const CaptionHidden: StoryObj<typeof Table> = {
  args: { captionHidden: true }
}

export const NotSelectable: StoryObj<typeof Table> = {
  args: { selectable: false }
}

export const Empty: StoryObj<typeof Table> = { args: { rows: [] } }

export const Loading: StoryObj<typeof Table> = { args: { state: 'loading' } }

// invariant: Figma use case `14312:6947`, "Tabela carregando": real header,
// skeleton cells, circle and bar in the person column.
export const LoadingWithAvatar: StoryObj<typeof Table> = {
  args: {
    columns: columns.map(
      (column): ColumnDefinition =>
        column.id === 'name' ? { ...column, skeleton: 'avatar' } : column
    ),
    rows: [],
    skeletonCount: 5,
    state: 'loading'
  }
}

export const LoadingMessage: StoryObj<typeof Table> = {
  args: { loadingContent: 'Carregando membros…', state: 'loading' }
}

export const Error: StoryObj<typeof Table> = { args: { state: 'error' } }

// why: a row that opens a record (a drawer) takes a click anywhere in it or
// Enter; the controls of its cells keep their own clicks.
export const ClickableRows: StoryObj<typeof Table> = {
  args: { onRowClick: () => {}, selectable: false }
}

const prioritized: ColumnDefinition[] = columns.map(column =>
  column.id === 'ministry' ? { ...column, priority: 2 } : column
)

export const Priorities: StoryFn<typeof Table> = args => (
  <div className="flex flex-col gap-6">
    {(['desktop', 'tablet', 'mobile'] as const).map(viewport => (
      <div data-viewport={viewport} key={viewport}>
        <Table
          {...args}
          caption={`Membros (${viewport})`}
          columns={prioritized}
        />
      </div>
    ))}
  </div>
)
