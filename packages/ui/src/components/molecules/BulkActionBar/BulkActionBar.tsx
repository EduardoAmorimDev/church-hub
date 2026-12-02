'use client'

import { ComponentProps, useId } from 'react'
import { BulkAction } from '@church/ui/atoms/BulkAction'
import { IconName } from '@church/ui/atoms/Icon'
import { TYPOGRAPHY_VARIANTS } from '@church/ui/atoms/Typography/data'
import { MenuDropdown } from '@church/ui/molecules/MenuDropdown'
import { tv } from '@church/ui/lib/tailwind-variants'

// why: Figma `mol_painel_bulk_action_bar` (14247:569): a dark 56px bar with
// the count, up to 3 actions 4px apart and "Limpar" last; Mobile spans the
// width. Its place over the Table is the organism's (etapa 4).
const bulkActionBar = tv({
  slots: {
    root: [
      'flex h-14 items-center gap-2 rounded-2xl py-2 pr-2 pl-4',
      'bg-neutral-999 shadow-elevation-high-bottom'
    ],
    count: [TYPOGRAPHY_VARIANTS.h5, 'm-0 grow whitespace-nowrap text-inverse'],
    actions: 'flex items-center gap-1'
  },
  variants: {
    size: {
      medium: { root: 'w-fit' },
      small: { root: 'w-full' }
    }
  },
  defaultVariants: { size: 'medium' }
})

// invariant: Figma "aceita até 4 ações"; 3 stay on the bar, the rest go to "Mais".
const MAX_ACTIONS = 4
const VISIBLE = 3

export type BulkBarAction = {
  label: string
  iconName?: IconName
  color?: 'neutral' | 'destructive'
  disabled?: boolean
  onClick: () => void
}

export type BulkActionBarProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** invariant: 0 renders nothing (Figma Don't: "Abrir sem seleção"). */
  count: number
  /** invariant: the count as read ("3 selecionados"). */
  label: string
  actions: BulkBarAction[]
  onClear: () => void
  size?: 'medium' | 'small'
}

export const BulkActionBar = ({
  actions,
  className,
  count,
  label,
  onClear,
  size = 'medium',
  ...props
}: BulkActionBarProps) => {
  const countId = useId()
  if (count <= 0) return null

  const slots = bulkActionBar({ size })
  const accepted = actions.slice(0, MAX_ACTIONS)
  const ordered = [
    ...accepted.filter(action => action.color !== 'destructive'),
    ...accepted.filter(action => action.color === 'destructive')
  ]
  const visible = ordered.length > VISIBLE ? ordered.slice(0, VISIBLE) : ordered
  const overflow = ordered.length > VISIBLE ? ordered.slice(VISIBLE) : []

  return (
    <div
      {...props}
      aria-labelledby={countId}
      className={slots.root({ className })}
      role="group"
    >
      <p className={slots.count()} id={countId}>
        {label}
      </p>
      <div className={slots.actions()}>
        {visible.map(action => (
          <BulkAction
            color={action.color}
            disabled={action.disabled}
            iconName={action.iconName}
            key={action.label}
            label={action.label}
            onClick={action.onClick}
          />
        ))}
        {overflow.length > 0 && (
          <MenuDropdown
            align="end"
            items={overflow.map(action => ({
              color: action.color,
              disabled: action.disabled,
              iconName: action.iconName,
              label: action.label,
              onSelect: action.onClick
            }))}
            label="Mais ações"
            side="top"
            trigger={<BulkAction chevron label="Mais" />}
          />
        )}
        <BulkAction
          aria-label="Limpar seleção"
          iconName="close"
          onClick={onClear}
        />
      </div>
    </div>
  )
}
