'use client'

import {
  ComponentProps,
  ReactElement,
  ReactNode,
  useId,
  useMemo,
  useState
} from 'react'
import {
  Control,
  Controller,
  FieldValues,
  RegisterOptions
} from 'react-hook-form'
import { Checkbox } from '@church/ui/atoms/Checkbox'
import { Icon, IconName } from '@church/ui/atoms/Icon'
import { Radio } from '@church/ui/atoms/Radio'
import { Toggle } from '@church/ui/atoms/Toggle'
import { TYPOGRAPHY_VARIANTS } from '@church/ui/atoms/Typography/data'
import { tv } from '@church/ui/lib/tailwind-variants'
import {
  ActionCardControl,
  ActionCardListContext,
  ActionCardListContextValue,
  useActionCardList
} from './ActionCard.context'

// why: Figma `mol_core_action_card` (14291:328): the whole card is the label
// of its control, so the keyboard ring is drawn around the card (2px, 2px
// offset) and the control drops its own outline. Selected is a 1px border
// plus a 1px inset ring: 2px of action-primary without shifting the content.
export const actionCard = tv({
  slots: {
    root: [
      'flex min-h-0 items-start gap-3 rounded-xl border border-default p-layout-padding-small text-left text-primary',
      'transition-[background-color,border-color] duration-150 ease-out',
      'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus-ring',
      '**:focus-visible:outline-none'
    ],
    body: 'flex min-w-0 flex-1 items-start gap-3',
    text: 'flex min-w-0 flex-col gap-1',
    title: [TYPOGRAPHY_VARIANTS.f2, 'text-primary'],
    description: [TYPOGRAPHY_VARIANTS.p2, 'text-secondary']
  },
  variants: {
    selected: { true: {}, false: {} },
    disabled: {
      true: { root: 'cursor-not-allowed bg-disabled' },
      false: { root: 'cursor-pointer bg-surface hover:bg-hover' }
    }
  },
  compoundVariants: [
    {
      selected: true,
      disabled: false,
      class: {
        root: 'border-action-primary inset-ring inset-ring-action-primary'
      }
    }
  ],
  defaultVariants: { disabled: false, selected: false }
})

export type ActionCardProps = {
  /** invariant: inside an `ActionCardList`, the list decides the control. */
  control?: ActionCardControl
  title: ReactNode
  description?: ReactNode
  iconName?: IconName
  /** invariant: required inside an `ActionCardList`; it is the chosen value. */
  value?: string
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  name?: string
  className?: string
}

export const ActionCard = ({
  checked,
  className,
  control = 'checkbox',
  defaultChecked = false,
  description,
  disabled = false,
  iconName,
  name,
  onCheckedChange,
  title,
  value
}: ActionCardProps) => {
  const list = useActionCardList()
  const [uncontrolled, setUncontrolled] = useState(defaultChecked)
  const kind = list?.control ?? control
  const isDisabled = disabled || Boolean(list?.disabled)
  const isChecked =
    list && value !== undefined
      ? list.isSelected(value)
      : (checked ?? uncontrolled)
  const slots = actionCard({ disabled: isDisabled, selected: isChecked })

  const change = (next: boolean) => {
    if (list && value !== undefined) list.toggle(value, next)
    else if (checked === undefined) setUncontrolled(next)
    onCheckedChange?.(next)
  }

  const body = (
    <span className={slots.body()}>
      {iconName && <Icon name={iconName} size="large" />}
      <span className={slots.text()}>
        <span className={slots.title()}>{title}</span>
        {description != null && (
          <span className={slots.description()}>{description}</span>
        )}
      </span>
    </span>
  )

  if (kind === 'radio')
    return (
      <Radio
        checked={isChecked}
        className={slots.root({ className })}
        disabled={isDisabled}
        label={body}
        name={list?.name ?? name}
        onChange={() => change(true)}
        size="medium"
        value={value ?? 'on'}
      />
    )

  return (
    <label className={slots.root({ className })}>
      {kind === 'toggle' ? (
        <>
          {body}
          <Toggle
            checked={isChecked}
            disabled={isDisabled}
            onCheckedChange={change}
            size="small"
          />
        </>
      ) : (
        <>
          <Checkbox
            checked={isChecked}
            disabled={isDisabled}
            name={list?.name ?? name}
            onCheckedChange={change}
            size="medium"
            value={value}
          />
          {body}
        </>
      )}
    </label>
  )
}

type ActionCardListValue = string | string[] | null

export type ActionCardListProps<
  TFieldValues extends FieldValues = FieldValues
> = Omit<ComponentProps<'div'>, 'onChange' | 'defaultValue' | 'role'> & {
  /** invariant: every card of the list uses this control; `radio` holds
   * one `string`, `checkbox` and `toggle` hold a `string[]`. */
  cardControl?: ActionCardControl
  direction?: 'vertical' | 'horizontal'
  value?: ActionCardListValue
  defaultValue?: ActionCardListValue
  onChange?: (value: string | string[]) => void
  disabled?: boolean
  control?: Control<TFieldValues>
  name?: string
  rules?: RegisterOptions<TFieldValues>
  children: ReactNode
}

const actionCardList = tv({
  base: 'flex gap-3',
  variants: {
    direction: {
      vertical: 'flex-col',
      horizontal: 'flex-row *:min-w-0 *:flex-1 *:basis-0'
    }
  },
  defaultVariants: { direction: 'vertical' }
})

const asList = (value: ActionCardListValue | undefined) =>
  Array.isArray(value) ? value : value ? [value] : []

const ActionCardListBase = ({
  cardControl = 'checkbox',
  children,
  className,
  defaultValue = null,
  direction = 'vertical',
  disabled = false,
  name,
  onChange,
  value,
  ...props
}: Omit<ActionCardListProps, 'control' | 'rules'>) => {
  const generatedId = useId()
  const [uncontrolled, setUncontrolled] =
    useState<ActionCardListValue>(defaultValue)
  const current = value !== undefined ? value : uncontrolled
  const single = cardControl === 'radio'

  const context = useMemo<ActionCardListContextValue>(
    () => ({
      control: cardControl,
      disabled,
      isSelected: item => asList(current).includes(item),
      name: name ?? `action-card-list-${generatedId}`,
      toggle: (item, checked) => {
        const chosen = asList(current)
        const next = single
          ? item
          : checked
            ? [...chosen.filter(entry => entry !== item), item]
            : chosen.filter(entry => entry !== item)
        if (value === undefined) setUncontrolled(next)
        onChange?.(next)
      }
    }),
    [cardControl, current, disabled, generatedId, name, onChange, single, value]
  )

  return (
    <div
      {...props}
      className={actionCardList({ className, direction })}
      role={single ? 'radiogroup' : 'group'}
    >
      <ActionCardListContext.Provider value={context}>
        {children}
      </ActionCardListContext.Provider>
    </div>
  )
}

const ActionCardListInner = ({
  control,
  name,
  rules,
  ...props
}: ActionCardListProps) => {
  if (!name || !control) return <ActionCardListBase {...props} name={name} />

  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <ActionCardListBase
          {...props}
          name={name}
          onChange={next => {
            field.onChange(next)
            props.onChange?.(next)
          }}
          value={
            typeof field.value === 'string' || Array.isArray(field.value)
              ? field.value
              : null
          }
        />
      )}
      rules={rules}
    />
  )
}

// why: the inner component is typed with the base `FieldValues`; this
// type-only cast restores the generic signature so a caller's
// `Control<MySchema>` is inferred end to end, as in Select.
export const ActionCardList = ActionCardListInner as <
  TFieldValues extends FieldValues = FieldValues
>(
  props: ActionCardListProps<TFieldValues>
) => ReactElement | null
