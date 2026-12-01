import { ComponentProps } from 'react'
import { twMerge } from '@church/ui/lib/tailwind-merge'

export type CountBadgeProps = Omit<ComponentProps<'span'>, 'children'> & {
  count: number
  /** Above it the badge shows `${max}+`. */
  max?: number
  /** Replaces the default `${count} novos` read by assistive technology. */
  label?: string
}

// why: Figma Count badge (14165:205) "Some quando zera", so nothing renders
// below 1; a generic `<span>` cannot carry a reliable `aria-label`, so the
// name is visually hidden text and the visible digits are hidden from AT.
export const CountBadge = ({
  className,
  count,
  label,
  max = 99,
  ...props
}: CountBadgeProps) =>
  count <= 0 ? null : (
    <span
      {...props}
      className={twMerge(
        'inline-flex h-4.5 min-w-6 items-center justify-center rounded-full px-1 py-px',
        'bg-danger-solid text-size-25 text-on-danger font-medium',
        className
      )}
    >
      <span aria-hidden>{count > max ? `${max}+` : String(count)}</span>
      <span className="sr-only">{label ?? `${count} novos`}</span>
    </span>
  )
