'use client'

import {
  KeyboardEvent,
  ReactElement,
  ReactNode,
  Ref,
  useEffect,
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
import { TYPOGRAPHY_VARIANTS } from '@church/ui/atoms/Typography/data'
import { tv } from '@church/ui/lib/tailwind-variants'
import { BottomSheet } from '@church/ui/organisms/BottomSheet'
import { LAYER, resolveViewport, SKELETON_PULSE } from '@church/ui/utils'
import { COMBOBOX_EMPTY, COMBOBOX_PLACEHOLDER, matchesWordStart } from './data'

// why: Figma `mol_core_combobox` (14253:205): chips wrap inside a 48px box
// before the search text; the Open box uses border/emphasis, the Enabled one
// border/control (the reverse of the Text field, noted for the designer).
const comboBox = tv({
  slots: {
    root: 'relative flex flex-col gap-1',
    label: [TYPOGRAPHY_VARIANTS.f3, 'text-primary'],
    box: [
      'flex min-h-12 w-full flex-wrap items-center gap-1 rounded-xl border bg-surface px-3 py-2',
      'transition-[border-color] duration-150 ease-out'
    ],
    chip: [
      'inline-flex h-6 items-center gap-1 rounded-md bg-selected pr-1 pl-2 whitespace-nowrap',
      TYPOGRAPHY_VARIANTS.p2,
      'text-primary'
    ],
    remove: [
      'inline-flex size-5 items-center justify-center rounded-md text-secondary',
      'hover:bg-hover'
    ],
    input: [
      'min-w-24 flex-1 border-0 bg-transparent p-0 outline-none',
      TYPOGRAPHY_VARIANTS.p2,
      'text-primary placeholder:text-placeholder'
    ],
    chevron: 'ml-auto shrink-0 text-secondary',
    popover: [
      'absolute inset-x-0 top-full mt-1 max-h-72 overflow-y-auto p-1',
      LAYER.floating,
      'rounded-xl border border-default bg-surface shadow-elevation-high-bottom scrollbar'
    ],
    list: 'm-0 flex list-none flex-col p-0',
    optionLabel: 'min-w-0 flex-1 truncate',
    empty: [TYPOGRAPHY_VARIANTS.p2, 'px-3 py-2 text-secondary'],
    sheetSearch: [
      'mb-2 h-10 w-full rounded-lg border border-emphasis bg-surface px-3 outline-none',
      TYPOGRAPHY_VARIANTS.p2,
      'text-primary placeholder:text-placeholder focus:border-focus-ring'
    ],
    skeleton: ['h-12 w-full rounded-xl bg-hover', SKELETON_PULSE]
  },
  variants: {
    open: {
      true: { box: 'border-emphasis' },
      false: { box: 'border-control' }
    },
    disabled: {
      true: { box: 'cursor-not-allowed border-transparent bg-subtle' },
      false: { box: 'cursor-text' }
    }
  },
  defaultVariants: { disabled: false, open: false }
})

export const comboBoxOption = tv({
  base: [
    'flex h-10 cursor-pointer items-center gap-2 rounded-lg px-3',
    TYPOGRAPHY_VARIANTS.p2,
    'text-primary'
  ],
  variants: {
    active: { true: 'bg-hover', false: '' },
    disabled: { true: 'cursor-not-allowed text-disabled', false: '' }
  },
  defaultVariants: { active: false, disabled: false }
})

export type ComboBoxOption = {
  value: string
  label: string
  disabled?: boolean
}

export type ComboBoxProps<TFieldValues extends FieldValues = FieldValues> = {
  label: string
  options: ComboBoxOption[]
  /** invariant: the chosen values, in the order they were chosen. */
  value?: string[]
  defaultValue?: string[]
  onChange?: (value: string[]) => void
  placeholder?: string
  disabled?: boolean
  // invariant: Figma State=Skeleton: the label stays, the box pulses.
  loading?: boolean
  /** why: `auto` decides Painel (popover) or App (BottomSheet) when the list
   * opens, never in render, as in the Select. */
  presentation?: 'auto' | 'popover' | 'sheet'
  helperText?: ReactNode
  state?: 'default' | 'error'
  id?: string
  className?: string
  control?: Control<TFieldValues>
  name?: string
  rules?: RegisterOptions<TFieldValues>
}

type ComboBoxBaseProps = Omit<ComboBoxProps, 'control' | 'rules'> & {
  inputRef?: Ref<HTMLInputElement>
  onBlur?: () => void
}

const ComboBoxBase = ({
  className,
  defaultValue = [],
  disabled = false,
  helperText,
  id,
  inputRef,
  label,
  loading = false,
  onBlur,
  onChange,
  options,
  placeholder = COMBOBOX_PLACEHOLDER,
  presentation = 'auto',
  state = 'default',
  value
}: ComboBoxBaseProps) => {
  const generatedId = useId()
  const baseId = id ?? generatedId
  const labelId = `${baseId}-label`
  const listId = `${baseId}-listbox`
  const helperId = `${baseId}-helper`
  const rootRef = useRef<HTMLDivElement>(null)
  const [own, setOwn] = useState<string[]>(defaultValue)
  const [openAs, setOpenAs] = useState<'popover' | 'sheet' | null>(null)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const chosen = value ?? own
  const open = openAs !== null
  const visible = options.filter(option =>
    matchesWordStart(option.label, query)
  )
  const activeOption = visible[active]
  const slots = comboBox({ disabled, open })
  const optionId = (index: number) => `${baseId}-option-${index}`

  useEffect(() => {
    if (openAs !== 'popover') return
    const closeOutside = (event: MouseEvent) => {
      if (
        event.target instanceof Node &&
        !rootRef.current?.contains(event.target)
      ) {
        setOpenAs(null)
        setQuery('')
        onBlur?.()
      }
    }
    document.addEventListener('mousedown', closeOutside)
    return () => document.removeEventListener('mousedown', closeOutside)
  }, [onBlur, openAs])

  const activeId = open && activeOption ? optionId(active) : undefined

  useEffect(() => {
    if (!activeId) return
    const node = document.getElementById(activeId)
    if (node && typeof node.scrollIntoView === 'function')
      node.scrollIntoView({ block: 'nearest' })
  }, [activeId])

  const commit = (next: string[]) => {
    if (value === undefined) setOwn(next)
    onChange?.(next)
  }

  const toggle = (option: ComboBoxOption | undefined) => {
    if (!option || option.disabled) return
    commit(
      chosen.includes(option.value)
        ? chosen.filter(item => item !== option.value)
        : [...chosen, option.value]
    )
  }

  const openList = () => {
    if (disabled || open) return
    setOpenAs(
      presentation === 'auto'
        ? resolveViewport(rootRef.current) === 'mobile'
          ? 'sheet'
          : 'popover'
        : presentation
    )
    setActive(0)
  }

  const closeList = () => {
    setOpenAs(null)
    setQuery('')
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) return openList()
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActive(index =>
        Math.min(Math.max(index + step, 0), Math.max(visible.length - 1, 0))
      )
    } else if (event.key === 'Enter' && open) {
      event.preventDefault()
      toggle(activeOption)
    } else if (event.key === 'Escape' && open) {
      event.preventDefault()
      // why: this Esc closes the list, not the modal around the field.
      event.stopPropagation()
      closeList()
    } else if (event.key === 'Backspace' && query === '' && chosen.length) {
      commit(chosen.slice(0, -1))
    }
  }

  const labelOf = (item: string) =>
    options.find(option => option.value === item)?.label ?? item

  const listbox = (
    <ul
      aria-labelledby={labelId}
      aria-multiselectable="true"
      className={slots.list()}
      id={listId}
      role="listbox"
    >
      {visible.length === 0 ? (
        <li className={slots.empty()} role="presentation">
          {COMBOBOX_EMPTY}
        </li>
      ) : (
        visible.map((option, index) => {
          const selected = chosen.includes(option.value)
          return (
            <li
              aria-disabled={option.disabled || undefined}
              aria-selected={selected}
              className={comboBoxOption({
                active: index === active,
                disabled: Boolean(option.disabled)
              })}
              id={optionId(index)}
              key={option.value}
              onClick={() => toggle(option)}
              onMouseDown={event => event.preventDefault()}
              onMouseEnter={() => setActive(index)}
              role="option"
            >
              <span className={slots.optionLabel()}>{option.label}</span>
              {selected && (
                <Icon className="text-primary" name="check" size="medium" />
              )}
            </li>
          )
        })
      )}
    </ul>
  )

  const comboboxProps = {
    'aria-activedescendant': activeId,
    'aria-autocomplete': 'list' as const,
    'aria-controls': listId,
    'aria-expanded': open,
    onChange: (event: { target: { value: string } }) => {
      setQuery(event.target.value)
      setActive(0)
      openList()
    },
    onKeyDown: handleKeyDown,
    placeholder,
    role: 'combobox',
    type: 'text',
    value: query
  }

  return (
    <div className={slots.root({ className })} ref={rootRef}>
      <label className={slots.label()} htmlFor={baseId} id={labelId}>
        {label}
      </label>
      {loading ? (
        <div aria-busy="true" className={slots.skeleton()} />
      ) : (
        <div className={slots.box()} onClick={openList}>
          {chosen.map(item => (
            <span className={slots.chip()} key={item}>
              {labelOf(item)}
              <button
                aria-label={`Remover ${labelOf(item)}`}
                className={slots.remove()}
                disabled={disabled}
                onClick={event => {
                  event.stopPropagation()
                  commit(chosen.filter(entry => entry !== item))
                }}
                type="button"
              >
                <Icon name="close" size="small" />
              </button>
            </span>
          ))}
          <input
            {...comboboxProps}
            aria-describedby={helperText != null ? helperId : undefined}
            aria-invalid={state === 'error' || undefined}
            className={slots.input()}
            disabled={disabled}
            id={baseId}
            ref={inputRef}
          />
          <Icon
            className={slots.chevron()}
            name={open ? 'expand_less' : 'expand_more'}
            size="large"
          />
        </div>
      )}
      {helperText != null && (
        <HelperText id={helperId} state={state}>
          {helperText}
        </HelperText>
      )}
      {openAs === 'popover' && <div className={slots.popover()}>{listbox}</div>}
      {openAs === 'sheet' && (
        <BottomSheet
          onClose={() => {
            closeList()
            onBlur?.()
          }}
          open
          title={label}
        >
          <input
            {...comboboxProps}
            aria-label={label}
            className={slots.sheetSearch()}
          />
          {listbox}
        </BottomSheet>
      )}
    </div>
  )
}

const ComboBoxInner = ({ control, name, rules, ...props }: ComboBoxProps) => {
  if (!name || !control) return <ComboBoxBase {...props} name={name} />

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <ComboBoxBase
          {...props}
          helperText={fieldState.error?.message ?? props.helperText}
          inputRef={field.ref}
          name={name}
          onBlur={field.onBlur}
          onChange={next => {
            field.onChange(next)
            props.onChange?.(next)
          }}
          state={fieldState.error ? 'error' : props.state}
          value={Array.isArray(field.value) ? field.value : []}
        />
      )}
      rules={rules}
    />
  )
}

// why: the inner component is typed with the base `FieldValues`; this
// type-only cast restores the generic signature so a caller's
// `Control<MySchema>` is inferred end to end, as in Select.
export const ComboBox = ComboBoxInner as <
  TFieldValues extends FieldValues = FieldValues
>(
  props: ComboBoxProps<TFieldValues>
) => ReactElement | null
