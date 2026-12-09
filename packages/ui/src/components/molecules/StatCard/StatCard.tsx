'use client'

import { ReactNode, useContext, useId } from 'react'
import { formatValue, SubInfo, SubInfoProps } from './components'
import { StatCardAutoSizeContext } from './StatCard.context'
import { Icon, IconName } from '@church/ui/atoms/Icon'
import { Tooltip } from '@church/ui/atoms/Tooltip'
import { Typography } from '@church/ui/atoms/Typography'
import { TYPOGRAPHY_VARIANTS } from '@church/ui/atoms/Typography/data'
import { tv } from '@church/ui/lib/tailwind-variants'
import { SKELETON_PULSE } from '@church/ui/utils'

// why: Figma `mol_painel_stat_card` (13619:2134): a `bg-subtle` card with a
// Body label and a Number value; clickable cards hover to
// `bg-subtle-hover`, and State=Active is a surface card with a 1px
// `border-strong` and a check in the corner.
const statCard = tv({
  slots: {
    root: [
      'relative flex min-h-28 min-w-0 flex-col gap-2 rounded-2xl',
      'border border-transparent bg-subtle text-left text-primary no-underline'
    ],
    head: [
      'flex items-center gap-2 pr-6 text-secondary',
      TYPOGRAPHY_VARIANTS.p2l
    ],
    label: 'flex-1',
    help: [
      'inline-flex size-6 shrink-0 items-center justify-center rounded-full p-0',
      'text-secondary transition-colors hover:bg-hover'
    ],
    value: 'm-0 tabular-nums',
    skeleton: ['block rounded-lg bg-hover', SKELETON_PULSE],
    check: 'absolute text-primary',
    trend:
      'ml-2 align-middle font-sans text-size-25 font-medium normal-case text-positive',
    subs: 'flex flex-wrap gap-3'
  },
  variants: {
    size: {
      small: {
        root: 'p-4',
        skeleton: 'h-4.75 w-36',
        check: 'top-3 right-3'
      },
      medium: {
        root: 'p-6',
        skeleton: 'h-6 w-33.5',
        check: 'top-4 right-4'
      },
      auto: {
        root: 'p-4 tablet-up:p-6',
        skeleton: 'h-4.75 w-36 tablet-up:h-6 tablet-up:w-33.5',
        check: 'top-3 right-3 tablet-up:top-4 tablet-up:right-4',
        value: 'tablet-up:text-number-large'
      }
    },
    clickable: {
      true: {
        root: [
          'cursor-pointer transition-colors',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring'
        ]
      },
      false: {}
    },
    pressed: {
      true: { root: 'border-strong bg-surface' },
      false: {}
    },
    muted: {
      true: { value: 'text-secondary' },
      false: { value: 'text-primary' }
    }
  },
  compoundVariants: [
    {
      clickable: true,
      pressed: false,
      class: { root: 'hover:bg-subtle-hover' }
    }
  ],
  defaultVariants: {
    clickable: false,
    muted: false,
    pressed: false,
    size: 'medium'
  }
})

export type StatCardProps = {
  className?: string
  id?: string
  label: string
  'aria-label'?: string
  value: number | string
  /** invariant: applied to a numeric `value` with `Intl.NumberFormat('pt-BR')`. */
  format?: Intl.NumberFormatOptions
  iconName?: IconName
  trend?: ReactNode
  // why: explains the metric in a Tooltip on an info button; a clickable card
  // drops it, since a button inside a link or a button is invalid HTML.
  help?: string
  subs?: SubInfoProps[]
  size?: 'small' | 'medium'
  // invariant: Figma State=Skeleton: the label stays, the value pulses and
  // no placeholder number ("0", "—") is shown.
  loading?: boolean
  href?: string
  onClick?: () => void
  // invariant: Figma State=Active applies to an `onClick` card only.
  pressed?: boolean
  // invariant: Figma State=Muted is never interactive, even with a target.
  muted?: boolean
}

export const StatCard = ({
  'aria-label': ariaLabel,
  className,
  format,
  help,
  href,
  iconName,
  id,
  label,
  loading = false,
  muted = false,
  onClick,
  pressed = false,
  size: sizeProp,
  subs = [],
  trend,
  value
}: StatCardProps) => {
  const labelId = useId()
  const autoSize = useContext(StatCardAutoSizeContext)
  const size = sizeProp ?? (autoSize ? 'auto' : 'medium')
  const as = muted ? 'article' : href ? 'a' : onClick ? 'button' : 'article'
  const clickable = as !== 'article'
  const isPressed = as === 'button' && pressed
  const slots = statCard({ clickable, muted, pressed: isPressed, size })
  // hazard: a <button> only holds phrasing content, so its rows are spans.
  const Row = as === 'button' ? 'span' : 'div'
  const shared = {
    'aria-busy': loading || undefined,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabel ? undefined : labelId,
    className: slots.root({ className }),
    id
  }

  const body = (
    <>
      <Row className={slots.head()}>
        {iconName && (
          <Icon className="text-current" name={iconName} size="small" />
        )}
        <span className={slots.label()} id={labelId}>
          {label}
        </span>
        {help && !clickable && (
          <Tooltip content={help}>
            <button
              aria-label={`Sobre ${label}: ${help}`}
              className={slots.help()}
              type="button"
            >
              <Icon className="text-current" name="info" size="small" />
            </button>
          </Tooltip>
        )}
      </Row>
      {loading ? (
        <span aria-hidden="true" className={slots.skeleton()} />
      ) : (
        <Typography
          as={as === 'button' ? 'span' : 'p'}
          className={slots.value()}
          variant={size === 'medium' ? 'n1' : 'n2'}
        >
          {formatValue(value, format)}
          {trend != null && trend !== false && (
            <span className={slots.trend()}>{trend}</span>
          )}
        </Typography>
      )}
      {!loading && subs.length > 0 && (
        <Row className={slots.subs()}>
          {subs.map((sub, index) => (
            <SubInfo key={`${sub.label}-${index}`} {...sub} />
          ))}
        </Row>
      )}
      {isPressed && (
        <Icon className={slots.check()} name="check" size="medium" />
      )}
    </>
  )

  if (as === 'a')
    return (
      <a {...shared} href={href}>
        {body}
      </a>
    )

  if (as === 'button')
    return (
      <button
        {...shared}
        aria-pressed={pressed}
        onClick={onClick}
        type="button"
      >
        {body}
      </button>
    )

  return <article {...shared}>{body}</article>
}
