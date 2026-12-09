'use client'

import { useId, useState } from 'react'
import { Icon } from '@church/ui/atoms/Icon'
import { IconButton } from '@church/ui/atoms/IconButton'
import { Logo } from '@church/ui/atoms/Logo'
import type { NavItemProps } from '@church/ui/atoms/NavItem'
import { tv } from '@church/ui/lib/tailwind-variants'
import { MenuDrawer } from '@church/ui/organisms/MenuDrawer'
import { SideMenu } from '@church/ui/organisms/SideMenu'
import type { SideMenuProps } from '@church/ui/organisms/SideMenu'
import { PageProps } from './Page.types'

// why: Lamb's skip link stays out of sight until it takes keyboard focus,
// then shows over the page in the top-left corner.
const SKIP_LINK = [
  'sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-70',
  'focus:rounded-lg focus:px-3 focus:py-2 focus:bg-action-primary',
  'focus:text-size-50 focus:font-medium focus:text-inverse'
].join(' ')

// invariant: the Mobile/Tablet/Desktop frame is CSS only (templates
// criteria 3-5): SideMenu and top bar are always in the markup, and
// `tablet-up:`/`desktop-up:` (or an ancestor `[data-viewport]`) pick the
// frame, so server and client HTML match at every width.
const page = tv({
  slots: {
    root: 'relative flex h-full min-h-150 w-full bg-page text-primary',
    sideMenu: '',
    content: 'flex min-w-0 flex-1 flex-col overflow-y-auto',
    topBar: [
      'flex h-16 shrink-0 items-center justify-between',
      'border-b border-default bg-surface px-layout-padding-default',
      'tablet-up:hidden'
    ],
    main: [
      'mx-auto flex w-full max-w-content-max flex-1 flex-col',
      'gap-layout-gap-large px-layout-padding-default',
      'pt-layout-padding-large pb-layout-padding-large page-fab:pb-24'
    ]
  },
  variants: {
    responsive: {
      true: {
        root: 'flex-col tablet-up:flex-row',
        sideMenu: 'hidden tablet-up:flex'
      },
      false: {}
    }
  }
})

const withClose = (item: NavItemProps, close: () => void): NavItemProps => {
  // invariant: a parent only expands its sub-list, so only its sub-items
  // close the drawer (criterion 31). Like NavItem, an empty `subItems` is a
  // leaf, so its own click closes the drawer.
  if (item.subItems && item.subItems.length > 0)
    return {
      ...item,
      subItems: item.subItems.map(subItem => ({
        ...subItem,
        onClick: event => {
          close()
          subItem.onClick?.(event)
        }
      }))
    }

  return {
    ...item,
    onClick: event => {
      close()
      item.onClick?.(event)
    }
  }
}

// why: without a consumer choice the SideMenu is the Tablet rail up to 1023
// and open from 1024 (`'auto'`); the first click fixes a choice that wins at
// every width while the Page is mounted (templates criterion 4).
const useRail = (nav: SideMenuProps | undefined, enabled: boolean) => {
  const [choice, setChoice] = useState<boolean>()
  if (!nav) return undefined
  const consumerChoice =
    nav.collapsed !== undefined || nav.defaultCollapsed !== undefined
  if (!enabled || consumerChoice) return nav

  return {
    ...nav,
    collapsed: choice ?? 'auto',
    onCollapsedChange: (next: boolean) => {
      setChoice(next)
      nav.onCollapsedChange?.(next)
    }
  } satisfies SideMenuProps
}

export const Page = ({
  children,
  header,
  nav,
  responsive = true,
  skipLinkLabel = 'Pular para o conteúdo'
}: PageProps) => {
  const mainId = useId()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const switches = Boolean(nav) && responsive
  const sideMenu = useRail(nav, switches)
  const slots = page({ responsive: switches })
  const close = () => setDrawerOpen(false)

  return (
    <div className={slots.root()} data-slot="page">
      <a className={SKIP_LINK} href={`#${mainId}`}>
        {skipLinkLabel}
      </a>
      {sideMenu && <SideMenu {...sideMenu} className={slots.sideMenu()} />}
      <div className={slots.content()}>
        {switches && (
          <div className={slots.topBar()}>
            <Logo className="h-8" variant="full" />
            <IconButton
              aria-expanded={drawerOpen}
              aria-label="Abrir menu"
              color="neutral"
              onClick={() => setDrawerOpen(true)}
              size="medium"
              variant="ghost"
            >
              <Icon name="menu" />
            </IconButton>
          </div>
        )}
        <main className={slots.main()} id={mainId} tabIndex={-1}>
          {header}
          {children}
        </main>
      </div>
      {nav && switches && (
        <MenuDrawer
          footerItems={nav.footerItems?.map(item => withClose(item, close))}
          items={nav.items.map(item => withClose(item, close))}
          label={nav.label}
          onClose={close}
          onProfileClick={nav.onProfileClick}
          open={drawerOpen}
          profileMenuItems={nav.profileMenuItems}
          side="right"
          user={nav.user}
        />
      )}
    </div>
  )
}
