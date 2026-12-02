import { ComponentProps } from 'react'
import { Button } from '@church/ui/atoms/Button'
import { TimelineItem, TimelineItemProps } from '@church/ui/atoms/TimelineItem'
import { tv } from '@church/ui/lib/tailwind-variants'

// why: Figma `mol_core_timeline` (14254:326): items stack with no gap so the
// rail reads as one line; "Até 5 à vista; o resto em Ver todos (N)", the
// button indented 16px and 4px below.
const timeline = tv({
  slots: {
    root: 'flex flex-col items-stretch',
    list: 'm-0 flex list-none flex-col p-0',
    more: 'mt-1 ml-4 self-start'
  }
})

// invariant: Figma's visible cap before "Ver todos".
const VISIBLE = 5

export type TimelineEntry = Omit<
  TimelineItemProps,
  'railBefore' | 'railAfter'
> & { id: string }

export type TimelineProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** invariant: drawn in the order received; newest first is the caller's. */
  items: TimelineEntry[]
  onShowAll?: () => void
}

export const Timeline = ({
  className,
  items,
  onShowAll,
  ...props
}: TimelineProps) => {
  const slots = timeline()
  const shown = items.slice(0, VISIBLE)

  return (
    <div {...props} className={slots.root({ className })}>
      <ol className={slots.list()}>
        {shown.map(({ id, ...item }, index) => (
          <li key={id}>
            <TimelineItem
              {...item}
              railAfter={index < shown.length - 1}
              railBefore={index > 0}
            />
          </li>
        ))}
      </ol>
      {items.length > VISIBLE && (
        <Button
          className={slots.more()}
          color="neutral"
          onClick={onShowAll}
          size="small"
          variant="transparent"
        >
          {`Ver todos (${items.length})`}
        </Button>
      )}
    </div>
  )
}
