import { ComponentProps } from 'react'
import { TYPOGRAPHY_VARIANTS } from '@church/ui/atoms/Typography/data'
import { tv } from '@church/ui/lib/tailwind-variants'

// why: Figma `mol_core_password_strength` (14250:780): three 4px segments
// over the container width and the p3 level text 4px below; "Sempre com
// texto … A cor acompanha, nunca substitui".
const passwordStrength = tv({
  slots: {
    root: 'flex w-full flex-col gap-1',
    segments: 'flex w-full gap-1',
    segment: 'h-1 flex-1 rounded-lg bg-border-default',
    text: [TYPOGRAPHY_VARIANTS.p3, 'm-0 text-secondary']
  }
})

export type PasswordStrengthLevel = 'empty' | 'weak' | 'medium' | 'strong'

// invariant: Figma Level: how many segments fill, their colour and the text.
export const PASSWORD_LEVELS = {
  empty: {
    filled: 0,
    fill: '',
    text: 'Use 8 caracteres ou mais, com letra e número.'
  },
  weak: { filled: 1, fill: 'bg-text-danger', text: 'Senha fraca' },
  medium: { filled: 2, fill: 'bg-text-attention', text: 'Senha média' },
  strong: { filled: 3, fill: 'bg-text-positive', text: 'Senha forte' }
} as const

export type PasswordStrengthProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** invariant: computed by the caller; the Figma only draws the result. */
  level?: PasswordStrengthLevel
}

export const PasswordStrength = ({
  className,
  level = 'empty',
  ...props
}: PasswordStrengthProps) => {
  const slots = passwordStrength()
  const { fill, filled, text } = PASSWORD_LEVELS[level]

  return (
    <div {...props} className={slots.root({ className })}>
      <div aria-hidden className={slots.segments()}>
        {[0, 1, 2].map(index => (
          <span
            className={slots.segment({
              className: index < filled ? fill : undefined
            })}
            data-filled={index < filled || undefined}
            key={index}
          />
        ))}
      </div>
      <p aria-live="polite" className={slots.text()}>
        {text}
      </p>
    </div>
  )
}
