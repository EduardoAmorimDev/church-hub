'use client'

import {
  ComponentProps,
  ElementRef,
  forwardRef,
  ReactElement,
  ReactNode,
  RefAttributes,
  useId
} from 'react'
import {
  Control,
  Controller,
  FieldValues,
  RegisterOptions
} from 'react-hook-form'
import { HelperText } from '@church/ui/atoms/HelperText'
import { Label } from '@church/ui/atoms/Label'
import { Field, FieldProps } from '../Field'
import {
  fieldHelperState,
  fieldLabelState,
  fieldSkeleton,
  fieldWrapper,
  mergeRefs
} from '@church/ui/utils'
import { twMerge } from '@church/ui/lib/tailwind-merge'

export type TextFieldProps<TFieldValues extends FieldValues = FieldValues> =
  Omit<FieldProps, 'slotProps'> & {
    // why: `TFieldValues` defaults to `FieldValues` so the field works without a
    // form, while a typed `Control<MySchema>` keeps its schema inferred end to
    // end with no cast on the caller's side.
    control?: Control<TFieldValues>
    helperText?: ReactNode
    label?: ReactNode
    // invariant: Figma State=Skeleton: label and help stay, the box pulses
    // at its own height and radius, with nothing focusable.
    loading?: boolean
    name?: string
    // invariant: false (default) = required, bare label + aria-required; true = "Opcional".
    optional?: boolean
    rules?: RegisterOptions<TFieldValues>
    slotProps?: {
      helperText?: ComponentProps<'p'>
      label?: ComponentProps<'label'>
      wrapper?: ComponentProps<'div'>
    }
    /**
     * Tooltip text shown next to the label, on an info icon button rendered
     * alongside it.
     */
    tooltip?: string
  }

const TextFieldInner = forwardRef<ElementRef<'input'>, TextFieldProps>(
  (
    {
      control,
      helperText,
      label,
      loading = false,
      name,
      optional = false,
      rules,
      size = 'medium',
      slotProps,
      state = 'default',
      tooltip,
      ...props
    },
    ref
  ) => {
    // invariant: the id comes from `useId` in both modes; keying it on `name`
    // made two fields with the same name share one id.
    const generatedFieldId = useId()
    const generatedHelperTextId = useId()
    const fieldId = props.id ?? generatedFieldId
    const helperTextId = slotProps?.helperText?.id ?? generatedHelperTextId
    const isRequired = label != null && label !== false && !optional

    const renderField = (
      fieldProps: Partial<FieldProps>,
      currentState: NonNullable<FieldProps['state']>,
      message: ReactNode
    ) => {
      const hasHelperText = message != null && message !== ''
      const disabled = Boolean(props.disabled)

      return (
        <div
          {...slotProps?.wrapper}
          className={twMerge(
            fieldWrapper({ size }),
            slotProps?.wrapper?.className
          )}
        >
          {label && (
            <Label
              {...slotProps?.label}
              htmlFor={fieldId}
              optional={optional}
              size={size}
              state={fieldLabelState(disabled, currentState)}
              tooltip={tooltip}
            >
              {label}
            </Label>
          )}
          {loading ? (
            <div aria-busy="true" className={fieldSkeleton({ size })} />
          ) : (
            <Field
              aria-describedby={hasHelperText ? helperTextId : undefined}
              aria-required={isRequired || undefined}
              size={size}
              {...props}
              {...fieldProps}
              id={fieldId}
              state={currentState}
            />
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
      return renderField({ ref }, state, helperText)
    }

    return (
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({ field: { ref: fieldRef, ...field }, fieldState }) => {
          const errorMessage = fieldState.error?.message

          return renderField(
            {
              ...field,
              onBlur: event => {
                field.onBlur()
                props.onBlur?.(event)
              },
              onChange: event => {
                field.onChange(event)
                props.onChange?.(event)
              },
              ref: mergeRefs(fieldRef, ref)
            },
            fieldState.error ? 'error' : state,
            errorMessage ?? helperText
          )
        }}
      />
    )
  }
)
TextFieldInner.displayName = 'TextField'

// hazard: `forwardRef` erases the render function's generics, so this
// type-only cast restores them; without it `TextField` would accept
// `Control<any>` instead of the caller's real field-values type.
export const TextField = TextFieldInner as <
  TFieldValues extends FieldValues = FieldValues
>(
  props: TextFieldProps<TFieldValues> & RefAttributes<ElementRef<'input'>>
) => ReactElement | null
