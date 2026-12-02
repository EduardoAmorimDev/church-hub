import { ReactNode } from 'react'
import { TYPOGRAPHY_VARIANTS } from '../Typography/data'
import { tv } from '@church/ui/lib/tailwind-variants'
import { SKELETON_PULSE } from '@church/ui/utils'

// why: Figma `atom_core_timeline_item` (14254:205): a 16px indent, the 12px
// node at y=18 (centred on the title line) on a 2px rail at x=5, then a
// 12px-padded content area; only a link or button item reacts to hover/focus.
const timelineItem = tv({
  slots: {
    root: 'relative flex pl-4',
    rail: 'absolute inset-y-0 left-0 flex w-3 flex-col items-center',
    line: 'w-0 border-l-2 border-strong',
    node: 'size-3 shrink-0 rounded-full',
    content: [
      'flex min-h-11 min-w-0 flex-1 items-start gap-4 rounded-xl p-3',
      'text-left no-underline'
    ],
    text: 'flex min-w-0 flex-1 flex-col gap-1',
    head: 'flex items-center gap-2',
    title: [TYPOGRAPHY_VARIANTS.f2, 'text-primary'],
    detail: [TYPOGRAPHY_VARIANTS.p2, 'text-secondary'],
    meta: [TYPOGRAPHY_VARIANTS.p2, 'shrink-0 text-secondary'],
    block: ['block rounded-lg bg-hover', SKELETON_PULSE]
  },
  variants: {
    current: {
      true: { node: 'bg-positive-solid' },
      false: { node: 'border-2 border-strong bg-surface' }
    },
    interactive: {
      true: {
        content: [
          'transition-colors hover:bg-hover',
          'focus-visible:outline-2 focus-visible:outline-focus-ring'
        ]
      },
      false: {}
    },
    hidden: { true: { line: 'invisible' }, false: {} },
    side: {
      before: { line: 'h-4.5 flex-none' },
      after: { line: 'flex-1' }
    }
  },
  defaultVariants: { current: false, hidden: false, interactive: false }
})

// invariant: Figma State=Skeleton blocks: title 124x24, badge 47x24, detail
// 121x10 and meta 64x10, on the 4px spacing unit.
const BLOCK = {
  title: 'h-6 w-31',
  badge: 'h-6 w-11.75',
  detail: 'h-2.5 w-30.25',
  meta: 'h-2.5 w-16'
} as const

export type TimelineItemProps = {
  title: ReactNode
  detail?: ReactNode
  meta?: ReactNode
  /** invariant: a `Badge` 8px after the title. */
  badge?: ReactNode
  current?: boolean
  href?: string
  onClick?: () => void
  loading?: boolean
  /** invariant: false on the first item of a Timeline. */
  railBefore?: boolean
  /** invariant: false on the last item of a Timeline. */
  railAfter?: boolean
  className?: string
}

export const TimelineItem = ({
  badge,
  className,
  current = false,
  detail,
  href,
  loading = false,
  meta,
  onClick,
  railAfter = true,
  railBefore = true,
  title
}: TimelineItemProps) => {
  const interactive = !loading && (href != null || onClick != null)
  const slots = timelineItem({ current, interactive })
  const block = (size: keyof typeof BLOCK) => (
    <span className={slots.block({ className: BLOCK[size] })} />
  )

  const body = loading ? (
    <>
      <span className={slots.text()}>
        <span className={slots.head()}>
          {block('title')}
          {block('badge')}
        </span>
        {block('detail')}
      </span>
      {block('meta')}
    </>
  ) : (
    <>
      <span className={slots.text()}>
        <span className={slots.head()}>
          <span className={slots.title()}>{title}</span>
          {badge}
        </span>
        {detail != null && <span className={slots.detail()}>{detail}</span>}
      </span>
      {meta != null && <span className={slots.meta()}>{meta}</span>}
    </>
  )

  return (
    <div
      aria-busy={loading || undefined}
      className={slots.root({ className })}
      data-current={current || undefined}
    >
      <span aria-hidden className={slots.rail()}>
        <span
          className={timelineItem({
            hidden: !railBefore,
            side: 'before'
          }).line()}
          data-rail="before"
        />
        <span className={slots.node()} data-node />
        <span
          className={timelineItem({
            hidden: !railAfter,
            side: 'after'
          }).line()}
          data-rail="after"
        />
      </span>
      {interactive && href != null ? (
        <a className={slots.content()} href={href} onClick={onClick}>
          {body}
        </a>
      ) : interactive ? (
        <button className={slots.content()} onClick={onClick} type="button">
          {body}
        </button>
      ) : (
        <div className={slots.content()}>{body}</div>
      )}
    </div>
  )
}
