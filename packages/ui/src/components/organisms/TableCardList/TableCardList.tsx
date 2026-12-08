import { tv } from '@church/ui/lib/tailwind-variants'
import { TableCard, TableCardProps } from '@church/ui/molecules/TableCard'

// invariant: Figma `org_painel_table_card_list` (14436:809): the table
// frame (1px border, radius 16) with a 1px divider between neighbours only;
// the slot takes table cards alone.
const tableCardList = tv({
  slots: {
    root: 'm-0 flex list-none flex-col overflow-hidden rounded-2xl border border-default p-0',
    item: 'border-b border-default last:border-b-0'
  }
})

export type TableCardListItem = TableCardProps & { id: string }

export type TableCardListProps = {
  items: TableCardListItem[]
  'aria-label': string
  className?: string
}

export const TableCardList = ({
  'aria-label': ariaLabel,
  className,
  items
}: TableCardListProps) => {
  const slots = tableCardList()

  return (
    <ul aria-label={ariaLabel} className={slots.root({ className })}>
      {items.map(({ id, ...card }) => (
        <li className={slots.item()} key={id}>
          <TableCard {...card} />
        </li>
      ))}
    </ul>
  )
}
