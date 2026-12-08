import { ReactNode } from 'react'
import { tv } from '@church/ui/lib/tailwind-variants'

// invariant: Figma `org_core_card` (14284:35108): radius/xl, children
// stretched in a 16px column; only Outlined and Filled remain (14/11).
const card = tv({
  base: 'flex flex-col items-stretch gap-4 rounded-2xl',
  variants: {
    variant: {
      outlined: 'border border-default bg-surface',
      filled: 'bg-subtle'
    },
    padding: {
      compact: 'p-3',
      default: 'p-4',
      comfortable: 'p-6'
    }
  },
  defaultVariants: { padding: 'default', variant: 'outlined' }
})

export type CardProps = {
  variant?: 'outlined' | 'filled'
  // why: the property table's Default wins over the node's Compact (user
  // decision, 04/12/2026).
  padding?: 'compact' | 'default' | 'comfortable'
  children: ReactNode
  className?: string
}

export const Card = ({
  children,
  className,
  padding = 'default',
  variant = 'outlined'
}: CardProps) => (
  <div className={card({ className, padding, variant })}>{children}</div>
)
