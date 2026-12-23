'use client'

import {
  ChangeEvent,
  ComponentProps,
  ElementRef,
  forwardRef,
  KeyboardEvent,
  ReactElement,
  ReactNode,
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
import { Icon } from '@church/ui/atoms/Icon'
import { Label } from '@church/ui/atoms/Label'
import { Field, FieldProps } from '../Field'
import {
  FIELD_ICON_COLOR,
  FIELD_ICON_SIZE,
  fieldActionButton,
  fieldLabelState,
  fieldWrapper,
  mergeRefs
} from '@church/ui/utils'
import { twMerge } from '@church/ui/lib/tailwind-merge'

export type SearchFieldProps<TFieldValues extends FieldValues = FieldValues> =
  // why: the design draws no error/success or read-only SearchField; every
  // state it defines is the `Field` default state.
  Omit<FieldProps, 'slotProps' | 'state' | 'readOnly'> & {
    // why: `TFieldValues` defaults to `FieldValues` so the field works without a
    // form, while a typed `Control<MySchema>` keeps its schema inferred end to
    // end with no cast on the caller's side.
    control?: Control<TFieldValues>
    helperText?: ReactNode
    label?: ReactNode
    name?: string
    onClear?: () => void
    onSearch?: (value: string) => void
    rules?: RegisterOptions<TFieldValues>
    slotProps?: {
      clearButton?: ComponentProps<'button'>
      helperText?: ComponentProps<'p'>
      label?: ComponentProps<'label'>
      wrapper?: ComponentProps<'div'>
    }
  }

// why: the field draws its own clear button; the browser's native "x" on
// `type="search"` would be a second one.
const HIDE_NATIVE_CLEAR =
  '[&_input::-webkit-search-cancel-button]:appearance-none'

const SearchFieldInner = forwardRef<ElementRef<'input'>, SearchFieldProps>(
  (
    {
      className,
      control,
      defaultValue,
      helperText,
      label,
      name,
      onClear,
      onKeyDown,
      onSearch,
      placeholder = 'Buscar',
      rules,
      size = 'medium',
      slotProps,
      startAdornment,
      type = 'search',
      ...props
    },
    ref
  ) => {
    // invariant: declared in both modes for a stable hook order; only the
    // unbound branch reads it (the RHF branch is fully controlled).
    const [inputValue, setInputValue] = useState(defaultValue ?? '')
    const inputRef = useRef<ElementRef<'input'>>(null)
    const generatedFieldId = useId()
    const generatedHelperTextId = useId()
    const fieldId = props.id ?? generatedFieldId
    const helperTextId = slotProps?.helperText?.id ?? generatedHelperTextId

    const renderSearch = ({
      fieldProps,
      message,
      setValue,
      value
    }: {
      fieldProps: Partial<FieldProps>
      message: ReactNode
      setValue: (value: string) => void
      value: string
    }) => {
      const hasHelperText = message != null && message !== ''
      const clear = () => {
        setValue('')
        onClear?.()
        // hazard: the clear button leaves with the value; focus lost to the
        // page would keep Esc and Tab from the overlay around the field.
        inputRef.current?.focus()
      }
      const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        onKeyDown?.(event)
        if (event.key === 'Enter') onSearch?.(value)
        // why: this Esc is spent on the text; the overlay hears the next one.
        if (event.key === 'Escape' && value !== '') {
          event.stopPropagation()
          clear()
        }
      }

      return (
        <div
          {...slotProps?.wrapper}
          className={twMerge(
            fieldWrapper({ size }),
            slotProps?.wrapper?.className
          )}
          role="search"
        >
          {label && (
            <Label
              {...slotProps?.label}
              htmlFor={fieldId}
              size={size}
              state={fieldLabelState(Boolean(props.disabled), 'default')}
            >
              {label}
            </Label>
          )}
          <Field
            aria-describedby={hasHelperText ? helperTextId : undefined}
            aria-label={label ? undefined : 'Buscar'}
            placeholder={placeholder}
            size={size}
            type={type}
            {...props}
            {...fieldProps}
            className={twMerge(HIDE_NATIVE_CLEAR, className)}
            endAdornment={
              value !== '' && !props.disabled ? (
                <button
                  {...slotProps?.clearButton}
                  aria-label="Limpar busca"
                  className={fieldActionButton({
                    className: slotProps?.clearButton?.className,
                    size
                  })}
                  onClick={clear}
                  type="button"
                >
                  <Icon
                    className={FIELD_ICON_COLOR}
                    name="close"
                    size={FIELD_ICON_SIZE[size]}
                  />
                </button>
              ) : undefined
            }
            id={fieldId}
            onKeyDown={handleKeyDown}
            startAdornment={startAdornment ?? <Icon name="search" />}
          />
          {hasHelperText && (
            <HelperText {...slotProps?.helperText} id={helperTextId}>
              {message}
            </HelperText>
          )}
        </div>
      )
    }

    if (!name) {
      // invariant: a `value` prop keeps the caller in control; otherwise the
      // value lives here so the clear button can follow it without a form.
      const isControlled = 'value' in props
      const value = String((isControlled ? props.value : inputValue) ?? '')

      return renderSearch({
        fieldProps: {
          onChange: event => {
            if (!isControlled) setInputValue(event.target.value)
            props.onChange?.(event)
          },
          ref: mergeRefs(inputRef, ref),
          value
        },
        message: helperText,
        setValue: next => {
          if (!isControlled) setInputValue(next)
          props.onChange?.({
            target: { value: next },
            currentTarget: { value: next }
          } as ChangeEvent<HTMLInputElement>)
        },
        value
      })
    }

    return (
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({ field: { ref: fieldRef, ...field }, fieldState }) =>
          renderSearch({
            fieldProps: {
              ...field,
              onBlur: event => {
                field.onBlur()
                props.onBlur?.(event)
              },
              onChange: event => {
                field.onChange(event)
                props.onChange?.(event)
              },
              ref: mergeRefs(inputRef, mergeRefs(fieldRef, ref))
            },
            message: fieldState.error?.message ?? helperText,
            setValue: next => field.onChange(next),
            value: String(field.value ?? '')
          })
        }
      />
    )
  }
)
SearchFieldInner.displayName = 'SearchField'

// hazard: `forwardRef` erases the render function's generics, so this
// type-only cast restores them; without it `SearchField` would accept
// `Control<any>` instead of the caller's real field-values type.
export const SearchField = SearchFieldInner as <
  TFieldValues extends FieldValues = FieldValues
>(
  props: SearchFieldProps<TFieldValues> & RefAttributes<ElementRef<'input'>>
) => ReactElement | null
