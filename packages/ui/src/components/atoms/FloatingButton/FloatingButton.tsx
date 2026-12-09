import { cloneElement, ComponentProps, forwardRef, ReactElement } from 'react'
import { IconProps } from '../Icon'
import { TYPOGRAPHY_VARIANTS } from '../Typography/data'
import { twMerge } from '@church/ui/lib/tailwind-merge'
import { tv } from '@church/ui/lib/tailwind-variants'

// invariant: Figma FAB (14238:2541, 14444:3475): the screen's main action on
// Mobile, 16px from the right edge and 24px from the bottom, round, in the
// platform action colour with `elevation/high/bottom`; hidden from Tablet
// (768) up, where the CTA lives in the page header.
const floatingButton = tv({
  base: [
    'fixed right-4 bottom-6 inline-flex h-14 items-center justify-center gap-2 rounded-full tablet-up:hidden',
    'bg-action-primary text-on-primary shadow-elevation-high-bottom',
    'transition-[background-color] duration-150 ease-out',
    'not-disabled:hover:bg-action-primary-hover not-disabled:active:bg-action-primary-pressed',
    'disabled:cursor-not-allowed disabled:bg-disabled disabled:text-disabled disabled:shadow-none'
  ],
  variants: {
    extended: {
      true: 'pt-3.5 pr-5 pb-3.5 pl-4',
      false: 'size-14 p-3.5'
    }
  },
  defaultVariants: { extended: false }
})

export type FloatingButtonProps = Omit<ComponentProps<'button'>, 'children'> & {
  icon: ReactElement<IconProps>
  /** invariant: becomes the `aria-label` when the button is icon only. */
  label: string
  extended?: boolean
}

export const FloatingButton = forwardRef<
  HTMLButtonElement,
  FloatingButtonProps
>(
  (
    { className, extended = false, icon, label, type = 'button', ...props },
    ref
  ) => (
    <button
      {...props}
      aria-label={extended ? undefined : label}
      className={floatingButton({ className, extended })}
      data-slot="fab"
      ref={ref}
      type={type}
    >
      {cloneElement(icon, {
        'aria-hidden': true,
        className: twMerge('text-current', icon.props.className),
        size: 'xLarge'
      })}
      {extended && <span className={TYPOGRAPHY_VARIANTS.f1}>{label}</span>}
    </button>
  )
)
FloatingButton.displayName = 'FloatingButton'
