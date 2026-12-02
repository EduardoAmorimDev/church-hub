import { tv } from '@church/ui/lib/tailwind-variants'

// why: Figma `_atom_core_feedback_button` (15/11/2026) is a 32px action for
// Alert and Toast, smaller than the 40px Button `small` it replaced.
export const feedbackButton = tv({
  base: [
    'inline-flex h-8 shrink-0 items-center justify-center rounded-lg px-3',
    'font-sans text-size-50 font-medium whitespace-nowrap transition-colors'
  ],
  variants: {
    variant: {
      primary:
        'bg-action-primary text-on-primary hover:bg-action-primary-hover',
      secondary:
        'border border-control bg-transparent text-primary hover:bg-hover'
    }
  },
  defaultVariants: { variant: 'primary' }
})
