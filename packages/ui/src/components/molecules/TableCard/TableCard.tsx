'use client'

import { MouseEvent, useId, useState } from 'react'
import { Avatar } from '@church/ui/atoms/Avatar'
import { Badge } from '@church/ui/atoms/Badge'
import { Button } from '@church/ui/atoms/Button'
import { Checkbox } from '@church/ui/atoms/Checkbox'
import { Icon } from '@church/ui/atoms/Icon'
import { IconButton } from '@church/ui/atoms/IconButton'
import { tv } from '@church/ui/lib/tailwind-variants'
import { KeyValue, KeyValueList } from '@church/ui/molecules/KeyValue'
import { MenuDropdown } from '@church/ui/molecules/MenuDropdown'
import { SKELETON_PULSE } from '@church/ui/utils'
import { TableCardProps } from './TableCard.types'

const MAX_PAIRS = 3

// invariant: kebab, action and Checkbox keep their click from the card's.
const stopPropagation = (event: MouseEvent) => event.stopPropagation()

// invariant: Figma `mol_painel_table_card` (14436:715) pads 12/48/12/16 and
// 12/8/12/16 in Skeleton (48 keeps room for the kebab). Body gap: Default 16
// in every state (user, 04/12/2026); Selection and Skeleton 8.
const tableCard = tv({
  slots: {
    root: 'relative flex items-start gap-3 bg-surface pt-3 pb-3 pl-4',
    press: [
      'absolute inset-0 cursor-pointer border-0 bg-transparent p-0',
      'active:bg-hover',
      'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring'
    ],
    check: 'flex size-8 shrink-0 items-center justify-center',
    // why: Figma draws one 2px ring inside the card on focus, so the box drops
    // its own outline (as the Checkbox `card` variant does).
    checkControl: 'focus-visible:outline-none',
    content: 'flex min-w-0 flex-1 flex-col gap-4',
    head: 'flex flex-col gap-0.5',
    titleRow: 'flex items-center gap-2',
    title: 'm-0 min-w-0 wrap-break-word text-size-75 font-medium text-primary',
    subtitle: 'm-0 text-size-50 leading-5 font-normal text-secondary',
    pairs: 'm-0 flex flex-col gap-1',
    action: 'relative self-start',
    kebab: 'absolute top-1 right-0',
    bar: ['inline-block rounded-lg bg-hover align-middle', SKELETON_PULSE]
  },
  variants: {
    selectable: {
      true: {
        root: [
          'cursor-pointer pr-4',
          'has-[input:focus-visible]:outline-2 has-[input:focus-visible]:-outline-offset-2 has-[input:focus-visible]:outline-focus-ring'
        ],
        content: 'gap-2'
      },
      false: { root: 'pr-12' }
    },
    selected: { true: {}, false: {} },
    loading: { true: {}, false: {} }
  },
  compoundVariants: [
    { selectable: true, selected: true, class: { root: 'bg-selected' } },
    { selectable: true, selected: false, class: { root: 'active:bg-hover' } },
    {
      selectable: false,
      loading: true,
      class: { root: 'pr-2', content: 'gap-2' }
    }
  ],
  defaultVariants: { loading: false, selectable: false, selected: false }
})

export const TableCard = ({
  action,
  avatar,
  badge,
  loading = false,
  menuItems,
  menuLabel = 'Mais ações',
  onClick,
  onSelectedChange,
  pairs,
  selectable = false,
  selected,
  subtitle,
  title
}: TableCardProps) => {
  const titleId = useId()
  const [innerSelected, setInnerSelected] = useState(false)
  const isSelected = selected ?? innerSelected
  const slots = tableCard({ loading, selectable, selected: isSelected })
  const shownPairs = (pairs ?? []).slice(0, MAX_PAIRS)
  const pressable = Boolean(onClick) && !selectable && !loading
  const showMenu =
    !selectable && !loading && menuItems != null && menuItems.length > 0

  const toggle = () => {
    if (loading) return
    const next = !isSelected
    if (selected === undefined) setInnerSelected(next)
    onSelectedChange?.(next)
  }

  const bar = (size: string) => (
    <span aria-hidden="true" className={slots.bar({ className: size })} />
  )

  // why: the empty `press` button gives the card focus, Enter and Space; its
  // click bubbles to the root, which also takes pointer clicks on the
  // positioned avatar that paints above it.
  return (
    <div
      aria-busy={loading || undefined}
      className={slots.root()}
      data-selected={(selectable && isSelected) || undefined}
      onClick={selectable ? toggle : pressable ? onClick : undefined}
    >
      {pressable && (
        <button
          aria-labelledby={titleId}
          className={slots.press()}
          type="button"
        />
      )}
      {selectable ? (
        <span className={slots.check()}>
          <Checkbox
            aria-labelledby={titleId}
            checked={isSelected}
            className={slots.checkControl()}
            disabled={loading}
            onChange={toggle}
            onClick={stopPropagation}
            size="small"
          />
        </span>
      ) : (
        avatar && (
          <Avatar
            decorative
            {...avatar}
            loading={loading || avatar.loading}
            size="medium"
          />
        )
      )}
      <div className={slots.content()}>
        <div className={slots.head()}>
          <div className={slots.titleRow()}>
            <p className={slots.title()} id={titleId}>
              {loading ? (
                <>
                  {bar('h-4 w-32')}
                  <span className="sr-only">{title}</span>
                </>
              ) : (
                title
              )}
            </p>
            {badge &&
              (loading ? (
                bar('h-5 w-12 rounded-md')
              ) : (
                <Badge color="neutral" variant="low" {...badge} size="small" />
              ))}
          </div>
          {subtitle != null && (
            <p className={slots.subtitle()}>
              {loading ? bar('h-3 w-24') : subtitle}
            </p>
          )}
        </div>
        {shownPairs.length > 0 && (
          <KeyValueList className={slots.pairs()}>
            {shownPairs.map((pair, index) => (
              <KeyValue
                {...pair}
                density="compact"
                key={index}
                label={loading ? bar('h-3 w-16') : pair.label}
                layout="horizontal"
                loading={loading || pair.loading}
              />
            ))}
          </KeyValueList>
        )}
        {action &&
          (loading ? (
            bar('h-10 w-24')
          ) : (
            <div className={slots.action()} onClick={stopPropagation}>
              <Button
                color="neutral"
                onClick={action.onClick}
                size="small"
                variant="ghost"
              >
                {action.label}
              </Button>
            </div>
          ))}
      </div>
      {showMenu && (
        <div className={slots.kebab()} onClick={stopPropagation}>
          <MenuDropdown
            align="end"
            items={menuItems}
            label={menuLabel}
            strategy="fixed"
            trigger={
              <IconButton
                aria-label={menuLabel}
                color="neutral"
                size="small"
                variant="transparent"
              >
                <Icon name="more_vert" />
              </IconButton>
            }
          />
        </div>
      )}
    </div>
  )
}
