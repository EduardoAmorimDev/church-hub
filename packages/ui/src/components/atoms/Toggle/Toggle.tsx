'use client'

import { ReactNode, useId, useState } from 'react'
import { Spinner } from '../Spinner'
import { TYPOGRAPHY_VARIANTS } from '../Typography/data'
import { twMerge } from '@church/ui/lib/tailwind-merge'
import { tv, VariantProps } from '@church/ui/lib/tailwind-variants'

// invariant: Figma Toggle (47:346): a borderless track with the thumb 2px
// inside it; "on" slides the thumb to 2px from the right edge (track - thumb
// - 4px). The thumb keeps its size while pressed and carries no glyph.
const toggle = tv({
  slots: {
    row: 'inline-flex items-center gap-2 text-primary',
    track: [
      'relative m-0 shrink-0 cursor-pointer rounded-full p-0',
      'transition-[background-color] duration-200 ease-out',
      'after:absolute after:top-1/2 after:left-1/2 after:h-11 after:-translate-1/2'
    ],
    thumb: [
      'pointer-events-none absolute top-0.5 left-0.5 inline-flex items-center justify-center rounded-full',
      'transition-[translate,background-color] duration-200 ease-out'
    ],
    text: 'flex min-w-0 flex-col gap-0.5',
    label: 'cursor-pointer font-normal',
    description: 'text-size-50 font-normal text-secondary',
    stateText: 'min-w-16 self-center text-size-50 font-medium text-secondary'
  },
  variants: {
    size: {
      small: {
        track: 'h-4.5 w-8 after:w-11',
        thumb: 'size-3.5',
        label: 'text-size-50'
      },
      medium: {
        track: 'h-6 w-10 after:w-11',
        thumb: 'size-5',
        label: 'text-size-75'
      },
      large: {
        track: 'h-8 w-13 after:w-13',
        thumb: 'size-7',
        label: TYPOGRAPHY_VARIANTS.f1
      }
    },
    color: {
      neutral: {},
      accent: {}
    },
    on: {
      true: { thumb: 'bg-current text-on-primary' },
      false: {
        track: 'bg-neutral-alpha/20',
        thumb: 'translate-x-0 bg-surface shadow-elevation-low-bottom-24'
      }
    },
    labelPosition: {
      right: {},
      left: { row: 'flex w-full justify-between' }
    },
    busy: {
      true: { track: 'cursor-progress' }
    },
    disabled: {
      true: {
        track: 'cursor-not-allowed bg-disabled',
        thumb: 'bg-surface text-disabled shadow-none',
        label: 'cursor-not-allowed text-disabled',
        description: 'text-disabled'
      }
    }
  },
  compoundVariants: [
    { on: true, size: 'small', class: { thumb: 'translate-x-3.5' } },
    { on: true, size: 'medium', class: { thumb: 'translate-x-4' } },
    { on: true, size: 'large', class: { thumb: 'translate-x-5' } },
    {
      on: true,
      color: 'neutral',
      disabled: false,
      class: {
        track: [
          'bg-action-primary',
          'not-disabled:hover:bg-action-primary-hover not-disabled:active:bg-action-primary-pressed'
        ]
      }
    },
    {
      on: true,
      color: 'accent',
      disabled: false,
      class: {
        track: [
          'bg-accent-solid',
          'not-disabled:hover:bg-accent-solid-hover not-disabled:active:bg-accent-solid-pressed'
        ],
        thumb: 'text-on-accent'
      }
    },
    {
      on: false,
      disabled: false,
      class: {
        track: 'hover:bg-subtle-hover active:bg-selected'
      }
    }
  ],
  defaultVariants: {
    color: 'neutral',
    disabled: false,
    labelPosition: 'right',
    size: 'small'
  }
})

type ToggleVariants = VariantProps<typeof toggle>

export type ToggleProps = Pick<
  ToggleVariants,
  'color' | 'labelPosition' | 'size'
> & {
  checked?: boolean
  defaultChecked?: boolean
  /** invariant: a returned Promise keeps the previous state until it
   * resolves; a rejection leaves the state untouched. */
  onCheckedChange?: (next: boolean) => void | Promise<unknown>
  label?: ReactNode
  description?: ReactNode
  /** Shows "Ligado" / "Desligado" next to the track. */
  showStateText?: boolean
  loading?: boolean
  disabled?: boolean
  id?: string
  className?: string
}

export const Toggle = ({
  checked,
  className,
  color = 'neutral',
  defaultChecked = false,
  description,
  disabled = false,
  id,
  label,
  labelPosition = 'right',
  loading = false,
  onCheckedChange,
  showStateText = false,
  size = 'small'
}: ToggleProps) => {
  const generatedId = useId()
  const switchId = id ?? generatedId
  const labelId = `${switchId}-label`
  const descriptionId = `${switchId}-description`
  const [uncontrolledOn, setUncontrolledOn] = useState(defaultChecked)
  const [pending, setPending] = useState(false)
  const isOn = checked ?? uncontrolledOn
  const busy = loading || pending
  const slots = toggle({ busy, color, disabled, labelPosition, on: isOn, size })

  const commit = (next: boolean) => {
    if (checked === undefined) setUncontrolledOn(next)
  }

  const handleClick = () => {
    if (disabled || busy) return
    const next = !isOn
    const result = onCheckedChange?.(next)
    if (!(result instanceof Promise)) {
      commit(next)
      return
    }
    setPending(true)
    result
      .then(
        () => commit(next),
        () => undefined
      )
      .finally(() => setPending(false))
  }

  const text = (label != null || description != null) && (
    <span className={slots.text()}>
      {label != null && (
        <label className={slots.label()} htmlFor={switchId} id={labelId}>
          {label}
        </label>
      )}
      {description != null && (
        <span className={slots.description()} id={descriptionId}>
          {description}
        </span>
      )}
    </span>
  )

  return (
    <div className={twMerge(slots.row(), className)}>
      {labelPosition === 'left' && text}
      <button
        aria-busy={busy || undefined}
        aria-checked={isOn}
        aria-describedby={description != null ? descriptionId : undefined}
        aria-labelledby={label != null ? labelId : undefined}
        className={twMerge('group/track', slots.track())}
        disabled={disabled}
        id={switchId}
        onClick={handleClick}
        role="switch"
        type="button"
      >
        <span className={slots.thumb()}>
          {busy && (
            <Spinner
              aria-hidden
              className={twMerge(
                'text-primary',
                size === 'small'
                  ? 'size-2.5'
                  : size === 'medium'
                    ? 'size-3.5'
                    : 'size-5'
              )}
            />
          )}
        </span>
      </button>
      {showStateText && (
        <span aria-hidden className={slots.stateText()}>
          {isOn ? 'Ligado' : 'Desligado'}
        </span>
      )}
      {labelPosition === 'right' && text}
      <span className="sr-only" role="status">
        {busy ? 'Salvando…' : ''}
      </span>
    </div>
  )
}
