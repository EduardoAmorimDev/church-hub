'use client'

import {
  ChangeEvent,
  ComponentProps,
  ElementRef,
  forwardRef,
  ReactNode,
  useEffect,
  useId,
  useRef,
  useState
} from 'react'
import { Icon } from '../Icon'
import { HelperText } from '@church/ui/atoms/HelperText'
import { TYPOGRAPHY_VARIANTS } from '../Typography/data'
import { mergeRefs } from '@church/ui/utils'
import { twMerge } from '@church/ui/lib/tailwind-merge'
import { tv, VariantProps } from '@church/ui/lib/tailwind-variants'

// why: Figma checks are 13/16/29px (167:1943); 13 and 29 have no named
// `Icon` size, so the nearest token (14, 28) overrides the glyph.
const GLYPH_BY_SIZE = {
  small: { size: 'xSmall', className: 'text-icon-14!' },
  medium: { size: 'small', className: '' },
  large: { size: 'xLarge', className: '' }
} as const

// invariant: the native input is the visible box (`appearance-none`), so the
// global focus outline lands on it; it and the glyph sit centred in `box`
// (Figma 20 in 24, 36 in 40). `not-disabled:` keeps state colours off a
// disabled control.
const checkbox = tv({
  slots: {
    wrapper: 'flex flex-col gap-1.5',
    row: 'group relative inline-flex cursor-pointer items-center gap-2',
    control: [
      'm-0 shrink-0 cursor-pointer appearance-none border-2',
      'transition-[background-color,border-color] duration-250',
      'disabled:cursor-not-allowed'
    ],
    glyph: [
      'pointer-events-none absolute top-1/2 left-1/2 flex -translate-1/2',
      'items-center justify-center text-neutral-00'
    ],
    box: 'relative inline-flex shrink-0 items-center justify-center',
    text: 'flex min-w-0 flex-col gap-0.5',
    label: 'font-medium text-primary',
    description: 'text-size-50 font-normal text-secondary'
  },
  variants: {
    size: {
      small: {
        control: 'size-4 rounded-sm',
        glyph: 'size-4',
        label: 'text-size-50'
      },
      medium: {
        box: 'size-6',
        control: 'size-5 rounded-md',
        glyph: 'size-5',
        label: 'text-size-75'
      },
      large: {
        box: 'size-10',
        control: 'size-9 rounded-md',
        glyph: 'size-9',
        label: TYPOGRAPHY_VARIANTS.f1
      }
    },
    variant: {
      default: {},
      rounded: { control: 'rounded-full' },
      // why: a card draws the keyboard ring around the whole card, so the
      // box drops its own outline there (same as the Radio card).
      card: {
        row: [
          'flex min-h-0 rounded-xl border border-default bg-surface p-4',
          'transition-[background-color,border-color] duration-150 ease-out',
          'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus-ring'
        ],
        control: 'focus-visible:outline-none',
        description: 'leading-5'
      }
    },
    checked: { true: {}, false: {} },
    // why: Figma Checkbox rows are 44/52px around the text; "sem rótulo vira
    // só a caixa" (167:1943), so a bare box (table selection) keeps its size.
    withText: { true: {}, false: {} },
    state: {
      default: {
        control: [
          'not-disabled:data-[state=unchecked]:border-control',
          'not-disabled:data-[state=unchecked]:bg-surface',
          'not-disabled:data-[state=unchecked]:group-hover:border-neutral-83',
          'not-disabled:data-[state=unchecked]:group-hover:bg-hover',
          'not-disabled:data-[state=unchecked]:group-active:border-control',
          'not-disabled:data-[state=unchecked]:group-active:bg-selected',
          'not-disabled:data-[state=checked]:border-action-primary',
          'not-disabled:data-[state=checked]:bg-action-primary',
          'not-disabled:data-[state=indeterminate]:border-action-primary',
          'not-disabled:data-[state=indeterminate]:bg-action-primary'
        ],
        glyph: 'text-on-primary'
      },
      // why: danger-solid is red-67 and positive-solid green-83 in both
      // themes; borders use the primitive, fills the semantic token.
      error: {
        control: [
          'not-disabled:data-[state=unchecked]:border-red-67',
          'not-disabled:data-[state=unchecked]:bg-surface',
          'not-disabled:data-[state=checked]:border-red-67',
          'not-disabled:data-[state=checked]:bg-danger-solid',
          'not-disabled:data-[state=indeterminate]:border-red-67',
          'not-disabled:data-[state=indeterminate]:bg-danger-solid'
        ],
        glyph: 'text-on-danger'
      },
      success: {
        control: [
          'not-disabled:data-[state=unchecked]:border-green-83',
          'not-disabled:data-[state=unchecked]:bg-surface',
          'not-disabled:data-[state=checked]:border-green-83',
          'not-disabled:data-[state=checked]:bg-positive-solid',
          'not-disabled:data-[state=indeterminate]:border-green-83',
          'not-disabled:data-[state=indeterminate]:bg-positive-solid'
        ]
      }
    },
    disabled: {
      true: {
        row: 'cursor-not-allowed',
        control: [
          'border-neutral-33 bg-disabled',
          'data-[state=checked]:border-transparent data-[state=indeterminate]:border-transparent'
        ],
        glyph: 'text-disabled',
        label: 'text-disabled',
        description: 'text-disabled'
      }
    }
  },
  compoundVariants: [
    {
      withText: true,
      variant: ['default', 'rounded'],
      size: ['small', 'medium'],
      class: { row: 'min-h-11' }
    },
    {
      withText: true,
      variant: ['default', 'rounded'],
      size: 'large',
      class: { row: 'min-h-13' }
    },
    {
      variant: 'card',
      disabled: false,
      class: { row: 'hover:bg-hover active:bg-selected' }
    },
    {
      variant: 'card',
      checked: false,
      disabled: false,
      state: ['default', 'success'],
      // why: a pressed card is bg/selected with border/default (167:1943),
      // not the hover neutral-33 outline.
      class: { row: 'hover:border-neutral-33 active:border-default' }
    },
    {
      variant: 'card',
      checked: true,
      disabled: false,
      state: ['default', 'success'],
      class: {
        row: 'border-action-primary inset-ring inset-ring-action-primary'
      }
    },
    {
      variant: 'card',
      disabled: false,
      state: 'error',
      class: { row: 'border-danger-solid' }
    },
    {
      variant: 'card',
      checked: true,
      disabled: false,
      state: 'error',
      class: { row: 'inset-ring inset-ring-danger-solid' }
    },
    {
      variant: 'card',
      disabled: true,
      class: { row: 'border-default bg-hover' }
    }
  ],
  defaultVariants: {
    checked: false,
    disabled: false,
    size: 'small',
    state: 'default',
    variant: 'default',
    withText: false
  }
})

export type CheckboxProps = Omit<
  ComponentProps<'input'>,
  'checked' | 'children' | 'defaultChecked' | 'size' | 'type'
> &
  VariantProps<typeof checkbox> & {
    checked?: boolean
    defaultChecked?: boolean
    /** invariant: reports a boolean; only the `indeterminate` prop sets the
     * mixed state, never a click. */
    onCheckedChange?: (checked: boolean) => void
    helperText?: ReactNode
    description?: ReactNode
    /** invariant: wins over `checked` and shows the dash glyph. */
    indeterminate?: boolean
    label?: ReactNode
  }

export const Checkbox = forwardRef<ElementRef<'input'>, CheckboxProps>(
  (
    {
      'aria-describedby': ariaDescribedBy,
      'aria-invalid': ariaInvalid,
      checked,
      className,
      defaultChecked,
      description,
      disabled,
      helperText,
      id,
      indeterminate = false,
      label,
      onChange,
      onCheckedChange,
      size = 'small',
      state = 'default',
      variant = 'default',
      ...props
    },
    ref
  ) => {
    const generatedId = useId()
    const controlId = id ?? generatedId
    const helperId = `${controlId}-helper`
    const descriptionId = `${controlId}-description`
    const inputRef = useRef<HTMLInputElement>(null)
    const [uncontrolledChecked, setUncontrolledChecked] = useState(
      defaultChecked ?? false
    )
    const isChecked = checked ?? uncontrolledChecked
    const dataState = indeterminate
      ? 'indeterminate'
      : isChecked
        ? 'checked'
        : 'unchecked'
    const hasText = label != null || description != null
    // invariant: the Figma card exists only at Medium (167:1943).
    const boxSize = variant === 'card' ? 'medium' : size
    const slots = checkbox({
      checked: dataState !== 'unchecked',
      disabled,
      size: boxSize,
      state,
      variant,
      withText: hasText
    })
    const glyph = GLYPH_BY_SIZE[boxSize]

    // hazard: a click clears the DOM `indeterminate` flag on its own, so it is
    // re-applied after every render rather than only when the prop changes.
    useEffect(() => {
      if (inputRef.current) inputRef.current.indeterminate = indeterminate
    })

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      if (checked === undefined) setUncontrolledChecked(event.target.checked)
      onChange?.(event)
      onCheckedChange?.(event.target.checked)
    }

    const describedBy =
      [
        ariaDescribedBy,
        description != null ? descriptionId : undefined,
        helperText != null ? helperId : undefined
      ]
        .filter(Boolean)
        .join(' ') || undefined
    // why: with only a description the row is still a label, so a click
    // anywhere on the row or card toggles (criteria 51 and 98).
    const Row = hasText ? 'label' : 'span'

    return (
      <div className={slots.wrapper()}>
        <Row className={slots.row()}>
          <span className={slots.box()}>
            <input
              {...props}
              aria-describedby={describedBy}
              aria-invalid={state === 'error' ? true : ariaInvalid}
              checked={isChecked}
              className={twMerge(slots.control(), className)}
              data-state={dataState}
              disabled={disabled}
              id={controlId}
              onChange={handleChange}
              ref={mergeRefs(ref, inputRef)}
              type="checkbox"
            />
            {dataState !== 'unchecked' && (
              <Icon
                className={twMerge(slots.glyph(), glyph.className)}
                name={indeterminate ? 'remove' : 'check'}
                size={glyph.size}
              />
            )}
          </span>
          {hasText && (
            <span className={slots.text()}>
              {label != null && <span className={slots.label()}>{label}</span>}
              {description != null && (
                <span className={slots.description()} id={descriptionId}>
                  {description}
                </span>
              )}
            </span>
          )}
        </Row>
        {helperText != null && (
          <HelperText id={helperId} state={disabled ? 'default' : state}>
            {helperText}
          </HelperText>
        )}
      </div>
    )
  }
)
Checkbox.displayName = 'Checkbox'
