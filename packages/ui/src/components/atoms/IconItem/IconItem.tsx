import { cloneElement, ComponentProps, ReactElement, ReactNode } from 'react'
import { IconProps } from '../Icon'
import { TYPOGRAPHY_VARIANTS } from '../Typography/data'
import { twMerge } from '@church/ui/lib/tailwind-merge'

export type IconItemProps = Omit<ComponentProps<'span'>, 'children'> & {
  icon: ReactElement<IconProps>
  children: ReactNode
}

// invariant: Figma Icon item (14287:1015): a 16px icon and a Body/Small label,
// both text/secondary, 8px apart; the icon is decorative.
export const IconItem = ({
  children,
  className,
  icon,
  ...props
}: IconItemProps) => (
  <span
    {...props}
    className={twMerge(
      'text-secondary inline-flex items-center gap-2',
      TYPOGRAPHY_VARIANTS.p2,
      className
    )}
  >
    {cloneElement(icon, {
      'aria-hidden': true,
      className: twMerge('text-current', icon.props.className),
      size: 'small'
    })}
    <span>{children}</span>
  </span>
)
