import { ComponentProps } from 'react'
import { tv, VariantProps } from '@church/ui/lib/tailwind-variants'

// invariant: without `size` the ring follows the surrounding font size
// (`size-em`) and without `color` the current colour, as before the Figma
// Spinner (14165:207) sizes and colours; `data-spinner` is the hook
// `styles.css` slows under reduced motion.
const spinner = tv({
  base: [
    'inline-block shrink-0 animate-spinner rounded-full',
    'border-2 border-current border-r-transparent'
  ],
  variants: {
    size: {
      small: 'size-4',
      medium: 'size-5',
      large: 'size-6'
    },
    color: {
      neutral: 'text-primary',
      accent: 'text-accent-solid',
      inverse: 'text-inverse'
    }
  }
})

export type SpinnerProps = Omit<ComponentProps<'span'>, 'children' | 'color'> &
  VariantProps<typeof spinner> & {
    label?: string
  }

// why: Figma "Sempre com rótulo acessível (aria-label 'Carregando')"; a
// consumer whose surroundings already announce the wait passes `aria-hidden`.
export const Spinner = ({
  'aria-hidden': ariaHidden,
  className,
  color,
  label = 'Carregando',
  size,
  ...props
}: SpinnerProps) => (
  <span
    {...props}
    {...(ariaHidden === true || ariaHidden === 'true'
      ? { 'aria-hidden': true }
      : { 'aria-label': label, role: 'status' })}
    className={spinner({
      className: [size === undefined && 'size-em', className],
      color,
      size
    })}
    data-spinner=""
  />
)
