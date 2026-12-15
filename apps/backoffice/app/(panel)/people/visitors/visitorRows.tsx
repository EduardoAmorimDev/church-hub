import { Icon } from '@church/ui/atoms/Icon'
import { Tag } from '@church/ui/atoms/Tag'
import type { ColumnDefinition, TableRowData } from '@church/ui/organisms/Table'
import type { TableCardListItem } from '@church/ui/organisms/TableCardList'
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

/** invariant: criterion 53 — the mobile list shows the same visitors, in
 * the same order, as table cards that open and edit alike. */
export function visitorCards(
  visitors: ReadonlyArray<VisitorItem>,
  { onView, onEdit }: RowHandlers
): TableCardListItem[] {
  return visitors.map(visitor => ({
    id: visitor.idPessoa,
    title: visitor.nome,
    subtitle: visitor.possivelDuplicata ? 'Possível duplicata' : undefined,
    avatar: { alt: visitor.nome, src: '' },
    pairs: [
      { label: 'Telefone', value: formatMobilePhone(visitor.telefone) },
      {
        label: 'Primeira visita',
        value: formatIsoDate(visitor.primeiraVisita)
      },
      { label: 'GC', value: visitor.grupoCrescimento?.nome ?? 'Sem GC' }
    ],
    menuItems: [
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
    ],
    onClick: () => onView(visitor.idPessoa)
  }))
}
