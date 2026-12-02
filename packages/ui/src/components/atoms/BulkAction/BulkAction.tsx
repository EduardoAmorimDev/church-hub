import { ComponentProps, forwardRef } from 'react'
import { Icon, IconName } from '../Icon'
import { TYPOGRAPHY_VARIANTS } from '../Typography/data'
import { tv } from '@church/ui/lib/tailwind-variants'

// why: Figma `atom_painel_bulk_action` (14247:245) sits on the dark bulk bar,
// so it writes in text/inverse and hovers on the raw neutral-100 the node
// binds; disabled reads neutral-67 and never changes its fill.
const bulkAction = tv({
  base: [
    'inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border-0 bg-transparent px-3',
    TYPOGRAPHY_VARIANTS.f3,
    'whitespace-nowrap transition-colors not-disabled:hover:bg-neutral-100',
    'disabled:text-neutral-67'
  ],
  variants: {
    color: {
      neutral: 'text-inverse',
      destructive: 'text-red-33'
    }
  },
  defaultVariants: { color: 'neutral' }
})

type BulkActionBase = Omit<ComponentProps<'button'>, 'children' | 'color'> & {
  iconName?: IconName
  color?: 'neutral' | 'destructive'
  /** invariant: the "Mais" action: `expand_more` after the label. */
  chevron?: boolean
}

// invariant: an icon-only action (the "Limpar" with `close`) must be named.
export type BulkActionProps = BulkActionBase &
  (
    | { label: string }
    | { label?: undefined; iconName: IconName; 'aria-label': string }
  )

export const BulkAction = forwardRef<HTMLButtonElement, BulkActionProps>(
  (
    {
      chevron = false,
      className,
      color = 'neutral',
      iconName,
      label,
      type = 'button',
      ...props
    },
    ref
  ) => (
    <button
      {...props}
      className={bulkAction({ className, color })}
      ref={ref}
      type={type}
    >
      {iconName && (
        <Icon className="text-current" name={iconName} size="medium" />
      )}
      {label}
      {chevron && (
        <Icon className="text-current" name="expand_more" size="medium" />
      )}
    </button>
  )
)
BulkAction.displayName = 'BulkAction'
