import type { IconName } from '../../atoms/Icon'
import { Size } from '@church/ui/models'
import { tv } from '@church/ui/lib/tailwind-variants'
import { SKELETON_PULSE } from '../skeleton'

export type FieldSize = 'small' | 'medium' | 'large'
export type FieldState = 'default' | 'error' | 'success'

// invariant: one box for every field of the base (Field, Select and the
// Paginator fields), so their rest, hover, focus, error, success and
// disabled looks never drift apart. Error and success draw a 2px contour
// (border + 1px ring) like focus, in the semantic solid colours.
export const fieldControl = tv({
  base: 'group border transition-[border-color,box-shadow] duration-150 ease-out',
  variants: {
    state: {
      default: '',
      error: '',
      success: ''
    },
    disabled: {
      false: 'cursor-text bg-surface',
      true: 'cursor-not-allowed border-transparent bg-subtle'
    }
  },
  compoundVariants: [
    // hazard: `hover` sorts after `focus-within` in Tailwind, so hover is
    // limited to an unfocused box or it would repaint the focus border.
    {
      disabled: false,
      state: 'default',
      class: [
        'border-emphasis hover:not-focus-within:border-default',
        'focus-within:border-focus-ring focus-within:ring-1 focus-within:ring-focus-ring'
      ]
    },
    {
      disabled: false,
      state: 'error',
      class: 'border-danger-solid ring-1 ring-danger-solid'
    },
    {
      disabled: false,
      state: 'success',
      class: 'border-positive-solid ring-1 ring-positive-solid'
    }
  ],
  defaultVariants: {
    disabled: false,
    state: 'default'
  }
})

export const fieldText = tv({
  variants: {
    disabled: {
      false: 'text-primary placeholder:text-placeholder',
      true: 'cursor-not-allowed text-disabled placeholder:text-disabled'
    }
  },
  defaultVariants: { disabled: false }
})

export const FIELD_ICON_COLOR =
  'text-secondary data-[disabled=true]:text-disabled'

// why: Lamb's in-field action (show password, clear search) keeps a 32px
// target that its negative margin folds into the field's padding.
export const fieldActionButton = tv({
  base: [
    'inline-flex shrink-0 items-center justify-center rounded-lg',
    'text-secondary transition-colors not-disabled:hover:bg-hover'
  ],
  variants: {
    size: {
      small: 'size-6 -m-1',
      medium: 'size-8 -m-1',
      large: 'size-8 -m-1'
    }
  },
  defaultVariants: { size: 'medium' }
})

export const fieldWrapper = tv({
  base: 'flex flex-col',
  variants: {
    size: {
      small: 'gap-1',
      medium: 'gap-1.5',
      large: 'gap-2'
    }
  },
  defaultVariants: { size: 'medium' }
})

// invariant: Figma's in-box icons sit one step above the field size:
// 20px in `small`, 24 in `medium` and 28 in `large`.
export const FIELD_ICON_SIZE = {
  small: 'medium',
  medium: 'large',
  large: 'xLarge'
} as const satisfies Record<FieldSize, Size>

export const FIELD_STATE_ICON = {
  default: undefined,
  error: 'error_outline',
  success: 'check_circle'
} as const satisfies Record<FieldState, IconName | undefined>

// why: disabled wins over error and success, and a field in success keeps
// its help text secondary; only error paints it (Figma Validation).
export const fieldLabelState = (disabled: boolean, state: FieldState) =>
  disabled ? 'disabled' : state

export const fieldHelperState = (disabled: boolean, state: FieldState) =>
  !disabled && state === 'error' ? 'error' : 'default'

// invariant: Figma State=Skeleton keeps the box's height and radius per size
// (40/8, 48/12, 56/16; the TextArea 100/16), so nothing jumps when the
// value arrives.
export const fieldSkeleton = tv({
  base: ['w-full bg-hover', SKELETON_PULSE],
  variants: {
    size: {
      small: 'h-10 rounded-lg',
      medium: 'h-12 rounded-xl',
      large: 'h-14 rounded-2xl',
      textArea: 'h-25 rounded-2xl'
    }
  },
  defaultVariants: { size: 'medium' }
})
