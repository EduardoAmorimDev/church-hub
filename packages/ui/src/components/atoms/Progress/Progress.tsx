import { ComponentProps, ReactNode, useId } from 'react'
import { TYPOGRAPHY_VARIANTS } from '../Typography/data'
import { twMerge } from '@church/ui/lib/tailwind-merge'
import { tv } from '@church/ui/lib/tailwind-variants'

// invariant: Figma builds both Progress bars from 10 segments (47:345), so the
// fill moves in steps of 10%; literal classes so Tailwind's scanner sees them.
const LINEAR_FILL = [
  'w-0',
  'w-1/10',
  'w-2/10',
  'w-3/10',
  'w-4/10',
  'w-5/10',
  'w-6/10',
  'w-7/10',
  'w-8/10',
  'w-9/10',
  'w-full'
] as const

const progress = tv({
  slots: {
    root: 'flex',
    head: 'flex items-center justify-between gap-3',
    label: [TYPOGRAPHY_VARIANTS.f3, 'min-w-0 text-primary'],
    value: [TYPOGRAPHY_VARIANTS.f3, 'shrink-0 text-primary'],
    track: 'w-full overflow-hidden rounded-full bg-neutral-alpha/20',
    fill: 'h-full rounded-full transition-[width] duration-200 ease-out',
    description: [TYPOGRAPHY_VARIANTS.p2, 'text-secondary'],
    ring: 'relative inline-flex shrink-0 items-center justify-center',
    ringValue: 'absolute text-primary'
  },
  variants: {
    variant: {
      linear: { root: 'w-full flex-col gap-2' },
      circular: { root: 'inline-flex items-center gap-2' }
    },
    size: {
      small: { track: 'h-1', ring: 'size-8', ringValue: 'hidden' },
      // why: the Upload file row (14171:208) draws a 6px track; the Figma
      // has no circular at this size, so the ring repeats `small`.
      smallPlus: { track: 'h-1.5', ring: 'size-8', ringValue: 'hidden' },
      medium: {
        track: 'h-2',
        ring: 'size-12',
        ringValue: TYPOGRAPHY_VARIANTS.f4
      },
      large: {
        track: 'h-3',
        ring: 'size-16',
        ringValue: TYPOGRAPHY_VARIANTS.f3
      }
    },
    color: {
      neutral: { fill: 'bg-action-primary' },
      positive: { fill: 'bg-positive-solid' },
      attention: { fill: 'bg-attention-solid' },
      destructive: { fill: 'bg-danger-solid' }
    }
  },
  defaultVariants: { color: 'neutral', size: 'small', variant: 'linear' }
})

const RING_STROKE = {
  neutral: 'stroke-action-primary',
  positive: 'stroke-positive-solid',
  attention: 'stroke-attention-solid',
  destructive: 'stroke-danger-solid'
} as const

export type ProgressProps = Omit<
  ComponentProps<'div'>,
  'children' | 'color' | 'role'
> & {
  /** invariant: 0 to 100; values outside are clamped. */
  value: number
  variant?: 'linear' | 'circular'
  size?: 'small' | 'smallPlus' | 'medium' | 'large'
  color?: keyof typeof RING_STROKE
  label?: ReactNode
  description?: ReactNode
}

export const Progress = ({
  'aria-label': ariaLabel,
  className,
  color = 'neutral',
  description,
  label,
  size = 'small',
  value,
  variant = 'linear',
  ...props
}: ProgressProps) => {
  const id = useId()
  const clamped = Math.min(Math.max(value, 0), 100)
  const step = Math.round(clamped / 10)
  const percent = `${Math.round(clamped)}%`
  const slots = progress({ color, size, variant })
  const labelId = `${id}-label`
  const descriptionId = `${id}-description`
  const a11y = {
    'aria-describedby':
      description != null && variant === 'linear' ? descriptionId : undefined,
    'aria-label': label == null ? ariaLabel : undefined,
    'aria-labelledby': label != null ? labelId : undefined,
    'aria-valuemax': 100,
    'aria-valuemin': 0,
    'aria-valuenow': clamped,
    role: 'progressbar'
  }

  if (variant === 'circular') {
    return (
      <div {...props} {...a11y} className={slots.root({ className })}>
        <span className={slots.ring()}>
          <svg aria-hidden className="size-full -rotate-90" viewBox="0 0 24 24">
            <circle
              className="stroke-neutral-alpha/20 fill-none"
              cx={12}
              cy={12}
              r={11}
              strokeWidth={2}
            />
            <circle
              className={twMerge('fill-none', RING_STROKE[color])}
              cx={12}
              cy={12}
              pathLength={100}
              r={11}
              strokeDasharray={`${step * 10} 100`}
              strokeWidth={2}
            />
          </svg>
          <span aria-hidden className={slots.ringValue()}>
            {percent}
          </span>
        </span>
        {label != null && (
          <span className={slots.label()} id={labelId}>
            {label}
          </span>
        )}
      </div>
    )
  }

  return (
    <div {...props} {...a11y} className={slots.root({ className })}>
      <div className={slots.head()}>
        <span className={slots.label()} id={labelId}>
          {label}
        </span>
        <span className={slots.value()}>{percent}</span>
      </div>
      <div className={slots.track()}>
        <div className={twMerge(slots.fill(), LINEAR_FILL[step])} />
      </div>
      {description != null && (
        <p className={slots.description()} id={descriptionId}>
          {description}
        </p>
      )}
    </div>
  )
}
