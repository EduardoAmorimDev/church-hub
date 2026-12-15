import { Icon } from '@church/ui/atoms/Icon'
import { Tag } from '@church/ui/atoms/Tag'
import type { ColumnDefinition, TableRowData } from '@church/ui/organisms/Table'
import { formatIsoDate, formatMobilePhone } from '~/lib/format'
import type { VisitorItem } from '~/types/visitors'

// invariant: criterion 1 — these five columns, in this order.
export const VISITOR_COLUMNS: ReadonlyArray<ColumnDefinition> = [
  {
    id: 'visitor',
    header: 'Visitante',
    skeleton: 'avatar',
    reorderable: false
  },
  { id: 'phone', header: 'Telefone', reorderable: false },
  { id: 'firstVisit', header: 'Primeira visita', reorderable: false },
  { id: 'group', header: 'GC', reorderable: false },
  { id: 'actions', header: 'Ações', reorderable: false }
]

type RowHandlers = {
  onView: (id: string) => void
  onEdit: (id: string) => void
}

/** invariant: one row per visitor, in the order the list answered. */
export function visitorRows(
  visitors: ReadonlyArray<VisitorItem>,
  { onView, onEdit }: RowHandlers
): TableRowData[] {
  return visitors.map(visitor => ({
    id: visitor.idPessoa,
    cells: {
      visitor: {
        type: 'avatar',
        label: visitor.nome,
        paragraph: visitor.possivelDuplicata ? 'Possível duplicata' : undefined
      },
      phone: { type: 'default', label: formatMobilePhone(visitor.telefone) },
      firstVisit: {
        type: 'default',
        label: formatIsoDate(visitor.primeiraVisita)
      },
      group: visitor.grupoCrescimento
        ? {
            type: 'default',
            label: visitor.grupoCrescimento.nome,
            paragraph: visitor.grupoCrescimento.rede ?? undefined
          }
        : { type: 'tag', tag: <Tag color="neutral">Sem GC</Tag> },
      actions: {
        type: 'action',
        actions: [
          {
            'aria-label': 'Mais ações',
            icon: <Icon name="more_vert" />,
            menu: [
              {
                iconName: 'visibility',
                label: 'Ver detalhes',
                onSelect: () => onView(visitor.idPessoa)
              },
              {
                iconName: 'edit',
                label: 'Editar',
                onSelect: () => onEdit(visitor.idPessoa)
              }
            ]
          }
        ]
      }
    }
  }))
}
