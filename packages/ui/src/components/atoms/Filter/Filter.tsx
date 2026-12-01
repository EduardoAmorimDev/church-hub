import { ComponentProps, forwardRef, ReactElement } from 'react'
import { Icon, IconProps } from '../Icon'
import { TYPOGRAPHY_VARIANTS } from '../Typography/data'
import { tv } from '@church/ui/lib/tailwind-variants'

// invariant: Figma Filter (14421:205): the list-bar filter trigger. Label is a
// filter shown on the bar, Icon the "Filtros" button that gathers the others,
// Icon only its mobile form. Open and hover paint `bg/selected`; the count
// only shows with an active filter and never reads 0.
const filter = tv({
  slots: {
    root: [
      'relative inline-flex h-10 shrink-0 items-center rounded-lg bg-subtle whitespace-nowrap',
      'transition-[background-color] duration-150 ease-out',
      'not-disabled:hover:bg-selected disabled:cursor-not-allowed disabled:bg-disabled'
    ],
    label: [TYPOGRAPHY_VARIANTS.p2l, 'text-secondary'],
    value: [TYPOGRAPHY_VARIANTS.f3l, 'text-primary'],
    chevron: 'text-secondary',
    glyph: 'text-primary',
    count: [
      'inline-flex h-5 min-w-5 items-center justify-center rounded-full px-2',
      'bg-current text-action-primary'
    ],
    countDigit: [TYPOGRAPHY_VARIANTS.f4, 'text-on-primary']
  },
  variants: {
    variant: {
      label: { root: 'gap-1 pr-2 pl-3' },
      icon: { root: 'gap-2 px-3' },
      iconOnly: {
        root: 'w-10 justify-center',
        count: 'absolute -top-1.5 -right-1.5'
      }
    },
    open: { true: { root: 'bg-selected' } },
    disabled: {
      true: {
        label: 'text-disabled',
        value: 'text-disabled',
        chevron: 'text-disabled',
        glyph: 'text-disabled',
        count: 'text-disabled'
      }
    }
  },
  defaultVariants: { variant: 'label' }
})

export type FilterProps = Omit<ComponentProps<'button'>, 'children'> & {
  variant?: 'label' | 'icon' | 'iconOnly'
  label?: string
  value?: string
  text?: string
  /** invariant: hidden at 0 (Figma: the count never reads 0). */
  count?: number
  open?: boolean
  icon?: ReactElement<IconProps>
}

export const Filter = forwardRef<HTMLButtonElement, FilterProps>(
  (
    {
      className,
      count = 0,
      disabled = false,
      icon,
      label,
      open = false,
      text = 'Filtros',
      type = 'button',
      value,
      variant = 'label',
      ...props
    },
    ref
  ) => {
    const slots = filter({ disabled, open, variant })
    const showCount = variant !== 'label' && count > 0
    const name = showCount ? `${text}, ${count} ativos` : text

    return (
      <button
        {...props}
        aria-expanded={open}
        aria-label={variant === 'label' ? undefined : name}
        className={slots.root({ className })}
        disabled={disabled}
        ref={ref}
        type={type}
      >
        {variant === 'label' ? (
          <>
            <span className={slots.label()}>{label}</span>
            <span className={slots.value()}>{value}</span>
            <Icon
              aria-hidden
              className={slots.chevron()}
              name={open ? 'expand_less' : 'expand_more'}
              size="medium"
            />
          </>
        ) : (
          <>
            {icon ?? (
              <Icon
                aria-hidden
                className={slots.glyph()}
                name="tune"
                size="medium"
              />
            )}
            {variant === 'icon' && (
              <span className={slots.value()}>{text}</span>
            )}
            {showCount && (
              <span aria-hidden className={slots.count()}>
                <span className={slots.countDigit()}>{count}</span>
              </span>
            )}
          </>
        )}
      </button>
    )
  }
)
Filter.displayName = 'Filter'
