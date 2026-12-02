'use client'

import {
  ComponentProps,
  KeyboardEvent,
  ReactElement,
  useRef,
  useState
} from 'react'
import {
  Control,
  Controller,
  FieldValues,
  RegisterOptions
} from 'react-hook-form'
import { CountBadge } from '@church/ui/atoms/CountBadge'
import { TYPOGRAPHY_VARIANTS } from '@church/ui/atoms/Typography/data'
import { tv } from '@church/ui/lib/tailwind-variants'

// why: Figma `mol_core_segmented_control` (14239:205): a bg/subtle rail with
// equal-width segments; the chosen one is a raised surface. WAI-ARIA radio
// group with a roving tabindex, so Tab enters once and arrows choose.
const segmented = tv({
  slots: {
    root: 'flex w-full gap-1 rounded-xl bg-subtle p-1',
    option: [
      'inline-flex min-w-0 flex-1 basis-0 items-center justify-center gap-2 rounded-10 px-3 whitespace-nowrap',
      TYPOGRAPHY_VARIANTS.f3,
      'transition-[background-color,color] duration-150 ease-out'
    ]
  },
  variants: {
    size: {
      medium: { option: 'h-9' },
      large: { option: 'h-11' }
    },
    selected: {
      true: {
        option: 'bg-surface text-primary shadow-elevation-low-bottom-24'
      },
      false: { option: 'bg-transparent text-secondary hover:text-primary' }
    }
  },
  defaultVariants: { selected: false, size: 'medium' }
})

export type SegmentedControlOption = {
  value: string
  label: string
  count?: number
  disabled?: boolean
}

export type SegmentedControlProps<
  TFieldValues extends FieldValues = FieldValues
> = Omit<ComponentProps<'div'>, 'onChange' | 'defaultValue' | 'role'> & {
  /** invariant: 2 to 4 options (Figma); others still render as given. */
  options: SegmentedControlOption[]
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  size?: 'medium' | 'large'
  control?: Control<TFieldValues>
  name?: string
  rules?: RegisterOptions<TFieldValues>
}

const SegmentedControlBase = ({
  className,
  defaultValue,
  onChange,
  options,
  size = 'medium',
  value,
  ...props
}: Omit<SegmentedControlProps, 'control' | 'name' | 'rules'>) => {
  const [own, setOwn] = useState(defaultValue ?? options[0]?.value)
  const current = value ?? own
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const enabled = options.filter(option => !option.disabled)
  const focusable = enabled.some(option => option.value === current)
    ? current
    : enabled[0]?.value

  const choose = (next: string) => {
    if (value === undefined) setOwn(next)
    onChange?.(next)
  }

  const handleKeyDown = (event: KeyboardEvent, index: number) => {
    const step =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? -1
          : 0
    if (!step) return
    event.preventDefault()
    for (let offset = 1; offset <= options.length; offset++) {
      const target = (index + step * offset + options.length) % options.length
      const option = options[target]
      if (option && !option.disabled) {
        refs.current[target]?.focus()
        choose(option.value)
        return
      }
    }
  }

  return (
    <div
      {...props}
      className={segmented({ size }).root({ className })}
      role="radiogroup"
    >
      {options.map((option, index) => {
        const selected = option.value === current
        return (
          <button
            aria-checked={selected}
            className={segmented({ selected, size }).option()}
            disabled={option.disabled}
            key={option.value}
            onClick={() => choose(option.value)}
            onKeyDown={event => handleKeyDown(event, index)}
            ref={node => {
              refs.current[index] = node
            }}
            role="radio"
            tabIndex={option.value === focusable ? 0 : -1}
            type="button"
          >
            {option.label}
            {option.count != null && <CountBadge count={option.count} />}
          </button>
        )
      })}
    </div>
  )
}

const SegmentedControlInner = ({
  control,
  name,
  rules,
  ...props
}: SegmentedControlProps) => {
  if (!name || !control) return <SegmentedControlBase {...props} />

  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <SegmentedControlBase
          {...props}
          onChange={next => {
            field.onChange(next)
            props.onChange?.(next)
          }}
          value={typeof field.value === 'string' ? field.value : undefined}
        />
      )}
      rules={rules}
    />
  )
}

// why: the inner component is typed with the base `FieldValues`; this
// type-only cast restores the generic signature so a caller's
// `Control<MySchema>` is inferred end to end, as in Select.
export const SegmentedControl = SegmentedControlInner as <
  TFieldValues extends FieldValues = FieldValues
>(
  props: SegmentedControlProps<TFieldValues>
) => ReactElement | null
