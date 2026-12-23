import { useState } from 'react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Table } from './Table'
import { ColumnPreview } from './components'
import { useTableContext } from './Table.context'
import { ColumnDefinition, TableRowData } from './Table.types'

const columns: ColumnDefinition[] = [
  { header: 'Nome', id: 'name' },
  { header: 'Ministério', id: 'ministry' },
  {
    header: 'Situação',
    id: 'status',
    sortable: true,
    sortDirection: 'ascending'
  }
]

const rows: TableRowData[] = [
  {
    cells: {
      ministry: { label: 'Louvor', type: 'default' },
      name: { label: 'Pessoa Exemplo A', paragraph: 'Membro', type: 'default' },
      status: { label: 'Ativa', type: 'default' }
    },
    id: 'r1'
  },
  {
    cells: {
      ministry: { label: 'Diaconia', type: 'default' },
      name: { label: 'Pessoa Exemplo B', paragraph: 'Membro', type: 'default' },
      status: { label: 'Ativo', type: 'default' }
    },
    id: 'r2'
  },
  {
    cells: {
      ministry: { label: 'Ensino', type: 'default' },
      name: {
        label: 'Pessoa Exemplo C',
        paragraph: 'Visitante',
        type: 'default'
      },
      status: { label: 'Inativa', type: 'default' }
    },
    disabled: true,
    id: 'r3'
  }
]

const pulsingIn = (part: Element | null | undefined) =>
  Array.from(
    part?.querySelectorAll('.motion-safe\\:animate-skeleton-pulse') ?? []
  )

const ControlledTable = ({
  initialSelection = [],
  ...props
}: { initialSelection?: string[] } & Partial<
  React.ComponentProps<typeof Table>
>) => {
  const [selectedIds, setSelectedIds] = useState<string[]>(initialSelection)

  return (
    <Table
      caption="Membros"
      columns={columns}
      onSelectionChange={setSelectedIds}
      rows={rows}
      // why: `selectable` defaults to false (C38); these specs exercise the
      // selection column unless a case turns it off.
      selectable
      selectedIds={selectedIds}
      {...props}
    />
  )
}

/** Exposes the context's reorder path so the ordering logic can be driven
 * directly — jsdom has no layout, so a simulated pointer drag would only prove
 * that the mocks work (research.md R6). */
const ReorderProbe = ({ from, to }: { from: string; to: string }) => {
  const { columns: ordered, moveColumn } = useTableContext()

  return (
    <>
      <button onClick={() => moveColumn(from, to)} type="button">
        mover
      </button>
      <output data-testid="order">{ordered.map(c => c.id).join(',')}</output>
    </>
  )
}

describe('Table', () => {
  describe('composition guard', () => {
    it.each([
      ['Table.Header', <Table.Header key="h" />],
      ['Table.Body', <Table.Body key="b" />]
    ])('throws when %s renders outside the root', (_name, element) => {
      const consoleError = jest
        .spyOn(console, 'error')
        .mockImplementation(() => {})

      expect(() => render(element)).toThrow(/must be rendered inside <Table>/)

      consoleError.mockRestore()
    })
  })

  describe('table semantics (FR-011, FR-012)', () => {
    it('exposes the table with its caption as the accessible name', () => {
      render(<ControlledTable />)

      expect(screen.getByRole('table', { name: 'Membros' })).toBeInTheDocument()
    })

    it('exposes one column header per column plus the selection column', () => {
      render(<ControlledTable />)

      expect(screen.getAllByRole('columnheader')).toHaveLength(
        columns.length + 1
      )
    })

    it('associates each header with its column via scope', () => {
      render(<ControlledTable />)

      screen
        .getAllByRole('columnheader')
        .forEach(header => expect(header).toHaveAttribute('scope', 'col'))
    })

    it('renders one cell per column in every row', () => {
      render(<ControlledTable />)
      const bodyRows = screen.getAllByRole('row').slice(1)

      bodyRows.forEach(row =>
        expect(within(row).getAllByRole('cell')).toHaveLength(
          columns.length + 1
        )
      )
    })
  })

  describe('sort exposure (FR-013)', () => {
    it('exposes the current sort direction on a sortable column', () => {
      render(<ControlledTable />)

      expect(
        screen.getByRole('columnheader', { name: /Situação/ })
      ).toHaveAttribute('aria-sort', 'ascending')
    })

    it('exposes no sort attribute on a non-sortable column', () => {
      render(<ControlledTable />)

      expect(
        screen.getByRole('columnheader', { name: /Nome/ })
      ).not.toHaveAttribute('aria-sort')
    })
  })

  describe('layout parity (FR-020)', () => {
    it('renders the same cell content in both layouts', () => {
      const { unmount } = render(<ControlledTable layout="row" />)
      const rowTexts = screen
        .getAllByText(
          /Pessoa Exemplo A|Pessoa Exemplo B|Pessoa Exemplo C|Louvor/
        )
        .map(node => node.textContent)
      unmount()

      render(<ControlledTable layout="column" />)
      const columnTexts = screen
        .getAllByText(
          /Pessoa Exemplo A|Pessoa Exemplo B|Pessoa Exemplo C|Louvor/
        )
        .map(node => node.textContent)

      expect(columnTexts.sort()).toEqual(rowTexts.sort())
    })

    it('renders the selection column in both layouts', () => {
      const { unmount } = render(<ControlledTable layout="row" />)
      const rowCheckboxes = screen.getAllByRole('checkbox').length
      unmount()

      render(<ControlledTable layout="column" />)

      expect(screen.getAllByRole('checkbox')).toHaveLength(rowCheckboxes)
    })

    it('applies the row fill and divider tokens in both layouts', () => {
      const { unmount } = render(<ControlledTable layout="row" />)
      const rowSurface = screen.getAllByRole('row')[1]
      expect(rowSurface).toHaveClass('bg-surface', 'border-b', 'border-default')
      unmount()

      render(<ControlledTable layout="column" />)
      const cell = screen
        .getByText('Pessoa Exemplo A')
        .closest('[class*="border-default"]')

      expect(cell).not.toBeNull()
      expect(cell).toHaveClass('bg-surface', 'border-b', 'last:border-b-0')
    })
  })

  describe('row treatment in the column layout (FR-021)', () => {
    it('marks every cell of a selected row, since no element spans the row', () => {
      render(<ControlledTable initialSelection={['r1']} layout="column" />)

      const marked = document.querySelectorAll('[data-selected="true"]')

      // One per column plus the selection cell — the whole row is marked.
      expect(marked).toHaveLength(columns.length + 1)
    })

    it('marks every cell of a disabled row', () => {
      render(<ControlledTable layout="column" />)

      expect(document.querySelectorAll('[data-disabled="true"]')).toHaveLength(
        columns.length + 1
      )
    })
  })

  describe('selection (FR-017, FR-018, FR-019)', () => {
    it('renders a selection checkbox in the header and in every row', () => {
      render(<ControlledTable />)

      expect(screen.getAllByRole('checkbox')).toHaveLength(rows.length + 1)
    })

    it('starts with the header checkbox unchecked', () => {
      render(<ControlledTable />)

      expect(
        screen.getByRole('checkbox', { name: 'Selecionar todos' })
      ).toHaveAttribute('data-state', 'unchecked')
    })

    it('moves the header checkbox to the partial state on a partial selection', () => {
      render(<ControlledTable initialSelection={['r1']} />)

      expect(
        screen.getByRole('checkbox', { name: 'Selecionar todos' })
      ).toHaveAttribute('data-state', 'indeterminate')
    })

    it('shows the header checkbox checked when every selectable row is selected', () => {
      render(<ControlledTable initialSelection={['r1', 'r2']} />)

      expect(
        screen.getByRole('checkbox', { name: 'Selecionar todos' })
      ).toHaveAttribute('data-state', 'checked')
    })

    it('selects and clears every selectable row from the header checkbox', async () => {
      const user = userEvent.setup()
      render(<ControlledTable />)
      const header = screen.getByRole('checkbox', {
        name: 'Selecionar todos'
      })

      await user.click(header)
      expect(header).toHaveAttribute('data-state', 'checked')

      await user.click(header)
      expect(header).toHaveAttribute('data-state', 'unchecked')
    })

    it('round-trips a single row selection', async () => {
      const user = userEvent.setup()
      render(<ControlledTable />)
      const rowCheckbox = screen.getByRole('checkbox', {
        name: 'Selecionar Pessoa Exemplo A'
      })

      await user.click(rowCheckbox)

      expect(rowCheckbox).toHaveAttribute('data-state', 'checked')
    })
  })

  describe('disabled rows (FR-029)', () => {
    it('never selects a disabled row from the header checkbox', async () => {
      const user = userEvent.setup()
      render(<ControlledTable />)

      await user.click(
        screen.getByRole('checkbox', { name: 'Selecionar todos' })
      )

      expect(
        screen.getByRole('checkbox', { name: 'Selecionar Pessoa Exemplo C' })
      ).toHaveAttribute('data-state', 'unchecked')
    })

    it('does not respond to a click on a disabled row checkbox', async () => {
      const user = userEvent.setup()
      render(<ControlledTable />)
      const disabledCheckbox = screen.getByRole('checkbox', {
        name: 'Selecionar Pessoa Exemplo C'
      })

      await user.click(disabledCheckbox)

      expect(disabledCheckbox).toHaveAttribute('data-state', 'unchecked')
    })
  })

  describe('column reordering (FR-023, FR-025, FR-026, FR-031)', () => {
    it('moves a column and reports the resulting order', async () => {
      const user = userEvent.setup()
      const onColumnOrderChange = jest.fn()
      render(
        <ControlledTable onColumnOrderChange={onColumnOrderChange}>
          <ReorderProbe from="name" to="status" />
        </ControlledTable>
      )

      await user.click(screen.getByRole('button', { name: 'mover' }))

      expect(onColumnOrderChange).toHaveBeenCalledWith([
        'ministry',
        'status',
        'name'
      ])
      expect(screen.getByTestId('order')).toHaveTextContent(
        'ministry,status,name'
      )
    })

    it('preserves row selection across a reorder', async () => {
      const user = userEvent.setup()
      render(
        <ControlledTable initialSelection={['r1']}>
          <ReorderProbe from="name" to="status" />
        </ControlledTable>
      )

      await user.click(screen.getByRole('button', { name: 'mover' }))

      expect(screen.getByTestId('order')).toHaveTextContent(
        'ministry,status,name'
      )
    })

    it('leaves the order unchanged when a target column is unknown', async () => {
      const user = userEvent.setup()
      const onColumnOrderChange = jest.fn()
      render(
        <ControlledTable onColumnOrderChange={onColumnOrderChange}>
          <ReorderProbe from="name" to="coluna-inexistente" />
        </ControlledTable>
      )

      await user.click(screen.getByRole('button', { name: 'mover' }))

      expect(onColumnOrderChange).not.toHaveBeenCalled()
      expect(screen.getByTestId('order')).toHaveTextContent(
        'name,ministry,status'
      )
    })

    it('leaves the order unchanged when a column is moved onto itself', async () => {
      const user = userEvent.setup()
      const onColumnOrderChange = jest.fn()
      render(
        <ControlledTable onColumnOrderChange={onColumnOrderChange}>
          <ReorderProbe from="name" to="name" />
        </ControlledTable>
      )

      await user.click(screen.getByRole('button', { name: 'mover' }))

      expect(onColumnOrderChange).not.toHaveBeenCalled()
    })

    it('renders a controlled columnOrder', () => {
      render(
        <ControlledTable columnOrder={['status', 'name', 'ministry']}>
          <ReorderProbe from="name" to="status" />
        </ControlledTable>
      )

      expect(screen.getByTestId('order')).toHaveTextContent(
        'status,name,ministry'
      )
    })

    it('ignores unknown ids and appends omitted columns of a controlled order', () => {
      render(
        <ControlledTable columnOrder={['coluna-removida', 'status']}>
          <ReorderProbe from="name" to="status" />
        </ControlledTable>
      )

      expect(screen.getByTestId('order')).toHaveTextContent(
        'status,name,ministry'
      )
    })

    it('reports a move from a controlled order', async () => {
      const user = userEvent.setup()
      const onColumnOrderChange = jest.fn()
      render(
        <ControlledTable
          columnOrder={['status', 'name', 'ministry']}
          onColumnOrderChange={onColumnOrderChange}
        >
          <ReorderProbe from="status" to="ministry" />
        </ControlledTable>
      )

      await user.click(screen.getByRole('button', { name: 'mover' }))

      expect(onColumnOrderChange).toHaveBeenCalledWith([
        'name',
        'ministry',
        'status'
      ])
    })
  })

  describe('drag affordance (FR-024, FR-028)', () => {
    it('renders a focusable drag handle for every reorderable column', async () => {
      const user = userEvent.setup()
      render(<ControlledTable />)
      const handles = screen.getAllByRole('button', {
        name: /^Reordenar coluna/
      })

      expect(handles).toHaveLength(columns.length)

      await user.tab()
      expect(document.activeElement).not.toBe(document.body)
    })

    it('drag handle focus ring is the platform focus/ring F52', () => {
      render(<ControlledTable />)
      const [handle] = screen.getAllByRole('button', {
        name: /^Reordenar coluna/
      })

      expect(handle).toHaveClass(
        'focus-visible:ring-2',
        'focus-visible:ring-focus-ring'
      )
      expect(handle).not.toHaveClass('focus-visible:ring-neutral-999')
    })

    it('renders no drag handle for a non-reorderable column', () => {
      render(
        <ControlledTable
          columns={[{ header: 'Fixa', id: 'fixa', reorderable: false }]}
        />
      )

      expect(
        screen.queryByRole('button', { name: /^Reordenar coluna/ })
      ).not.toBeInTheDocument()
    })

    it('gives the drag handle a visible focus indicator', () => {
      render(<ControlledTable />)

      expect(
        screen.getAllByRole('button', { name: /^Reordenar coluna/ })[0]
          .className
      ).toContain('focus-visible:ring-2')
    })
  })

  describe('table states (FR-030)', () => {
    it.each([
      ['loading' as const, 'Carregando…'],
      ['error' as const, 'Não foi possível carregar os dados.']
    ])('keeps the column headers visible in the %s state', (state, message) => {
      render(<ControlledTable state={state} />)

      expect(screen.getAllByRole('columnheader')).toHaveLength(
        columns.length + 1
      )
      expect(screen.getByText(message)).toBeInTheDocument()
    })

    it('keeps the column headers visible when there are no rows', () => {
      render(<ControlledTable rows={[]} />)

      expect(screen.getAllByRole('columnheader')).toHaveLength(
        columns.length + 1
      )
      expect(
        screen.getByText('Nenhum registro encontrado.')
      ).toBeInTheDocument()
    })
  })

  describe('defensive rendering (FR-031)', () => {
    it('renders with no columns without throwing', () => {
      expect(() =>
        render(<ControlledTable columns={[]} rows={[]} />)
      ).not.toThrow()
    })

    it('renders with no rows without throwing', () => {
      expect(() => render(<ControlledTable rows={[]} />)).not.toThrow()
    })

    it('renders an empty cell when a row is missing a column key', () => {
      render(
        <ControlledTable
          rows={[
            { cells: { name: { label: 'Só nome', type: 'default' } }, id: 'r9' }
          ]}
        />
      )
      const bodyRow = screen.getAllByRole('row')[1]

      // Still one cell per column: the missing values must not shift the
      // remaining ones into neighbouring columns.
      expect(within(bodyRow).getAllByRole('cell')).toHaveLength(
        columns.length + 1
      )
      expect(screen.getByText('Só nome')).toBeInTheDocument()
    })
  })

  // Regression: after a drop, the body cells must land in the new order too —
  // reporting the new order is not the same as rendering it.
  describe('a completed reorder moves header and body together', () => {
    // why: Material Symbols are ligatures, so the icon names of the drag handle
    // and sort button are part of textContent and would pollute the label.
    const headerOrder = () =>
      screen
        .getAllByRole('columnheader')
        .map(header =>
          header.textContent
            ?.replace(
              /drag_indicator|unfold_more|arrow_upward|arrow_downward/g,
              ''
            )
            .trim()
        )
        .filter(text => text !== '')

    const firstBodyRowOrder = () =>
      within(screen.getAllByRole('row')[1])
        .getAllByRole('cell')
        .map(cell => cell.textContent?.trim())
        .filter(text => text !== '')

    it('reorders the body cells, not only the headers', async () => {
      const user = userEvent.setup()
      render(
        <ControlledTable>
          <table>
            <Table.Header />
            <Table.Body />
          </table>
          <ReorderProbe from="name" to="status" />
        </ControlledTable>
      )

      expect(headerOrder()).toEqual(['Nome', 'Ministério', 'Situação'])
      expect(firstBodyRowOrder()).toEqual([
        'Pessoa Exemplo AMembro',
        'Louvor',
        'Ativa'
      ])

      await user.click(screen.getByRole('button', { name: 'mover' }))

      expect(headerOrder()).toEqual(['Ministério', 'Situação', 'Nome'])
      expect(firstBodyRowOrder()).toEqual([
        'Louvor',
        'Ativa',
        'Pessoa Exemplo AMembro'
      ])
    })
  })

  // Regression: dragging a column used to move only its header, because the
  // sortable was registered on the header cell in both layouts.
  describe('a drag moves the whole column, not just its header', () => {
    it('previews the header and one cell per row', () => {
      render(<ColumnPreview column={columns[0]} rows={rows} />)
      const preview = screen.getByTestId('column-preview')

      expect(within(preview).getByText('Nome')).toBeInTheDocument()
      expect(within(preview).getByText('Pessoa Exemplo A')).toBeInTheDocument()
      expect(within(preview).getByText('Pessoa Exemplo B')).toBeInTheDocument()
      expect(within(preview).getByText('Pessoa Exemplo C')).toBeInTheDocument()
    })

    it('previews an empty cell for a row missing the column key', () => {
      render(
        <ColumnPreview
          column={columns[0]}
          rows={[{ cells: {}, id: 'vazia' }]}
        />
      )
      const preview = screen.getByTestId('column-preview')

      // Header plus exactly one cell, so the preview keeps the column's height
      // instead of collapsing where data is missing.
      expect(preview.childElementCount).toBe(2)
    })

    it('keeps every cell of a column inside the container that carries its drag handle', () => {
      render(<ControlledTable layout="column" />)
      const handle = screen.getByRole('button', {
        name: 'Reordenar coluna Nome'
      })
      const container = handle.closest('[role="presentation"]')

      expect(container).not.toBeNull()

      // The sortable is registered on this container, so everything inside it
      // travels with the drag — header and all three data cells.
      rows.forEach(row => {
        const cell = row.cells['name']
        if (cell !== undefined && cell.type === 'default') {
          expect(
            within(container as HTMLElement).getByText(cell.label)
          ).toBeInTheDocument()
        }
      })
    })
  })
  describe('Lamb alignment (C36-C38)', () => {
    const bodyRows = () => screen.getAllByRole('row').slice(1)

    it.each([
      ['compact' as const, 'h-12'],
      ['dense' as const, 'h-8']
    ])('density %s: every row measures %s', (density, height) => {
      render(<ControlledTable density={density} selectable={false} />)

      bodyRows().forEach(row =>
        within(row)
          .getAllByRole('cell')
          .forEach(cell => expect(cell.firstElementChild).toHaveClass(height))
      )
    })

    it('density defaults to 56px rows, 64px for a cell with a paragraph', () => {
      render(<ControlledTable selectable={false} />)

      bodyRows().forEach(row => {
        const [name, ...others] = within(row).getAllByRole('cell')
        expect(name.firstElementChild).toHaveClass('h-16')
        others.forEach(cell =>
          expect(cell.firstElementChild).toHaveClass('h-14')
        )
      })
    })

    it('row states: header border and surface, hover, aria-selected with bg-selected', () => {
      render(<ControlledTable initialSelection={['r1']} />)
      const [headerRow, ...rowsInBody] = screen.getAllByRole('row')

      expect(headerRow).toHaveClass('border-b', 'border-default', 'bg-subtle')

      const [selectedRow, ...otherRows] = rowsInBody
      expect(selectedRow).toHaveAttribute('aria-selected', 'true')
      expect(selectedRow).toHaveClass('bg-selected', 'hover:bg-selected')
      otherRows.forEach(row => {
        expect(row).toHaveClass('hover:bg-hover')
        expect(row).not.toHaveAttribute('aria-selected', 'true')
        expect(row).not.toHaveClass('bg-selected')
      })
    })

    it('row states: the column layout paints every cell of a selected row', () => {
      render(<ControlledTable initialSelection={['r1']} layout="column" />)
      const marked = document.querySelectorAll('[data-selected="true"]')

      expect(marked.length).toBeGreaterThan(0)
      marked.forEach(cell => expect(cell).toHaveClass('bg-selected'))
    })

    it('caption is visible by default and captionHidden hides it', () => {
      const { unmount } = render(<ControlledTable />)
      const caption = screen.getByText('Membros')

      expect(caption.tagName).toBe('CAPTION')
      expect(caption).not.toHaveClass('sr-only')
      expect(screen.getByRole('table', { name: 'Membros' })).toBeInTheDocument()
      unmount()

      render(<ControlledTable captionHidden />)

      expect(screen.getByText('Membros')).toHaveClass('sr-only')
      expect(screen.getByRole('table', { name: 'Membros' })).toBeInTheDocument()
    })

    it('align right: right-aligned columns use tabular-nums and the selection column is 56 wide', () => {
      render(
        <ControlledTable
          columns={[
            { header: 'Nome', id: 'name' },
            { align: 'right', header: 'Valor', id: 'amount' }
          ]}
          rows={[
            {
              cells: {
                name: { label: 'Membro fictício', type: 'default' },
                amount: { label: '1.234', type: 'default' }
              },
              id: 'f1'
            }
          ]}
        />
      )
      const [selectionHead, nameHead, valueHead] =
        screen.getAllByRole('columnheader')
      const [selectionCell, nameCell, valueCell] = within(
        screen.getAllByRole('row')[1]
      ).getAllByRole('cell')

      expect(selectionHead).toHaveClass('w-14')
      expect(selectionCell).toHaveClass('w-14')
      expect(valueHead).toHaveClass('text-right', 'tabular-nums')
      expect(valueCell).toHaveClass('text-right', 'tabular-nums')
      expect(nameHead).not.toHaveClass('tabular-nums')
      expect(nameCell).not.toHaveClass('tabular-nums')
    })

    it.each([
      ['none' as const, 'unfold_more', 'ascending'],
      ['ascending' as const, 'arrow_upward', 'descending'],
      ['descending' as const, 'arrow_downward', 'ascending']
    ])(
      'sort cycle: from %s (icon %s) the sort button reports %s',
      async (from, glyph, next) => {
        const user = userEvent.setup()
        const onSortChange = jest.fn()
        render(
          <ControlledTable
            columns={[
              { header: 'Nome', id: 'name' },
              {
                header: 'Situação',
                id: 'status',
                sortable: true,
                sortDirection: from
              }
            ]}
            onSortChange={onSortChange}
          />
        )
        const header = screen.getByRole('columnheader', { name: /Situação/ })
        const sortButton = within(header).getByRole('button', {
          name: 'Situação'
        })

        expect(header).toHaveAttribute('aria-sort', from)
        expect(within(sortButton).getByText(glyph)).toHaveClass('text-icon-16!')

        await user.click(sortButton)

        expect(onSortChange).toHaveBeenCalledTimes(1)
        expect(onSortChange).toHaveBeenCalledWith('status', next)
      }
    )

    it('sort cycle: a sortable column without a direction starts at none', async () => {
      const user = userEvent.setup()
      const onSortChange = jest.fn()
      render(
        <ControlledTable
          columns={[{ header: 'Nome', id: 'name', sortable: true }]}
          onSortChange={onSortChange}
        />
      )
      const header = screen.getByRole('columnheader', { name: /Nome/ })

      expect(header).toHaveAttribute('aria-sort', 'none')
      await user.click(within(header).getByRole('button', { name: 'Nome' }))

      expect(onSortChange).toHaveBeenCalledWith('name', 'ascending')
    })

    it('sort cycle: a column that is not sortable has no sort button', () => {
      render(<ControlledTable />)

      expect(
        within(screen.getByRole('columnheader', { name: /Nome/ })).queryByRole(
          'button',
          { name: 'Nome' }
        )
      ).not.toBeInTheDocument()
    })

    it('selection labels: each row names its first column, the header selects all', () => {
      render(<ControlledTable />)

      expect(
        screen.getByRole('checkbox', { name: 'Selecionar todos' })
      ).toBeInTheDocument()
      ;['Pessoa Exemplo A', 'Pessoa Exemplo B', 'Pessoa Exemplo C'].forEach(
        name =>
          expect(
            screen.getByRole('checkbox', { name: `Selecionar ${name}` })
          ).toBeInTheDocument()
      )
    })

    it('selectable default is false', () => {
      render(<Table caption="Membros" columns={columns} rows={rows} />)

      expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
      expect(screen.getAllByRole('columnheader')).toHaveLength(columns.length)
    })

    it('empty state: padding 40/16 in text-secondary', () => {
      render(<ControlledTable rows={[]} />)

      expect(screen.getByText('Nenhum registro encontrado.')).toHaveClass(
        'px-4',
        'py-10',
        'text-secondary'
      )
    })
  })
  describe('organisms stage (figma-audit-organisms)', () => {
    // invariant: synthetic data only (constitution, Principle V).
    const FAKE_COLUMNS: ColumnDefinition[] = [
      { header: 'Pessoa', id: 'person' },
      { header: 'Grupo', id: 'group' },
      { header: 'Situação', id: 'status' },
      { header: 'Ações', id: 'actions' }
    ]
    const FAKE_ROWS: TableRowData[] = [
      {
        cells: {
          person: { label: 'Pessoa Exemplo', type: 'avatar' },
          group: { label: 'Grupo Exemplo', type: 'default' },
          status: { tag: 'Ativo', type: 'tag' },
          actions: { actions: [], type: 'action' }
        },
        id: 'fake-1'
      },
      {
        cells: {
          person: { label: 'Pessoa Exemplo B', type: 'avatar' },
          group: { label: 'Grupo Exemplo B', type: 'default' },
          status: { tag: 'Inativo', type: 'tag' },
          actions: { actions: [], type: 'action' }
        },
        id: 'fake-2'
      }
    ]
    const renderFake = (props: Partial<React.ComponentProps<typeof Table>>) =>
      render(
        <Table
          caption="Tabela de exemplo"
          columns={FAKE_COLUMNS}
          rows={FAKE_ROWS}
          {...props}
        />
      )
    const rootOf = () => {
      const root = screen.getByRole('table').parentElement
      if (!root) throw new Error('no root')
      return root
    }

    it('O049 the root is a bordered block with rounded-2xl that clips', () => {
      renderFake({})

      expect(rootOf()).toHaveClass(
        'rounded-2xl',
        'border',
        'border-default',
        'bg-surface',
        'overflow-hidden',
        'tablet-up:overflow-x-auto'
      )
    })

    it('O050 the header row is bg-subtle with 14px medium labels, 40px tall', () => {
      renderFake({})
      const headerRow = screen.getAllByRole('row')[0]
      const label = within(headerRow).getByText('Grupo')

      expect(headerRow).toHaveClass('bg-subtle')
      expect(headerRow).not.toHaveClass('bg-surface')
      expect(label).toHaveClass('text-size-50', 'font-medium', 'text-secondary')
      expect(label).not.toHaveClass('text-size-25')
      expect(label.parentElement?.parentElement).toHaveClass('h-10')
    })

    it.each([
      ['default' as const, ['h-14', 'px-2', 'py-1'], 'h-12'],
      ['compact' as const, ['h-12', 'px-2', 'py-0'], 'h-14'],
      ['dense' as const, ['h-8', 'py-1'], 'h-14']
    ])('O051 density %s data cells', (density, classes, absent) => {
      renderFake({ density })
      const cell = within(screen.getAllByRole('row')[1]).getByText(
        'Grupo Exemplo'
      ).parentElement?.parentElement

      expect(cell).toHaveClass(...classes)
      expect(cell).not.toHaveClass(absent)
    })

    it('O051 a paragraph cell in the default density is 64px', () => {
      renderFake({
        rows: [
          {
            cells: {
              group: {
                label: 'Grupo Exemplo',
                paragraph: 'Linha de exemplo',
                type: 'default'
              }
            },
            id: 'fake-p'
          }
        ]
      })
      const cell =
        screen.getByText('Grupo Exemplo').parentElement?.parentElement

      expect(cell).toHaveClass('h-16')
      expect(cell).not.toHaveClass('h-14')
    })

    it('O052 the first column pads 16 on the left and the last 16 on the right', () => {
      renderFake({})
      const [header, row] = screen.getAllByRole('row')
      const heads = within(header).getAllByRole('columnheader')
      const cells = within(row).getAllByRole('cell')

      expect(heads[0].firstElementChild).toHaveClass('pl-4')
      expect(heads[0].firstElementChild).not.toHaveClass('pr-4')
      expect(heads[3].firstElementChild).toHaveClass('pr-4')
      expect(heads[1].firstElementChild).not.toHaveClass('pl-4')
      expect(cells[0].firstElementChild).toHaveClass('pl-4')
      expect(cells[3].firstElementChild).toHaveClass('pr-4')
      expect(cells[1].firstElementChild).not.toHaveClass('pl-4')
      expect(cells[1].firstElementChild).not.toHaveClass('pr-4')
    })

    it('O052 with selection, the selection column takes the outer 16', () => {
      renderFake({ selectable: true, selectedIds: [] })
      const [header, row] = screen.getAllByRole('row')
      const [selectionHead, firstHead] =
        within(header).getAllByRole('columnheader')
      const [selectionCell, firstCell] = within(row).getAllByRole('cell')

      expect(selectionHead).toHaveClass('pl-4')
      expect(selectionCell).toHaveClass('pl-4')
      expect(firstHead.firstElementChild).not.toHaveClass('pl-4')
      expect(firstCell.firstElementChild).not.toHaveClass('pl-4')
    })

    it('O053 rows are bg-surface with a border-default divider, none on the last', () => {
      renderFake({})
      const row = screen.getAllByRole('row')[1]

      expect(row).toHaveClass(
        'bg-surface',
        'border-b',
        'border-default',
        'last:border-b-0'
      )
      expect(row).not.toHaveClass('bg-neutral-00')
      expect(row.className).not.toContain('shadow-')
    })

    it('O054 the selection column is 56 wide', () => {
      renderFake({ selectable: true, selectedIds: [] })
      const [selectionHead] = screen.getAllByRole('columnheader')
      const [selectionCell] = within(
        screen.getAllByRole('row')[1]
      ).getAllByRole('cell')

      for (const node of [selectionHead, selectionCell]) {
        expect(node).toHaveClass('w-14')
        expect(node).not.toHaveClass('w-10')
      }
    })

    it('O055 the column preview uses bg-surface and the low bottom elevation', () => {
      render(<ColumnPreview column={FAKE_COLUMNS[1]} rows={FAKE_ROWS} />)
      const preview = screen.getByTestId('column-preview')

      expect(preview).toHaveClass(
        'bg-surface',
        'shadow-elevation-low-bottom-24'
      )
      expect(preview).not.toHaveClass('bg-neutral-00')
      expect(preview).not.toHaveClass('shadow-lg')
    })

    it('O056 loading keeps the real header and shows 3 skeleton rows', () => {
      renderFake({ state: 'loading' })
      const table = screen.getByRole('table')
      const skeletonRows = table.querySelectorAll('tbody tr')

      expect(table).toHaveAttribute('aria-busy', 'true')
      expect(within(table).getByText('Grupo')).toBeInTheDocument()
      expect(within(table).queryByText('Grupo Exemplo')).toBeNull()
      expect(skeletonRows).toHaveLength(3)
      skeletonRows.forEach(row =>
        expect(row).toHaveAttribute('aria-hidden', 'true')
      )
      expect(screen.getByRole('status')).toHaveTextContent('Carregando…')
    })

    it('O056 skeletonCount sets the rows; avatar cells get a circle and a bar', () => {
      renderFake({ skeletonCount: 5, state: 'loading' })
      const skeletonRows = screen
        .getByRole('table')
        .querySelectorAll('tbody tr')

      expect(skeletonRows).toHaveLength(5)
      skeletonRows.forEach(row => {
        const [person, ...others] = Array.from(row.querySelectorAll('td'))
        const personParts = person.firstElementChild?.children

        expect(personParts).toHaveLength(2)
        expect(personParts?.[0]).toHaveClass(
          'rounded-full',
          'size-8',
          'motion-safe:animate-skeleton-pulse'
        )
        expect(pulsingIn(personParts?.[1])).toHaveLength(2)
        others.forEach(cell => {
          expect(cell.firstElementChild?.children).toHaveLength(1)
          expect(
            pulsingIn(cell.firstElementChild?.firstElementChild)
          ).toHaveLength(2)
        })
      })
    })

    it('O056 with no rows to read, every column is a bar', () => {
      renderFake({ rows: [], state: 'loading' })
      const firstRow = screen.getByRole('table').querySelector('tbody tr')

      firstRow
        ?.querySelectorAll('td')
        .forEach(cell =>
          expect(cell.firstElementChild?.children).toHaveLength(1)
        )
      expect(screen.queryByText('Nenhum registro encontrado.')).toBeNull()
    })

    it('L3B a column marked skeleton avatar draws circle and bar with no rows', () => {
      renderFake({
        columns: [
          { header: 'Pessoa', id: 'person', skeleton: 'avatar' },
          { header: 'Grupo', id: 'group' }
        ],
        rows: [],
        state: 'loading'
      })
      const [person, group] = Array.from(
        screen.getByRole('table').querySelectorAll('tbody tr:first-child td')
      )
      const parts = person.firstElementChild?.children

      expect(parts).toHaveLength(2)
      expect(parts?.[0]).toHaveClass(
        'size-8',
        'rounded-full',
        'motion-safe:animate-skeleton-pulse'
      )
      expect(pulsingIn(parts?.[1])).toHaveLength(2)
      expect(group.firstElementChild?.children).toHaveLength(1)
    })

    it('O056 with loadingContent, the message replaces the skeleton', () => {
      renderFake({ loadingContent: 'Mensagem de exemplo', state: 'loading' })
      const table = screen.getByRole('table')

      expect(screen.getByText('Mensagem de exemplo')).toBeInTheDocument()
      expect(table).not.toHaveAttribute('aria-busy')
      expect(table.querySelectorAll('tbody tr')).toHaveLength(1)
      expect(
        table.querySelector('.motion-safe\\:animate-skeleton-pulse')
      ).toBeNull()
    })
  })
})

describe('Table reaudit (lote 6)', () => {
  it('R110 each skeleton cell draws two 48x10 bg-hover bars, radius 8', () => {
    render(
      <Table caption="Pessoas" columns={columns} rows={rows} state="loading" />
    )
    const cells = screen.getByRole('table').querySelectorAll('tbody td')

    expect(cells.length).toBeGreaterThan(0)
    cells.forEach(cell => {
      const box = cell.firstElementChild
      const lines = box?.lastElementChild

      expect(box).toHaveClass(
        'flex',
        'h-14',
        'items-center',
        'gap-2',
        'px-2',
        'py-1'
      )
      expect(lines).toHaveClass('flex', 'flex-col')
      expect(lines?.children).toHaveLength(2)
      Array.from(lines?.children ?? []).forEach(line => {
        expect(line).toHaveClass('flex', 'h-4', 'w-12', 'items-center')
        expect(line.firstElementChild).toHaveClass(
          'block',
          'h-2.5',
          'w-12',
          'rounded-lg',
          'bg-hover',
          'motion-safe:animate-skeleton-pulse'
        )
        expect(line.firstElementChild).not.toHaveClass('bg-selected')
        expect(line.firstElementChild).not.toHaveClass('h-3')
      })
    })
  })

  it('R110 a skeleton avatar column keeps its circle before the two bars', () => {
    render(
      <Table
        caption="Pessoas"
        columns={[
          { header: 'Pessoa', id: 'person', skeleton: 'avatar' },
          { header: 'Grupo', id: 'group' }
        ]}
        rows={[]}
        state="loading"
      />
    )
    const [person] = Array.from(
      screen.getByRole('table').querySelectorAll('tbody tr:first-child td')
    )
    const [circle, lines] = Array.from(person.firstElementChild?.children ?? [])

    expect(circle).toHaveClass(
      'size-8',
      'rounded-full',
      'bg-hover',
      'motion-safe:animate-skeleton-pulse'
    )
    expect(circle).not.toHaveClass('bg-selected')
    expect(lines?.children).toHaveLength(2)
    expect(pulsingIn(lines)).toHaveLength(2)
  })

  it('R111 a disabled row paints its text in text-secondary', () => {
    render(<Table caption="Pessoas" columns={columns} rows={rows} />)
    const disabledRow = screen.getByText('Pessoa Exemplo C').closest('tr')
    const enabledRow = screen.getByText('Pessoa Exemplo A').closest('tr')

    expect(disabledRow).toHaveAttribute('data-disabled', 'true')
    expect(disabledRow).toHaveClass('text-secondary')
    expect(screen.getByText('Pessoa Exemplo C')).toHaveClass(
      'in-data-[disabled=true]:text-secondary'
    )
    expect(enabledRow).not.toHaveClass('text-secondary')
    expect(enabledRow).not.toHaveAttribute('data-disabled')
  })

  it('R111 in the column layout the disabled cell carries the same hook', () => {
    render(
      <Table caption="Pessoas" columns={columns} layout="column" rows={rows} />
    )
    const label = screen.getByText('Pessoa Exemplo C')
    const surface = label.closest('[data-disabled="true"]')

    expect(surface).not.toBeNull()
    expect(surface).toHaveClass('text-secondary')
    expect(label).toHaveClass('in-data-[disabled=true]:text-secondary')
  })
})

describe('Table by breakpoint (figma-audit-templates)', () => {
  const prioritized: ColumnDefinition[] = [
    { header: 'Nome', id: 'name' },
    { header: 'Ministério', id: 'ministry', priority: 2 },
    { header: 'Situação', id: 'status', priority: 1 }
  ]
  const tableOf = () => screen.getByRole('table')
  const rootOf = () => {
    const root = tableOf().parentElement
    if (!root) throw new Error('no root')
    return root
  }
  const cellsOf = (columnIndex: number) =>
    Array.from(tableOf().querySelectorAll('tr')).map(
      row => row.children[columnIndex]
    )

  it('T028 a priority 2 column hides its header and cells below 1024', () => {
    render(<Table caption="Pessoas" columns={prioritized} rows={rows} />)
    const ministry = cellsOf(1)

    expect(ministry).toHaveLength(rows.length + 1)
    ministry.forEach(cell =>
      expect(cell).toHaveClass('hidden', 'desktop-up:table-cell')
    )
    expect(ministry[0]?.tagName).toBe('TH')
    ;[...cellsOf(0), ...cellsOf(2)].forEach(cell =>
      expect(cell).not.toHaveClass('hidden')
    )
  })

  it('T028 priority defaults to 1: no column hides without it', () => {
    render(<Table caption="Pessoas" columns={columns} rows={rows} />)

    tableOf()
      .querySelectorAll('th, td')
      .forEach(cell => expect(cell).not.toHaveClass('hidden'))
  })

  it('T028 the column layout hides the whole priority 2 column below 1024', () => {
    render(
      <Table
        caption="Pessoas"
        columns={prioritized}
        layout="column"
        rows={rows}
      />
    )
    const column = screen.getByText('Ministério').closest('.flex-col')

    expect(column).toHaveClass('hidden', 'desktop-up:flex')
    expect(screen.getByText('Nome').closest('.flex-col')).not.toHaveClass(
      'hidden'
    )
  })

  it('T028 the skeleton hides the priority 2 cells too', () => {
    render(
      <Table
        caption="Pessoas"
        columns={prioritized}
        rows={rows}
        state="loading"
      />
    )

    Array.from(tableOf().querySelectorAll('tbody tr')).forEach(row =>
      expect(row.children[1]).toHaveClass('hidden', 'desktop-up:table-cell')
    )
  })

  it('W4A a trailing priority 2 column moves the 16px outer side to the last column shown below 1024', () => {
    const trailing: ColumnDefinition[] = [
      { header: 'Nome', id: 'name' },
      { header: 'Situação', id: 'status' },
      { header: 'Ministério', id: 'ministry', priority: 2 }
    ]
    render(<Table caption="Pessoas" columns={trailing} rows={rows} />)
    const status = screen.getByText('Ativa')
    const statusCell = status.closest('td')?.firstElementChild
    const ministryCell = screen
      .getByText('Louvor')
      .closest('td')?.firstElementChild

    expect(statusCell).toHaveClass('pr-4', 'desktop-up:pr-2')
    expect(ministryCell).toHaveClass('pr-4')
    expect(ministryCell).not.toHaveClass('desktop-up:pr-2')
  })

  it('T029 below 768 the table never scrolls sideways; from 768 it scrolls', () => {
    render(<Table caption="Pessoas" columns={columns} rows={rows} />)

    expect(rootOf()).toHaveClass('overflow-hidden', 'tablet-up:overflow-x-auto')
    expect(rootOf()).not.toHaveClass('overflow-x-auto')
  })
})

describe('Table clickable rows — visitors criterion 13', () => {
  const actionColumns: ColumnDefinition[] = [
    { header: 'Nome', id: 'name' },
    { header: 'Ações', id: 'actions', reorderable: false }
  ]
  const onView = jest.fn()
  const actionRows: TableRowData[] = [
    {
      cells: {
        actions: {
          actions: [
            {
              'aria-label': 'Ver',
              icon: <span>v</span>,
              onClick: onView
            },
            {
              'aria-label': 'Mais ações',
              icon: <span>m</span>,
              menu: [{ label: 'Editar' }]
            }
          ],
          type: 'action'
        },
        name: {
          label: 'Pessoa Exemplo A',
          paragraph: 'Membro',
          type: 'default'
        }
      },
      id: 'r1'
    },
    {
      cells: { name: { label: 'Pessoa Exemplo B', type: 'default' } },
      id: 'r2'
    }
  ]

  const rowOf = (name: string) => {
    const row = screen.getByText(name).closest('tr')
    if (!row) throw new Error(`no row for ${name}`)
    return row
  }

  beforeEach(() => onView.mockClear())

  it('C13 a click on any cell of the row calls onRowClick with its id', async () => {
    const onRowClick = jest.fn()
    render(
      <Table
        caption="Pessoas"
        columns={actionColumns}
        onRowClick={onRowClick}
        rows={actionRows}
      />
    )

    await userEvent.click(screen.getByText('Membro'))
    await userEvent.click(screen.getByText('Pessoa Exemplo B'))

    expect(onRowClick.mock.calls).toEqual([['r1'], ['r2']])
  })

  it('C13 Enter on a focused row calls onRowClick; each row is focusable', async () => {
    const onRowClick = jest.fn()
    render(
      <Table
        caption="Pessoas"
        columns={actionColumns}
        onRowClick={onRowClick}
        rows={actionRows}
      />
    )
    const row = rowOf('Pessoa Exemplo B')

    expect(row).toHaveAttribute('tabindex', '0')
    expect(rowOf('Pessoa Exemplo A')).toHaveAttribute('tabindex', '0')
    row.focus()
    await userEvent.keyboard('{Enter}')

    expect(onRowClick).toHaveBeenCalledWith('r2')
    expect(onRowClick).toHaveBeenCalledTimes(1)
  })

  it('C13 a click on a cell action button or its menu does not fire onRowClick', async () => {
    const onRowClick = jest.fn()
    render(
      <Table
        caption="Pessoas"
        columns={actionColumns}
        onRowClick={onRowClick}
        rows={actionRows}
      />
    )

    await userEvent.click(screen.getByRole('button', { name: 'Ver' }))
    await userEvent.click(screen.getByRole('button', { name: 'Mais ações' }))
    await userEvent.click(screen.getByRole('menuitem', { name: 'Editar' }))

    expect(onView).toHaveBeenCalledTimes(1)
    expect(onRowClick).not.toHaveBeenCalled()
  })

  it('C13 Enter on a cell control does not fire onRowClick', async () => {
    const onRowClick = jest.fn()
    render(
      <Table
        caption="Pessoas"
        columns={actionColumns}
        onRowClick={onRowClick}
        rows={actionRows}
      />
    )

    screen.getByRole('button', { name: 'Ver' }).focus()
    await userEvent.keyboard('{Enter}')

    expect(onView).toHaveBeenCalledTimes(1)
    expect(onRowClick).not.toHaveBeenCalled()
  })

  it('C13 a click on the selection checkbox does not fire onRowClick', async () => {
    const onRowClick = jest.fn()
    render(<ControlledTable onRowClick={onRowClick} />)

    await userEvent.click(
      within(rowOf('Pessoa Exemplo A')).getByRole('checkbox')
    )

    expect(onRowClick).not.toHaveBeenCalled()
  })

  it('C13 without onRowClick a row is neither focusable nor a pointer target', () => {
    render(
      <Table caption="Pessoas" columns={actionColumns} rows={actionRows} />
    )
    const row = rowOf('Pessoa Exemplo A')

    expect(row).not.toHaveAttribute('tabindex')
    expect(row).not.toHaveClass('cursor-pointer')
  })

  it('C13 a clickable row takes the pointer and the focus ring', () => {
    render(
      <Table
        caption="Pessoas"
        columns={actionColumns}
        onRowClick={() => {}}
        rows={actionRows}
      />
    )

    expect(rowOf('Pessoa Exemplo A')).toHaveClass(
      'cursor-pointer',
      'focus-visible:outline-2',
      'focus-visible:outline-focus-ring'
    )
  })
})

describe('Table — select all with ids from another page', () => {
  const selectAll = () => screen.getAllByRole('checkbox')[0]

  it('adds and removes only the rows on screen', async () => {
    const onSelectionChange = jest.fn()
    const props = { onSelectionChange }
    const { rerender } = render(
      <ControlledTable {...props} selectedIds={['outra-pagina']} />
    )
    const header = selectAll()
    if (!header) throw new Error('no header checkbox')
    await userEvent.click(header)
    expect(onSelectionChange).toHaveBeenLastCalledWith([
      'outra-pagina',
      'r1',
      'r2'
    ])

    rerender(
      <ControlledTable {...props} selectedIds={['outra-pagina', 'r1', 'r2']} />
    )
    await userEvent.click(header)
    expect(onSelectionChange).toHaveBeenLastCalledWith(['outra-pagina'])
  })
})

describe('Table — the states of the column layout', () => {
  it.each([
    ['error', { state: 'error' }, 'Não foi possível carregar os dados.'],
    ['loading', { state: 'loading' }, 'Carregando…'],
    ['empty', { rows: [] }, 'Nenhum registro encontrado.']
  ] as const)(
    '%s keeps the headers and replaces the rows',
    (_n, props, text) => {
      render(
        <Table
          caption="Membros"
          columns={columns}
          layout="column"
          rows={rows}
          {...props}
        />
      )

      expect(screen.getByText(text)).toBeInTheDocument()
      expect(screen.getByText('Ministério')).toBeInTheDocument()
      expect(screen.queryByText('Louvor')).toBeNull()
    }
  )
})
