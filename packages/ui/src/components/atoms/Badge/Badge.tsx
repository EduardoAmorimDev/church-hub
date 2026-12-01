import { tv, VariantProps } from '@church/ui/lib/tailwind-variants'
import { getTagIcons, tag, TagProps } from '../Tag'

// invariant: Figma Badge (12971:17488). Low reuses the Tag hues, but its
// neutral is the plain `bg/subtle` pill; High fills with the ramp step the
// Figma binds and writes on it in on/danger, on/accent or text/inverse.
const badgeLow = tv({
  extend: tag,
  variants: {
    color: {
      neutral: 'border-0 bg-subtle text-secondary'
    }
  }
})

const badgeHigh = tv({
  extend: tag,
  variants: {
    color: {
      neutral: 'border border-default bg-surface text-secondary',
      red: 'bg-red-67 text-on-danger',
      orange: 'bg-orange-50 text-inverse',
      yellow: 'bg-yellow-33 text-inverse',
      lime: 'bg-lime-33 text-inverse',
      green: 'bg-green-67 text-inverse',
      cyan: 'bg-cyan-67 text-inverse',
      blue: 'bg-blue-67 text-on-accent',
      indigo: 'bg-indigo-67 text-inverse',
      purple: 'bg-purple-67 text-inverse',
      pink: 'bg-pink-67 text-inverse'
    }
  },
  defaultVariants: {
    color: 'neutral',
    size: 'small'
  }
})

export type BadgeProps = TagProps &
  VariantProps<typeof badgeHigh> & {
    variant?: 'low' | 'high'
  }

export const Badge = ({
  children,
  className,
  color = 'neutral',
  endIcon,
  size,
  startIcon,
  variant = 'low',
  ...props
}: BadgeProps) => {
  const [clonedStartIcon, clonedEndIcon] = getTagIcons(
    [startIcon, endIcon],
    size
  )
  const styles = variant === 'low' ? badgeLow : badgeHigh

  return (
    <span className={styles({ className, color, size })} {...props}>
      {clonedStartIcon}
      {children}
      {clonedEndIcon}
    </span>
  )
}
