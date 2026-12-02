'use client'

import Link from 'next/link'
import { KeyboardEvent, ReactNode, useId, useRef } from 'react'
import { CountBadge } from '@church/ui/atoms/CountBadge'
import { TYPOGRAPHY_VARIANTS } from '@church/ui/atoms/Typography/data'
import { tv } from '@church/ui/lib/tailwind-variants'
import { PanelTabItem, PanelTabsProps, TabItem, TabsProps } from './Tabs.types'

// why: Figma `mol_core_tabs` type Linha (14225:205): a 42px tab is a 36px
// shape, 4px and a 2px indicator resting on the 1px base line; the row
// scrolls sideways instead of wrapping ("No celular as abas rolam").
const tabs = tv({
  slots: {
    root: 'flex items-end gap-1 overflow-x-auto border-b border-default',
    tab: [
      'group inline-flex h-10.5 shrink-0 flex-col items-stretch gap-1',
      'border-0 bg-transparent p-0 no-underline'
    ],
    shape: [
      'flex h-9 items-center justify-center gap-1.5 rounded-lg px-3',
      'whitespace-nowrap transition-colors'
    ],
    indicator: 'h-0.5 rounded-sm'
  },
  variants: {
    current: {
      true: {
        shape: [TYPOGRAPHY_VARIANTS.h5, 'text-primary'],
        indicator: 'bg-action-primary'
      },
      false: {
        shape: [TYPOGRAPHY_VARIANTS.f3l, 'text-secondary'],
        indicator: 'bg-transparent'
      }
    },
    disabled: {
      true: { tab: 'cursor-not-allowed', shape: 'text-disabled' },
      false: { tab: 'cursor-pointer' }
    }
  },
  compoundVariants: [
    {
      current: false,
      disabled: false,
      class: { shape: 'group-hover:bg-hover group-hover:text-primary' }
    }
  ],
  defaultVariants: { current: false, disabled: false }
})

const content = (
  item: TabItem | PanelTabItem,
  current: boolean,
  disabled: boolean
): ReactNode => {
  const slots = tabs({ current, disabled })

  return (
    <>
      <span className={slots.shape()}>
        {item.label}
        {item.count != null && <CountBadge count={item.count} />}
      </span>
      <span aria-hidden="true" className={slots.indicator()} />
    </>
  )
}

const isPanelTabs = (props: TabsProps): props is PanelTabsProps =>
  props.onChange !== undefined

const PanelTabs = ({
  className,
  items,
  label,
  onChange,
  value
}: PanelTabsProps) => {
  const baseId = useId()
  const refs = useRef<Array<HTMLButtonElement | null>>([])
  const enabled = items
    .map((item, index) => (item.disabled ? -1 : index))
    .filter(index => index >= 0)
  const selected = items.findIndex(
    item => item.value === value && !item.disabled
  )
  const focusable = selected >= 0 ? selected : (enabled[0] ?? -1)

  // invariant: arrows select as they move (automatic activation) and skip
  // disabled tabs, wrapping at the ends; Home and End go to the extremes.
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const position = enabled.indexOf(focusable)
    const last = enabled.length - 1
    const target =
      event.key === 'ArrowRight'
        ? enabled[position >= last ? 0 : position + 1]
        : event.key === 'ArrowLeft'
          ? enabled[position <= 0 ? last : position - 1]
          : event.key === 'Home'
            ? enabled[0]
            : event.key === 'End'
              ? enabled[last]
              : undefined
    const next = target === undefined ? undefined : items[target]
    if (target === undefined || !next) return
    event.preventDefault()
    refs.current[target]?.focus()
    if (next.value !== value) onChange(next.value)
  }

  return (
    <div
      aria-label={label}
      className={tabs().root({ className })}
      onKeyDown={onKeyDown}
      role="tablist"
    >
      {items.map((item, index) => {
        const current = index === selected
        const disabled = Boolean(item.disabled)

        return (
          <button
            aria-controls={item.panelId}
            aria-selected={current}
            className={tabs({ current, disabled }).tab()}
            disabled={disabled}
            id={`${baseId}-tab-${index}`}
            key={item.value}
            onClick={() => {
              if (!current) onChange(item.value)
            }}
            ref={node => {
              refs.current[index] = node
            }}
            role="tab"
            tabIndex={index === focusable ? 0 : -1}
            type="button"
          >
            {content(item, current, disabled)}
          </button>
        )
      })}
    </div>
  )
}

export const Tabs = (props: TabsProps) => {
  if (isPanelTabs(props)) return <PanelTabs {...props} />

  const { className, items, label } = props
  const slots = tabs()

  return (
    <nav aria-label={label} className={slots.root({ className })}>
      {items.map(item => {
        const current = Boolean(item.current)
        const disabled = Boolean(item.disabled)
        const className = tabs({ current, disabled }).tab()

        return disabled ? (
          <span aria-disabled="true" className={className} key={item.href}>
            {content(item, current, disabled)}
          </span>
        ) : (
          <Link
            aria-current={current ? 'page' : undefined}
            className={className}
            href={item.href}
            key={item.href}
          >
            {content(item, current, disabled)}
          </Link>
        )
      })}
    </nav>
  )
}
