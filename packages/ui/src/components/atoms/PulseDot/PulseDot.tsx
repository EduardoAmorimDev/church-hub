import { ComponentProps } from 'react'
import { tv, VariantProps } from '@church/ui/lib/tailwind-variants'

// invariant: Figma Pulse dot (14287:2328): an 8px dot and a 21px ring in the
// same colour; the root sets the colour and both parts paint `currentColor`.
// The ring rests at 24% (`data-pulse-ring` stops it under reduced motion).
const pulseDot = tv({
  slots: {
    root: 'relative inline-flex size-2 shrink-0 items-center justify-center',
    dot: 'size-2 rounded-full bg-current',
    ring: [
      'pointer-events-none absolute top-1/2 left-1/2 size-5.25 -translate-1/2',
      'rounded-full bg-current opacity-24 animate-pulse-ring'
    ]
  },
  variants: {
    color: {
      neutral: { root: 'text-secondary' },
      accent: { root: 'text-accent-solid' },
      positive: { root: 'text-positive-solid' },
      attention: { root: 'text-attention-solid' },
      destructive: { root: 'text-danger-solid' },
      red: { root: 'text-red-67' },
      orange: { root: 'text-orange-50' },
      yellow: { root: 'text-yellow-33' },
      lime: { root: 'text-lime-33' },
      green: { root: 'text-green-67' },
      cyan: { root: 'text-cyan-67' },
      blue: { root: 'text-blue-67' },
      indigo: { root: 'text-indigo-67' },
      purple: { root: 'text-purple-67' },
      pink: { root: 'text-pink-67' }
    }
  },
  defaultVariants: { color: 'neutral' }
})

export type PulseDotProps = Omit<ComponentProps<'span'>, 'children' | 'color'> &
  VariantProps<typeof pulseDot> & {
    pulse?: boolean
  }

// why: Figma "Sempre ao lado de um texto que diz o motivo", so the dot is
// decorative and the text beside it carries the meaning.
export const PulseDot = ({
  className,
  color,
  pulse = true,
  ...props
}: PulseDotProps) => {
  const slots = pulseDot({ color })

  return (
    <span {...props} aria-hidden className={slots.root({ className })}>
      {pulse && <span className={slots.ring()} data-pulse-ring="" />}
      <span className={slots.dot()} />
    </span>
  )
}
