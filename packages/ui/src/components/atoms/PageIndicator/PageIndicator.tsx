import { ComponentProps } from 'react'
import { tv, VariantProps } from '@church/ui/lib/tailwind-variants'

// invariant: Figma Page indicator (14287:1018): 2 to 6 dots 8px apart, the
// current one stretched to 24x8. Inverse is for dots over an image.
const pageIndicator = tv({
  slots: {
    root: 'inline-flex items-center gap-2',
    dot: 'h-2 rounded-full transition-[width] duration-200 ease-out'
  },
  variants: {
    color: {
      accent: {},
      neutral: {},
      inverse: {}
    },
    current: {
      true: { dot: 'w-6' },
      false: { dot: 'w-2' }
    }
  },
  compoundVariants: [
    { color: 'accent', current: true, class: { dot: 'bg-accent-solid' } },
    {
      color: 'neutral',
      current: true,
      class: { dot: 'bg-current text-primary' }
    },
    {
      color: 'inverse',
      current: true,
      class: { dot: 'bg-current text-inverse' }
    },
    {
      color: ['accent', 'neutral'],
      current: false,
      class: { dot: 'bg-neutral-alpha/20' }
    },
    {
      color: 'inverse',
      current: false,
      class: { dot: 'bg-current text-inverse opacity-40' }
    }
  ],
  defaultVariants: { color: 'accent', current: false }
})

export type PageIndicatorProps = Omit<
  ComponentProps<'div'>,
  'children' | 'color'
> &
  Pick<VariantProps<typeof pageIndicator>, 'color'> & {
    count: 2 | 3 | 4 | 5 | 6
    /** invariant: zero-based; out-of-range values clamp to the ends. */
    current: number
  }

// why: Figma "Pontos clicáveis pequenos como única navegação" is a Don't, so
// the dots are a picture of the position; out-of-range values clamp to it.
export const PageIndicator = ({
  className,
  color = 'accent',
  count,
  current,
  ...props
}: PageIndicatorProps) => {
  const active = Math.min(Math.max(current, 0), count - 1)
  const slots = pageIndicator({ color })

  return (
    <div
      {...props}
      aria-label={`Item ${active + 1} de ${count}`}
      className={slots.root({ className })}
      role="img"
    >
      {Array.from({ length: count }, (_, index) => (
        <span
          className={slots.dot({ color, current: index === active })}
          data-current={index === active || undefined}
          key={index}
        />
      ))}
    </div>
  )
}
