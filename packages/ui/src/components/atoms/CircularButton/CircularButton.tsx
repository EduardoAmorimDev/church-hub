import { cloneElement, ComponentProps, forwardRef, ReactElement } from 'react'
import { IconProps } from '../Icon'
import { TYPOGRAPHY_VARIANTS } from '../Typography/data'
import { twMerge } from '@church/ui/lib/tailwind-merge'
import { tv, VariantProps } from '@church/ui/lib/tailwind-variants'

// invariant: Figma Circular button (14291:723): a 56px circle with a 24px
// icon and a one-word Body/Small label 8px under it. Priority Primary/
// Secondary is `variant` filled/ghost and Type Negative is `destructive`.
const circularButton = tv({
  slots: {
    root: [
      'group inline-flex w-18 flex-col items-center gap-2',
      'cursor-pointer focus-visible:outline-none disabled:cursor-not-allowed'
    ],
    circle: [
      'inline-flex size-14 items-center justify-center rounded-full',
      'transition-[background-color] duration-150 ease-out',
      'group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-focus-ring'
    ],
    label: [TYPOGRAPHY_VARIANTS.p2, 'text-center text-primary']
  },
  variants: {
    variant: { filled: {}, ghost: {} },
    color: {
      neutral: {},
      destructive: { label: 'text-danger' }
    },
    disabled: {
      true: { circle: 'bg-disabled text-disabled', label: 'text-disabled' },
      false: {}
    }
  },
  compoundVariants: [
    {
      variant: 'filled',
      color: 'neutral',
      disabled: false,
      class: {
        circle: [
          'bg-action-primary text-on-primary',
          'group-hover:bg-action-primary-hover group-active:bg-action-primary-pressed'
        ]
      }
    },
    {
      variant: 'ghost',
      color: 'neutral',
      disabled: false,
      class: {
        circle: [
          'bg-subtle text-primary',
          'group-hover:bg-subtle-hover group-active:bg-selected'
        ]
      }
    },
    {
      variant: 'filled',
      color: 'destructive',
      disabled: false,
      class: {
        circle: [
          'bg-danger-solid text-on-danger',
          'group-hover:bg-danger-solid-hover group-active:bg-danger-solid-pressed'
        ]
      }
    },
    {
      variant: 'ghost',
      color: 'destructive',
      disabled: false,
      class: { circle: 'bg-danger-subtle text-danger' }
    }
  ],
  defaultVariants: { color: 'neutral', disabled: false, variant: 'filled' }
})

export type CircularButtonProps = Omit<
  ComponentProps<'button'>,
  'children' | 'color'
> &
  Omit<VariantProps<typeof circularButton>, 'disabled'> & {
    icon: ReactElement<IconProps>
    /** invariant: also the accessible name (Figma: one word). */
    label: string
    hideLabel?: boolean
  }

export const CircularButton = forwardRef<
  HTMLButtonElement,
  CircularButtonProps
>(
  (
    {
      className,
      color,
      disabled = false,
      hideLabel = false,
      icon,
      label,
      type = 'button',
      variant,
      ...props
    },
    ref
  ) => {
    const slots = circularButton({ color, disabled, variant })

    return (
      <button
        {...props}
        aria-label={hideLabel ? label : undefined}
        className={slots.root({ className })}
        disabled={disabled}
        ref={ref}
        type={type}
      >
        <span className={slots.circle()}>
          {cloneElement(icon, {
            'aria-hidden': true,
            className: twMerge('text-current', icon.props.className),
            size: 'large'
          })}
        </span>
        {!hideLabel && <span className={slots.label()}>{label}</span>}
      </button>
    )
  }
)
CircularButton.displayName = 'CircularButton'
