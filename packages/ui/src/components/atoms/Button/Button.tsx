import { forwardRef } from 'react'
import { ComponentWithIconProps } from '../Icon'
import { Typography } from '../Typography'
import { getClonedResizedIcons } from '@church/ui/utils'
import { tv, VariantProps } from '@church/ui/lib/tailwind-variants'

// why: Figma Button (6:151) paints `State=Active` as the `:active` press:
// filled goes to the `-pressed` token, ghost and transparent gain a 1px inner
// outline; ghost keeps the grey `bg-subtle` for every colour (criteria 4-8).
export const buttonBase = tv({
  base: [
    'relative inline-flex shrink-0 items-center justify-center whitespace-nowrap',
    'transition-[background-color] duration-150 ease-out'
  ],
  variants: {
    color: {
      accent: '',
      destructive: '',
      neutral: '',
      positive: ''
    },
    variant: {
      filled: 'disabled:bg-disabled disabled:text-disabled',
      ghost: [
        'bg-subtle disabled:text-disabled',
        'not-disabled:hover:bg-subtle-hover',
        'not-disabled:active:inset-ring not-disabled:active:inset-ring-border-strong'
      ],
      transparent: 'bg-transparent disabled:text-disabled'
    }
  },
  compoundVariants: [
    {
      variant: 'filled',
      color: 'neutral',
      class: [
        'bg-action-primary text-on-primary',
        'not-disabled:hover:bg-action-primary-hover not-disabled:active:bg-action-primary-pressed'
      ]
    },
    {
      variant: 'filled',
      color: 'accent',
      class: [
        'bg-accent-solid text-on-accent',
        'not-disabled:hover:bg-accent-solid-hover not-disabled:active:bg-accent-solid-pressed'
      ]
    },
    {
      variant: 'filled',
      color: 'positive',
      class: [
        'bg-positive-solid text-on-positive',
        'not-disabled:hover:bg-positive-solid-hover not-disabled:active:bg-positive-solid-pressed'
      ]
    },
    {
      variant: 'filled',
      color: 'destructive',
      class: [
        'bg-danger-solid text-on-danger',
        'not-disabled:hover:bg-danger-solid-hover not-disabled:active:bg-danger-solid-pressed'
      ]
    },
    {
      variant: ['ghost', 'transparent'],
      color: 'neutral',
      class: [
        'text-action',
        'not-disabled:hover:text-action-hover not-disabled:active:text-action-hover'
      ]
    },
    {
      variant: ['ghost', 'transparent'],
      color: 'accent',
      class: 'text-accent'
    },
    {
      variant: ['ghost', 'transparent'],
      color: 'positive',
      class: 'text-positive'
    },
    {
      variant: ['ghost', 'transparent'],
      color: 'destructive',
      class: 'text-danger'
    },
    {
      variant: 'ghost',
      color: 'accent',
      class: 'not-disabled:hover:text-link'
    },
    {
      variant: 'transparent',
      color: 'neutral',
      class: [
        'not-disabled:hover:bg-action-subtle',
        'not-disabled:active:inset-ring not-disabled:active:inset-ring-action-primary'
      ]
    },
    {
      variant: 'transparent',
      color: 'accent',
      class: [
        'not-disabled:hover:bg-accent-subtle',
        'not-disabled:active:inset-ring not-disabled:active:inset-ring-accent-solid'
      ]
    },
    {
      variant: 'transparent',
      color: ['positive', 'destructive'],
      class: [
        'not-disabled:hover:bg-hover',
        'not-disabled:active:bg-subtle not-disabled:active:inset-ring not-disabled:active:inset-ring-border-strong'
      ]
    }
  ],
  defaultVariants: {
    color: 'neutral',
    variant: 'filled'
  }
})

// why: the 40px small control keeps a 44px touch target; the pseudo-element
// grows the hit area 2px above and below without changing the box.
export const SMALL_HIT_AREA =
  'after:absolute after:inset-x-0 after:-inset-y-0.5'

// invariant: icons follow the control's text colour, as Lamb's currentColor.
export const BUTTON_ICON_COLOR = 'text-current'

// invariant: Figma Button icons are 28/24/16 for Large/Medium/Small (6:151).
export const BUTTON_ICON_SIZE = {
  large: 'xLarge',
  medium: 'large',
  small: 'small'
} as const

const button = tv({
  extend: buttonBase,
  variants: {
    size: {
      large: 'h-14 gap-2 rounded-2xl px-5 py-3.5',
      medium: 'h-12 gap-1.5 rounded-xl px-4 py-3',
      small: ['h-10 gap-1 rounded-lg px-3 py-2', SMALL_HIT_AREA]
    }
  },
  defaultVariants: { size: 'medium' }
})

export type ButtonProps = ComponentWithIconProps<'button'> &
  VariantProps<typeof button>

const typographyVariantBySize = {
  large: 'f1',
  medium: 'f2',
  small: 'f3'
} as const

export const Button = forwardRef<React.ElementRef<'button'>, ButtonProps>(
  (
    {
      children,
      className,
      color,
      endIcon,
      size = 'medium',
      startIcon,
      type = 'button',
      variant,
      ...props
    },
    ref
  ) => {
    const [clonedStartIcon, clonedEndIcon] = getClonedResizedIcons({
      className: BUTTON_ICON_COLOR,
      icons: [startIcon, endIcon],
      size: BUTTON_ICON_SIZE[size]
    })

    return (
      <button
        ref={ref}
        className={button({ className, color, size, variant })}
        type={type}
        {...props}
      >
        {clonedStartIcon}
        {children != null && (
          <Typography as="span" variant={typographyVariantBySize[size]}>
            {children}
          </Typography>
        )}
        {clonedEndIcon}
      </button>
    )
  }
)
Button.displayName = 'Button'
