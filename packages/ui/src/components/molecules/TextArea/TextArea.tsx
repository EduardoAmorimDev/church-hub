'use client'

import {
  ChangeEvent,
  ComponentProps,
  ElementRef,
  forwardRef,
  MouseEvent,
  ReactElement,
  ReactNode,
  Ref,
  RefAttributes,
  useId,
  useRef,
  useState
} from 'react'
import {
  Control,
  Controller,
  FieldValues,
  RegisterOptions
} from 'react-hook-form'
import { HelperText } from '@church/ui/atoms/HelperText'
import { Label } from '@church/ui/atoms/Label'
import { TYPOGRAPHY_VARIANTS } from '@church/ui/atoms/Typography/data'
import {
  fieldHelperState,
  fieldLabelState,
  fieldSkeleton,
  fieldText,
  fieldWrapper,
  mergeRefs
} from '@church/ui/utils'
import { twMerge } from '@church/ui/lib/tailwind-merge'
import { tv, VariantProps } from '@church/ui/lib/tailwind-variants'

// why: Figma `mol_core_text_area` has one (large) size: padding 14/18,
// radius 16, type 18/28, counter under the text in the same box; bg-hover
// on hover, bg-subtle when focused, in error or disabled, and a 2px contour
// (border + 1px ring) on focus and error.
const textArea = tv({
  slots: {
    root: [
      'flex w-full flex-col items-stretch gap-2 rounded-2xl border px-4.5 py-3.5',
      'transition-[border-color,box-shadow,background-color] duration-150 ease-out'
    ],
    textarea: [
      'w-full min-w-0 resize-y bg-transparent outline-none',
      TYPOGRAPHY_VARIANTS.p0
    ],
    counter: ['self-end text-secondary', TYPOGRAPHY_VARIANTS.p3]
  },
  variants: {
    state: {
      default: {},
      error: {},
      success: {}
    },
    disabled: {
      false: { root: 'cursor-text' },
      true: { root: 'cursor-not-allowed border-default bg-subtle' }
    }
  },
  compoundVariants: [
    // hazard: `hover` sorts after `focus-within` in Tailwind, so hover is
    // limited to an unfocused box or it would repaint the focus fill.
    {
      disabled: false,
      state: 'default',
      class: {
        root: [
          'border-default bg-surface hover:not-focus-within:bg-hover',
          'focus-within:border-focus-ring focus-within:bg-subtle',
          'focus-within:ring-1 focus-within:ring-focus-ring'
        ]
      }
    },
    {
      disabled: false,
      state: 'error',
      class: { root: 'border-danger-solid bg-subtle ring-1 ring-danger-solid' }
    },
    {
      disabled: false,
      state: 'success',
      class: {
        root: 'border-positive-solid bg-surface ring-1 ring-positive-solid focus-within:bg-subtle'
      }
    }
  ],
  defaultVariants: {
    disabled: false,
    state: 'default'
  }
})

export type TextAreaProps<TFieldValues extends FieldValues = FieldValues> =
  ComponentProps<'textarea'> &
    VariantProps<typeof textArea> & {
      // why: `TFieldValues` defaults to `FieldValues` so the field works without a
      // form, while a typed `Control<MySchema>` keeps its schema inferred end to
      // end with no cast on the caller's side.
      control?: Control<TFieldValues>
      helperText?: ReactNode
      label?: ReactNode
      // invariant: Figma State=Skeleton: label and help stay, a 100px box
      // pulses at radius 16, with nothing focusable.
      loading?: boolean
      name?: string
      // invariant: false (default) = required, bare label + aria-required; true = "Opcional".
      optional?: boolean
      rules?: RegisterOptions<TFieldValues>
      slotProps?: {
        counter?: ComponentProps<'span'>
        helperText?: ComponentProps<'p'>
        label?: ComponentProps<'label'>
        root?: ComponentProps<'div'>
        textarea?: ComponentProps<'textarea'>
        wrapper?: ComponentProps<'div'>
      }
      /**
       * Tooltip text shown next to the label, on an info icon button
       * rendered alongside it. Same convention as `TextField`.
       */
      tooltip?: string
    }

const TextAreaInner = forwardRef<ElementRef<'textarea'>, TextAreaProps>(
  (
    {
      className,
      control,
      helperText,
      label,
      loading = false,
      name,
      optional = false,
      rows = 4,
      rules,
      slotProps,
      state = 'default',
      tooltip,
      ...props
    },
    ref
  ) => {
    const generatedFieldId = useId()
    const generatedHelperTextId = useId()
    const generatedCounterId = useId()
    const fieldId = props.id ?? generatedFieldId
    const helperTextId = slotProps?.helperText?.id ?? generatedHelperTextId
    const counterId = slotProps?.counter?.id ?? generatedCounterId
    const isRequired = label != null && label !== false && !optional
    const textareaRef = useRef<ElementRef<'textarea'>>(null)
    // invariant: only an uncontrolled field reads this; a `value` or a form
    // is counted on every render, so text set from outside counts too.
    const [characterCount, setCharacterCount] = useState(
      () => String(props.defaultValue ?? '').length
    )

    const handleRootMouseDown = (event: MouseEvent<HTMLDivElement>) => {
      if (event.target === textareaRef.current) return

      event.preventDefault()
      textareaRef.current?.focus()
    }

    const wrap = (
      errorMessage: string | undefined,
      forwardedRef: Ref<HTMLTextAreaElement> | undefined,
      textareaProps: ComponentProps<'textarea'>,
      currentCharacterCount: number
    ) => {
      const currentState = errorMessage ? 'error' : state
      const message = errorMessage ?? helperText
      const hasHelperText = message != null && message !== ''
      const disabled = Boolean(textareaProps.disabled)
      const { maxLength } = textareaProps
      const hasCounter = maxLength != null
      const slots = textArea({ disabled, state: currentState })
      const describedBy =
        [
          textareaProps['aria-describedby'],
          hasHelperText ? helperTextId : undefined,
          hasCounter ? counterId : undefined
        ]
          .filter(Boolean)
          .join(' ') || undefined

      return (
        <div
          {...slotProps?.wrapper}
          className={twMerge(
            fieldWrapper({ className: 'w-full', size: 'large' }),
            slotProps?.wrapper?.className
          )}
        >
          {label && (
            <Label
              {...slotProps?.label}
              htmlFor={fieldId}
              optional={optional}
              size="medium"
              state={fieldLabelState(disabled, currentState)}
              tooltip={tooltip}
            >
              {label}
            </Label>
          )}
          {loading ? (
            <div
              aria-busy="true"
              className={fieldSkeleton({ size: 'textArea' })}
            />
          ) : (
            <div
              {...slotProps?.root}
              className={twMerge(slots.root(), slotProps?.root?.className)}
              onMouseDown={handleRootMouseDown}
            >
              <textarea
                aria-invalid={currentState === 'error' || undefined}
                aria-required={isRequired || undefined}
                rows={rows}
                {...textareaProps}
                {...slotProps?.textarea}
                aria-describedby={describedBy}
                className={twMerge(
                  slots.textarea({ className }),
                  fieldText({ disabled }),
                  slotProps?.textarea?.className
                )}
                id={fieldId}
                ref={mergeRefs(textareaRef, forwardedRef)}
              />
              {hasCounter && (
                <span
                  aria-live="polite"
                  {...slotProps?.counter}
                  className={slots.counter({
                    className: slotProps?.counter?.className
                  })}
                  id={counterId}
                >
                  {currentCharacterCount}/{maxLength}
                  <span className="sr-only"> caracteres</span>
                </span>
              )}
            </div>
          )}
          {hasHelperText && (
            <HelperText
              {...slotProps?.helperText}
              id={helperTextId}
              state={fieldHelperState(disabled, currentState)}
            >
              {message}
            </HelperText>
          )}
        </div>
      )
    }

    if (!name) {
      return wrap(
        undefined,
        ref,
        {
          ...props,
          onChange: (event: ChangeEvent<HTMLTextAreaElement>) => {
            setCharacterCount(event.target.value.length)
            props.onChange?.(event)
          }
        },
        props.value === undefined ? characterCount : String(props.value).length
      )
    }

    return (
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({ field: { ref: fieldRef, ...field }, fieldState }) =>
          wrap(
            fieldState.error?.message,
            mergeRefs(fieldRef, ref),
            {
              ...props,
              ...field,
              onBlur: event => {
                field.onBlur()
                props.onBlur?.(event)
              },
              onChange: event => {
                field.onChange(event)
                props.onChange?.(event)
              }
            },
            String(field.value ?? '').length
          )
        }
      />
    )
  }
)
TextAreaInner.displayName = 'TextArea'

// hazard: `forwardRef` erases the render function's generics, so this
// type-only cast restores them; without it `TextArea` would accept
// `Control<any>` instead of the caller's real field-values type.
export const TextArea = TextAreaInner as <
  TFieldValues extends FieldValues = FieldValues
>(
  props: TextAreaProps<TFieldValues> & RefAttributes<ElementRef<'textarea'>>
) => ReactElement | null
