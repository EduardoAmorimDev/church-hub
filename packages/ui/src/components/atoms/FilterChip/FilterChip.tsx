import { Icon, IconName } from '@church/ui/atoms/Icon'
import { tv } from '@church/ui/lib/tailwind-variants'
import { TYPOGRAPHY_VARIANTS } from '../Typography/data'

// why: each button carries its own `::after` 2px above and below, so the
// 40px chip keeps a 44px hit area on both targets without growing.
const HIT_AREA = 'relative after:absolute after:inset-x-0 after:-inset-y-0.5'

// invariant: Figma Filter chip (14165:206) is 40px tall with a 40px wide
// remove target; the field reads Body/Small and the value Headline/X Small.
// Removable is always applied; Toggle switches between applied and not.
const filterChip = tv({
  slots: {
    root: [
      'inline-flex h-10 items-stretch rounded-lg border whitespace-nowrap',
      'transition-[background-color,border-color] duration-150 ease-out'
    ],
    body: 'inline-flex items-center gap-1 rounded-l-lg pr-1 pl-3',
    label: [TYPOGRAPHY_VARIANTS.p2, 'text-secondary'],
    value: [TYPOGRAPHY_VARIANTS.h5, 'text-primary'],
    remove: [
      HIT_AREA,
      'inline-flex w-10 items-center justify-center rounded-r-lg',
      'not-disabled:active:bg-neutral-a40'
    ]
  },
  variants: {
    form: {
      removable: {},
      toggle: {
        root: [HIT_AREA, 'cursor-pointer items-center gap-1 px-3']
      }
    },
    editable: {
      true: { body: [HIT_AREA, 'not-disabled:hover:bg-selected'] }
    },
    selected: { true: {}, false: {} },
    disabled: {
      true: {
        root: 'cursor-not-allowed border-default bg-transparent text-disabled',
        label: 'text-disabled',
        value: 'text-disabled'
      },
      false: { root: 'text-primary' }
    }
  },
  compoundVariants: [
    {
      form: 'removable',
      disabled: false,
      class: { root: 'border-action-primary bg-hover' }
    },
    {
      form: 'toggle',
      selected: true,
      disabled: false,
      class: {
        root: [
          'border-action-primary bg-hover',
          'hover:bg-selected active:bg-neutral-a40'
        ]
      }
    },
    {
      form: 'toggle',
      selected: false,
      disabled: false,
      class: {
        root: ['border-default bg-surface', 'hover:bg-hover active:bg-selected']
      }
    }
  ],
  defaultVariants: {
    disabled: false,
    editable: false,
    form: 'removable',
    selected: false
  }
})

export type FilterChipProps = {
  label: string
  value?: string
  /** invariant: read only by the toggle form, as `aria-pressed`. */
  selected?: boolean
  onRemove?: () => void
  onClick?: () => void
  iconName?: IconName
  disabled?: boolean
  /** invariant: omitted, `onRemove` picks `removable`; otherwise `toggle`. */
  variant?: 'removable' | 'toggle'
  className?: string
}

export const FilterChip = ({
  className,
  disabled = false,
  iconName,
  label,
  onClick,
  onRemove,
  selected,
  value,
  variant
}: FilterChipProps) => {
  const form = variant ?? (onRemove ? 'removable' : 'toggle')
  const editable = onClick !== undefined && form === 'removable'
  const slots = filterChip({
    disabled,
    editable,
    form,
    selected: Boolean(selected)
  })
  const text =
    value != null ? (
      <>
        <span className={slots.label()}>{label}:</span>{' '}
        <span className={slots.value()}>{value}</span>
      </>
    ) : (
      <span className={slots.value()}>{label}</span>
    )
  const icon = iconName && (
    <Icon className="text-current" name={iconName} size="small" />
  )

  if (form === 'toggle') {
    return (
      <button
        aria-pressed={Boolean(selected)}
        className={slots.root({ className })}
        disabled={disabled}
        onClick={onClick}
        type="button"
      >
        {icon}
        <span>{text}</span>
      </button>
    )
  }

  const full = value != null ? `${label}: ${value}` : label

  return (
    <span className={slots.root({ className })}>
      {editable ? (
        <button
          aria-label={`Editar filtro ${full}`}
          className={slots.body()}
          disabled={disabled}
          onClick={onClick}
          type="button"
        >
          {icon}
          <span>{text}</span>
        </button>
      ) : (
        <span className={slots.body()}>
          {icon}
          <span>{text}</span>
        </span>
      )}
      <button
        aria-label={`Remover filtro ${full}`}
        className={slots.remove()}
        disabled={disabled}
        onClick={onRemove}
        type="button"
      >
        <Icon className="text-current" name="close" size="small" />
      </button>
    </span>
  )
}
