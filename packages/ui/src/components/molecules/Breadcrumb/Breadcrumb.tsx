'use client'

import { ComponentProps, MouseEventHandler, useState } from 'react'
import { TYPOGRAPHY_VARIANTS } from '@church/ui/atoms/Typography/data'
import { tv } from '@church/ui/lib/tailwind-variants'

// why: Figma `mol_painel_breadcrumb` (13630:19722): every item, the current
// one included, is Functional/Small text-secondary on a 4/8 `radius/md`
// shape (`_atom_painel_breadcrumb_item`); a linked item only gains bg-hover.
const breadcrumb = tv({
  slots: {
    list: [
      'm-0 flex list-none flex-wrap items-center gap-2 p-0 text-secondary',
      TYPOGRAPHY_VARIANTS.f3
    ],
    item: 'inline-flex items-center gap-2',
    label: 'rounded-10 px-2 py-1 text-secondary no-underline',
    link: 'transition-colors hover:bg-hover',
    more: 'cursor-pointer border-0 bg-transparent font-sans font-medium text-size-50',
    separator: 'text-secondary'
  }
})

export type BreadcrumbItem = {
  label: string
  href?: string
  onClick?: MouseEventHandler<HTMLAnchorElement>
}

export type BreadcrumbProps = Omit<
  ComponentProps<'nav'>,
  'aria-label' | 'children'
> & {
  /** invariant: ordered from the root to the current page, which is last. */
  items: BreadcrumbItem[]
  /** why: names the landmark; Lamb defaults it to "Trilha de navegação". */
  label?: string
}

// invariant: above 4 levels the middle collapses into "…": first, "…" and
// the last two stay (Decided: reticências do Breadcrumb).
const MAX_VISIBLE = 4

export const Breadcrumb = ({
  className,
  items,
  label = 'Trilha de navegação',
  ...props
}: BreadcrumbProps) => {
  const [expanded, setExpanded] = useState(false)
  const slots = breadcrumb()
  const collapsed = !expanded && items.length > MAX_VISIBLE
  const shown = collapsed
    ? items.filter((_, index) => index === 0 || index >= items.length - 2)
    : items

  const separator = (
    <span aria-hidden="true" className={slots.separator()}>
      /
    </span>
  )

  return (
    <nav {...props} aria-label={label} className={className}>
      <ol className={slots.list()}>
        {shown.flatMap((item, index) => {
          const isLast = index === shown.length - 1
          const entry = (
            <li className={slots.item()} key={`${item.label}-${index}`}>
              {isLast ? (
                <span aria-current="page" className={slots.label()}>
                  {item.label}
                </span>
              ) : item.href ? (
                <a
                  className={slots.label({ className: slots.link() })}
                  href={item.href}
                  onClick={item.onClick}
                >
                  {item.label}
                </a>
              ) : (
                <span className={slots.label()}>{item.label}</span>
              )}
              {!isLast && separator}
            </li>
          )

          if (!collapsed || index > 0) return [entry]

          return [
            entry,
            <li className={slots.item()} key="more">
              <button
                aria-label="Mostrar caminho completo"
                className={slots.label({
                  className: [slots.link(), slots.more()]
                })}
                onClick={() => setExpanded(true)}
                type="button"
              >
                …
              </button>
              {separator}
            </li>
          ]
        })}
      </ol>
    </nav>
  )
}
