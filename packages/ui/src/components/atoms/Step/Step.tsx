import { ReactNode } from 'react'
import { Icon } from '../Icon'
import { TYPOGRAPHY_VARIANTS } from '../Typography/data'
import { tv } from '@church/ui/lib/tailwind-variants'

// why: Figma `atom_core_step` (14357:205): the marker sits between 2px lines
// and the label 6px below. Done and the line before current or error
// (14357:264) are the platform primary; the rest use border/control.
const step = tv({
  slots: {
    root: 'flex min-w-0 flex-col items-center gap-1.5',
    track: 'flex w-full items-center',
    line: 'h-0 flex-1 border-t-2',
    marker: 'flex shrink-0 items-center justify-center rounded-full',
    label: 'text-center'
  },
  variants: {
    size: {
      medium: {
        marker: ['size-10', TYPOGRAPHY_VARIANTS.f3],
        label: TYPOGRAPHY_VARIANTS.f3
      },
      small: {
        marker: ['size-8', TYPOGRAPHY_VARIANTS.f4],
        label: TYPOGRAPHY_VARIANTS.f4
      }
    },
    state: {
      done: {
        marker:
          'border-1.5 border-action-primary bg-action-primary text-on-primary',
        label: 'text-secondary'
      },
      current: {
        marker: 'border-2 border-action-primary bg-surface text-primary',
        label: 'text-primary'
      },
      upcoming: {
        marker: 'border-1.5 border-control bg-surface text-secondary',
        label: 'text-secondary'
      },
      error: {
        marker: 'border-1.5 border-danger-solid bg-danger-subtle text-danger',
        label: 'text-danger'
      }
    },
    filled: {
      true: { line: 'border-action-primary' },
      false: { line: 'border-control' }
    },
    hidden: { true: { line: 'invisible' }, false: {} }
  },
  defaultVariants: {
    filled: false,
    hidden: false,
    size: 'medium',
    state: 'upcoming'
  }
})

// invariant: Figma check glyph is 18px (Medium) and 14px (Small).
const CHECK_SIZE = {
  medium: { size: 'small', className: 'text-icon-18!' },
  small: { size: 'xSmall', className: 'text-icon-14!' }
} as const

export type StepState = 'done' | 'current' | 'upcoming' | 'error'

export type StepProps = {
  label: ReactNode
  /** invariant: the step's position, shown in the marker unless done. */
  number: number
  state?: StepState
  size?: 'medium' | 'small'
  /** invariant: false on the first step of a Stepper. */
  lineBefore?: boolean
  /** invariant: false on the last step of a Stepper. */
  lineAfter?: boolean
  className?: string
}

export const Step = ({
  className,
  label,
  lineAfter = true,
  lineBefore = true,
  number,
  size = 'medium',
  state = 'upcoming'
}: StepProps) => {
  const slots = step({ size, state })
  const check = CHECK_SIZE[size]

  return (
    <div className={slots.root({ className })} data-state={state}>
      <div className={slots.track()}>
        <span
          aria-hidden
          className={step({
            filled:
              state === 'done' || state === 'current' || state === 'error',
            hidden: !lineBefore
          }).line()}
          data-line="before"
        />
        <span aria-hidden className={slots.marker()}>
          {state === 'done' ? (
            <Icon className={check.className} name="check" size={check.size} />
          ) : (
            number
          )}
        </span>
        <span
          aria-hidden
          className={step({
            filled: state === 'done',
            hidden: !lineAfter
          }).line()}
          data-line="after"
        />
      </div>
      <span className={slots.label()}>{label}</span>
    </div>
  )
}
