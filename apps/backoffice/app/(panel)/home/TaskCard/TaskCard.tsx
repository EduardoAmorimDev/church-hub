import type { ReactNode } from 'react'
import {
  AvatarGroup,
  type AvatarGroupPerson
} from '@church/ui/atoms/AvatarGroup'
import { Button } from '@church/ui/atoms/Button'
import { chip } from '@church/ui/atoms/Chip'
import { Icon, type IconName } from '@church/ui/atoms/Icon'
import { Typography } from '@church/ui/atoms/Typography'
import { tv } from '@church/ui/lib/tailwind-variants'
import { SKELETON_PULSE } from '@church/ui/utils'
import type { CardTone } from '~/lib/homeGrid'

export type TaskCardSize = 'hero' | 'support'

export type TaskCardChip = { id: string; label: string; danger?: boolean }

export type TaskCardProps = {
  size: TaskCardSize
  tone?: CardTone
  /** why: without it the icon follows the tone. */
  iconName?: IconName
  state?: 'default' | 'error' | 'loading'
  /** invariant: required outside `loading`, which renders no text. */
  title?: string
  context?: ReactNode
  count?: number
  /** why: the hero previews its first items as chips (Figma 796:40615). */
  chips?: TaskCardChip[]
  /** why: a support card previews people as avatars (Figma 796:40816). */
  people?: AvatarGroupPerson[]
  /** why: a caller that only has the first items passes how many are left;
   * without it "+N" counts the rest of `chips` or `people`. */
  more?: number
  /** invariant: with `onOpen`, the number opens the same list as this link. */
  linkLabel?: string
  onOpen?: () => void
  actionLabel?: string
  actionDisabled?: boolean
  onAction?: () => void
  onRetry?: () => void
  className?: string
}

// invariant: up to 3 chips, the rest counted as "+N" (Figma 796:40615).
const MAX_CHIPS = 3

const ICON: Record<CardTone, IconName> = {
  danger: 'warning',
  neutral: 'inbox',
  positive: 'check'
}

// why: Figma `inicio/cardDeTarefa` (796:40943): 24 padding, 16 radius, the
// icon in a 40 square of the tone's subtle colour.
const taskCard = tv({
  slots: {
    root: 'flex h-full flex-col rounded-2xl border border-default bg-surface p-6',
    header: 'flex items-start justify-between',
    iconBox:
      'inline-flex size-10 shrink-0 items-center justify-center rounded-10',
    texts: 'flex flex-col gap-text-gap-default',
    title: 'm-0 text-primary',
    context: 'm-0 text-secondary',
    preview: 'flex flex-wrap items-center gap-2',
    more: 'text-size-50 text-secondary',
    footer: 'flex items-center justify-between gap-4',
    skeleton: ['bg-subtle', SKELETON_PULSE]
  },
  variants: {
    tone: {
      danger: { iconBox: 'bg-danger-subtle text-danger' },
      neutral: { iconBox: 'bg-subtle text-secondary' },
      positive: { iconBox: 'bg-positive-subtle text-positive' }
    },
    state: {
      default: { root: 'gap-layout-gap-default' },
      error: { root: 'gap-layout-gap-default' },
      loading: { root: 'gap-4' }
    },
    size: {
      hero: {},
      support: {}
    }
  },
  compoundVariants: [
    { state: 'loading', size: 'hero', class: { root: 'h-task-card-hero' } },
    {
      state: 'loading',
      size: 'support',
      class: { root: 'h-task-card-support' }
    }
  ]
})

function Skeleton({
  size,
  className
}: {
  size: TaskCardSize
  className?: string
}) {
  const slots = taskCard({ size, state: 'loading' })
  const square = (
    <span
      className={slots.skeleton({ className: 'rounded-10 size-10 shrink-0' })}
    />
  )
  const lines = (
    <span className="flex min-w-0 flex-1 flex-col gap-2">
      <span
        className={slots.skeleton({ className: 'h-4 w-full rounded-lg' })}
      />
      <span
        className={slots.skeleton({
          className: 'h-3 w-80 max-w-full rounded-lg'
        })}
      />
    </span>
  )
  const pills = (
    <span className="flex gap-2">
      <span
        className={slots.skeleton({ className: 'h-8 w-30 rounded-full' })}
      />
      <span
        className={slots.skeleton({ className: 'h-8 w-30 rounded-full' })}
      />
    </span>
  )

  // why: Figma 796:40798 puts the lines beside the square on the hero and
  // 796:40934 stacks them under it on a support card.
  return (
    <div
      aria-busy="true"
      className={slots.root({ className })}
      data-size={size}
      data-state="loading"
    >
      {size === 'hero' ? (
        <span className="flex gap-4">
          {square}
          {lines}
        </span>
      ) : (
        <>
          {square}
          {lines}
        </>
      )}
      {pills}
    </div>
  )
}

export function TaskCard({
  actionDisabled,
  actionLabel,
  chips = [],
  className,
  context,
  count,
  iconName,
  linkLabel,
  more,
  onAction,
  onOpen,
  onRetry,
  people = [],
  size,
  state = 'default',
  title,
  tone = 'neutral'
}: TaskCardProps) {
  if (state === 'loading') return <Skeleton className={className} size={size} />

  const hero = size === 'hero'

  if (state === 'error') {
    const slots = taskCard({ size, state, tone: 'neutral' })
    return (
      <div
        className={slots.root({ className })}
        data-size={size}
        data-state="error"
      >
        <span className={slots.iconBox()}>
          <Icon name="cloud_off" size="medium" />
        </span>
        <div className={slots.texts()}>
          {/* why: Figma 796:40758 sets the hero's error title at 16, while
              796:40917 keeps the support card's at 24. */}
          <Typography
            as="h2"
            className={slots.title()}
            variant={hero ? 'h4' : 'h2'}
          >
            {title}
          </Typography>
          <Typography className={slots.context()} variant="p2l">
            Não foi possível carregar
          </Typography>
        </div>
        <div className={slots.footer()}>
          <Button
            onClick={onRetry}
            size="small"
            startIcon={<Icon name="refresh" />}
            variant="transparent"
          >
            Tentar novamente
          </Button>
        </div>
      </div>
    )
  }

  const slots = taskCard({ size, state, tone })
  const shownChips = chips.slice(0, MAX_CHIPS)
  const hiddenChips = more ?? chips.length - shownChips.length
  const number =
    count === undefined ? null : (
      <Typography variant={hero ? 'n1' : 'n2'}>{count}</Typography>
    )

  return (
    <div
      className={slots.root({ className })}
      data-size={size}
      data-state="default"
      data-tone={tone}
    >
      <div className={slots.header()}>
        <span className={slots.iconBox()}>
          <Icon name={iconName ?? ICON[tone]} size="medium" />
        </span>
        {number &&
          (onOpen ? (
            <button
              className="text-primary focus-visible:outline-focus-ring cursor-pointer rounded-lg focus-visible:outline-2"
              onClick={onOpen}
              type="button"
            >
              {number}
            </button>
          ) : (
            <span className="text-primary">{number}</span>
          ))}
      </div>
      <div className={slots.texts()}>
        <Typography as="h2" className={slots.title()} variant="h2">
          {title}
        </Typography>
        {context != null && (
          <Typography className={slots.context()} variant="p2l">
            {context}
          </Typography>
        )}
      </div>
      {hero && shownChips.length > 0 && (
        <div className={slots.preview()}>
          {shownChips.map(item => (
            <span
              className={chip({
                className: item.danger ? 'text-danger' : undefined
              })}
              key={item.id}
            >
              {item.label}
            </span>
          ))}
          {hiddenChips > 0 && (
            <span className={slots.more()}>+{hiddenChips}</span>
          )}
        </div>
      )}
      {!hero && people.length > 0 && (
        <div className={slots.preview()}>
          <AvatarGroup people={people} />
          {more !== undefined && more > 0 && (
            <span className={slots.more()}>+{more}</span>
          )}
        </div>
      )}
      {(linkLabel || actionLabel) && (
        <div className={slots.footer()}>
          {linkLabel ? (
            <Button onClick={onOpen} size="small" variant="transparent">
              {linkLabel}
            </Button>
          ) : (
            <span />
          )}
          {actionLabel && (
            <Button
              disabled={actionDisabled}
              onClick={onAction}
              size="small"
              variant={hero ? 'filled' : 'ghost'}
            >
              {actionLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
