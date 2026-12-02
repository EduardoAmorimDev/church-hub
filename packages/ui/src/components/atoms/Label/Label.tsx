import { ComponentProps } from 'react'
import { Icon } from '../Icon'
import { Tooltip } from '../Tooltip'
import { TYPOGRAPHY_VARIANTS } from '../Typography/data'
import { tv } from '@church/ui/lib/tailwind-variants'

// invariant: Figma `_atom_core_label`: Body p3 (small) or p1 (medium and
// large) at weight 400. The state only colours the label text; the asterisk
// stays text-danger and "Opcional" text-secondary unless disabled.
const label = tv({
  slots: {
    row: 'flex items-center gap-1',
    text: '',
    required: 'text-danger',
    optional: 'ml-auto'
  },
  variants: {
    size: {
      small: {
        text: TYPOGRAPHY_VARIANTS.p3,
        required: TYPOGRAPHY_VARIANTS.p3,
        optional: TYPOGRAPHY_VARIANTS.p3
      },
      medium: {
        text: TYPOGRAPHY_VARIANTS.p1,
        required: TYPOGRAPHY_VARIANTS.p1,
        optional: TYPOGRAPHY_VARIANTS.p1
      },
      large: {
        text: TYPOGRAPHY_VARIANTS.p1,
        required: TYPOGRAPHY_VARIANTS.p1,
        optional: TYPOGRAPHY_VARIANTS.p1
      }
    },
    state: {
      default: { text: 'text-primary', optional: 'text-secondary' },
      error: { text: 'text-danger', optional: 'text-secondary' },
      success: { text: 'text-positive', optional: 'text-secondary' },
      disabled: { text: 'text-disabled', optional: 'text-disabled' }
    }
  },
  defaultVariants: { size: 'medium', state: 'default' }
})

// why: Figma draws the help icon at 16, 20 and 18px; 18 has no Icon size,
// so `large` overrides the medium glyph with the 18px icon token.
const TOOLTIP_ICON = {
  small: { size: 'small', className: 'text-secondary' },
  medium: { size: 'medium', className: 'text-secondary' },
  large: { size: 'medium', className: 'text-secondary text-icon-18!' }
} as const

export type LabelSize = 'small' | 'medium' | 'large'
export type LabelState = 'default' | 'error' | 'success' | 'disabled'

export type LabelProps = ComponentProps<'label'> & {
  // invariant: omitted = bare label; false = required "*"; true = "Opcional".
  optional?: boolean
  size?: LabelSize
  state?: LabelState
  tooltip?: string
}

export const Label = ({
  children,
  className,
  optional,
  size = 'medium',
  state = 'default',
  tooltip,
  ...props
}: LabelProps) => {
  const slots = label({ size, state })
  const isRequired = optional === false
  const isOptional = optional === true
  const tooltipIcon = TOOLTIP_ICON[size]
  const text = (
    <label {...props} className={slots.text({ className })}>
      {children}
    </label>
  )

  if (!isRequired && !isOptional && !tooltip) {
    return text
  }

  // invariant: the asterisk is a sibling of the label, hidden from assistive
  // tech; the input's `aria-required` carries the requirement instead.
  return (
    <div className={slots.row()}>
      {text}
      {isRequired && (
        <span aria-hidden="true" className={slots.required()}>
          {'*'}
        </span>
      )}
      {isOptional && <span className={slots.optional()}>Opcional</span>}
      {tooltip && (
        <Tooltip content={tooltip}>
          <Icon
            className={tooltipIcon.className}
            disabled={state === 'disabled'}
            fill={1}
            name="info"
            size={tooltipIcon.size}
          />
        </Tooltip>
      )}
    </div>
  )
}
