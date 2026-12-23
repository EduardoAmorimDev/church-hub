'use client'

import {
  KeyboardEvent,
  ReactElement,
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
import { Button } from '@church/ui/atoms/Button'
import { Checkbox } from '@church/ui/atoms/Checkbox'
import { Icon } from '@church/ui/atoms/Icon'
import { tv } from '@church/ui/lib/tailwind-variants'
import { SearchField } from '@church/ui/molecules/SearchField'
import { BottomSheet } from '@church/ui/organisms/BottomSheet'
import { matchesWordStart } from '@church/ui/organisms/ComboBox'
import { LAYER, resolveViewport } from '@church/ui/utils'

// why: Figma `mol_core_multi_select` (14248:1255): a ghost trigger that keeps
// the Button Active look while something is chosen or the list is open; the
// popover lists Checkbox rows and shows "Limpar" only with a choice.
const multiSelect = tv({
  slots: {
    root: 'relative inline-flex',
    popover: [
      'absolute top-full left-0 mt-1 flex min-w-60 flex-col gap-2 p-3',
      LAYER.floating,
      'rounded-xl border border-default bg-surface shadow-elevation-high-bottom'
    ],
    list: 'flex flex-col gap-2',
    options: 'flex flex-col',
    clear: 'self-start'
  }
})

// invariant: Button ghost `State=Active` (Figma 6:151), held while active.
export const MULTI_SELECT_ACTIVE =
  'bg-subtle inset-ring inset-ring-border-strong text-action-hover'

// why: "Com mais de 10 opções ganha busca no topo" (Figma).
export const MULTI_SELECT_SEARCH_FROM = 11

export type MultiSelectOption = {
  value: string
  label: string
  disabled?: boolean
}

export type MultiSelectProps<TFieldValues extends FieldValues = FieldValues> = {
  label: string
  options: MultiSelectOption[]
  value?: string[]
  defaultValue?: string[]
  onChange?: (value: string[]) => void
  /** invariant: `button` opens a popover (or a sheet in the App); `list`
   * embeds the options, for use inside a modal. */
  variant?: 'button' | 'list'
  presentation?: 'auto' | 'popover' | 'sheet'
  className?: string
  control?: Control<TFieldValues>
  name?: string
  rules?: RegisterOptions<TFieldValues>
}

type OptionsPanelProps = {
  label: string
  options: MultiSelectOption[]
  chosen: string[]
  onToggle: (value: string, checked: boolean) => void
  onClear: () => void
}

const OptionsPanel = ({
  chosen,
  label,
  onClear,
  onToggle,
  options
}: OptionsPanelProps) => {
  const [query, setQuery] = useState('')
  const slots = multiSelect()
  const visible = options.filter(option =>
    matchesWordStart(option.label, query)
  )

  return (
    <div className={slots.list()}>
      {options.length >= MULTI_SELECT_SEARCH_FROM && (
        <SearchField
          aria-label={`Buscar em ${label}`}
          onChange={event => setQuery(event.target.value)}
          onClear={() => setQuery('')}
          size="small"
          value={query}
        />
      )}
      <div aria-label={label} className={slots.options()} role="group">
        {visible.map(option => (
          <Checkbox
            checked={chosen.includes(option.value)}
            disabled={option.disabled}
            key={option.value}
            label={option.label}
            onCheckedChange={checked => onToggle(option.value, checked)}
            size="small"
          />
        ))}
      </div>
      {chosen.length > 0 && (
        <Button
          className={slots.clear()}
          color="neutral"
          onClick={onClear}
          size="small"
          variant="transparent"
        >
          Limpar
        </Button>
      )}
    </div>
  )
}

const toggled = (chosen: string[], value: string, checked: boolean) =>
  checked
    ? [...chosen.filter(item => item !== value), value]
    : chosen.filter(item => item !== value)

// invariant: chosen options first, in their original order, then the rest.
const chosenFirst = (options: MultiSelectOption[], chosen: string[]) => [
  ...options.filter(option => chosen.includes(option.value)),
  ...options.filter(option => !chosen.includes(option.value))
]

const MultiSelectBase = ({
  className,
  defaultValue = [],
  label,
  onChange,
  options,
  presentation = 'auto',
  value,
  variant = 'button'
}: Omit<MultiSelectProps, 'control' | 'name' | 'rules'>) => {
  const popoverId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [own, setOwn] = useState<string[]>(defaultValue)
  const [openAs, setOpenAs] = useState<'popover' | 'sheet' | null>(null)
  const [order, setOrder] = useState(options)
  const [pending, setPending] = useState<string[]>([])
  const chosen = value ?? own
  const slots = multiSelect()

  const commit = (next: string[]) => {
    if (value === undefined) setOwn(next)
    onChange?.(next)
  }

  useEffect(() => {
    if (openAs !== 'popover') return
    const closeOutside = (event: MouseEvent) => {
      if (
        event.target instanceof Node &&
        !rootRef.current?.contains(event.target)
      )
        setOpenAs(null)
    }
    document.addEventListener('mousedown', closeOutside)
    return () => document.removeEventListener('mousedown', closeOutside)
  }, [openAs])

  if (variant === 'list')
    return (
      <div className={className}>
        <OptionsPanel
          chosen={chosen}
          label={label}
          onClear={() => commit([])}
          onToggle={(item, checked) => commit(toggled(chosen, item, checked))}
          options={options}
        />
      </div>
    )

  const open = () => {
    const as =
      presentation === 'auto'
        ? resolveViewport(rootRef.current) === 'mobile'
          ? 'sheet'
          : 'popover'
        : presentation
    setOrder(chosenFirst(options, chosen))
    setPending(chosen)
    setOpenAs(as)
  }

  const active = chosen.length > 0 || openAs !== null

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Escape' || openAs !== 'popover') return
    // why: this Esc closes the list, not the modal around the field.
    event.stopPropagation()
    setOpenAs(null)
    triggerRef.current?.focus()
  }

  return (
    <div
      className={slots.root({ className })}
      onKeyDown={onKeyDown}
      ref={rootRef}
    >
      <Button
        aria-controls={openAs === 'popover' ? popoverId : undefined}
        aria-expanded={openAs !== null}
        aria-haspopup="true"
        className={active ? MULTI_SELECT_ACTIVE : undefined}
        color="neutral"
        endIcon={<Icon name={openAs ? 'expand_less' : 'expand_more'} />}
        onClick={() => (openAs ? setOpenAs(null) : open())}
        ref={triggerRef}
        size="small"
        variant="ghost"
      >
        {chosen.length > 0 ? `${label} (${chosen.length})` : label}
      </Button>
      {openAs === 'popover' && (
        <div className={slots.popover()} id={popoverId}>
          <OptionsPanel
            chosen={chosen}
            label={label}
            onClear={() => commit([])}
            onToggle={(item, checked) => commit(toggled(chosen, item, checked))}
            options={order}
          />
        </div>
      )}
      {openAs === 'sheet' && (
        <BottomSheet
          footer={
            <Button
              onClick={() => {
                commit(pending)
                setOpenAs(null)
              }}
              size="large"
            >
              Ver resultados
            </Button>
          }
          onClose={() => setOpenAs(null)}
          open
          title={label}
        >
          <OptionsPanel
            chosen={pending}
            label={label}
            onClear={() => setPending([])}
            onToggle={(item, checked) =>
              setPending(current => toggled(current, item, checked))
            }
            options={order}
          />
        </BottomSheet>
      )}
    </div>
  )
}

const MultiSelectInner = ({
  control,
  name,
  rules,
  ...props
}: MultiSelectProps) => {
  if (!name || !control) return <MultiSelectBase {...props} />

  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <MultiSelectBase
          {...props}
          onChange={next => {
            field.onChange(next)
            props.onChange?.(next)
          }}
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
export const MultiSelect = MultiSelectInner as <
  TFieldValues extends FieldValues = FieldValues
>(
  props: MultiSelectProps<TFieldValues>
) => ReactElement | null
