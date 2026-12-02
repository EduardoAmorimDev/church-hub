import { ComponentProps } from 'react'
import { TYPOGRAPHY_VARIANTS } from '../Typography/data'
import { tv, VariantProps } from '@church/ui/lib/tailwind-variants'

// invariant: Figma `_atom_core_helper_text` is Body/Small (p2) at every
// field size, with no icon; the state only changes the colour.
const helperText = tv({
  base: ['m-0', TYPOGRAPHY_VARIANTS.p2],
  variants: {
    state: {
      default: 'text-secondary',
      error: 'text-danger',
      success: 'text-positive'
    }
  },
  defaultVariants: {
    state: 'default'
  }
})

export type HelperTextProps = ComponentProps<'p'> &
  VariantProps<typeof helperText>

export const HelperText = ({ className, state, ...props }: HelperTextProps) => (
  <p {...props} className={helperText({ className, state })} />
)
