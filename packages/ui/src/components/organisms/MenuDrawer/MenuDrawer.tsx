'use client'

import { useRef } from 'react'
import { Icon } from '@church/ui/atoms/Icon'
import { IconButton } from '@church/ui/atoms/IconButton'
import { Logo } from '@church/ui/atoms/Logo'
import { NavItem } from '@church/ui/atoms/NavItem'
import { tv } from '@church/ui/lib/tailwind-variants'
import { Navigation } from '@church/ui/molecules/Navigation'
import { ProfileButton } from '@church/ui/organisms/SideMenu/components'
import { LAYER, useExitPresence, useModalLayer } from '@church/ui/utils'
import { MENU_DRAWER_EXIT_MS, MENU_DRAWER_MOTION } from './data'
import { MenuDrawerProps } from './MenuDrawer.types'

const menuDrawer = tv({
  slots: {
    scrim: 'fixed inset-0 z-40 bg-scrim',
    panel: [
      'fixed top-0 bottom-0 flex w-menu-drawer max-w-full flex-col',
      LAYER.drawer,
      'bg-surface'
    ],
    bar: [
      'flex h-16 shrink-0 items-center justify-between',
      'border-b border-default bg-surface px-4'
    ],
    middle: 'flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4',
    footer: 'flex flex-col gap-2 border-t border-default px-4 pt-3 pb-4',
    footerList: 'flex flex-col gap-2'
  },
  variants: {
    side: {
      right: { panel: 'right-0 shadow-elevation-high-left' },
      left: { panel: 'left-0 shadow-elevation-high-right' }
    },
    closing: {
      true: {},
      false: {}
    }
  },
  compoundVariants: [
    {
      side: 'right',
      closing: false,
      class: { panel: MENU_DRAWER_MOTION.right.enter }
    },
    {
      side: 'right',
      closing: true,
      class: { panel: MENU_DRAWER_MOTION.right.exit }
    },
    {
      side: 'left',
      closing: false,
      class: { panel: MENU_DRAWER_MOTION.left.enter }
    },
    {
      side: 'left',
      closing: true,
      class: { panel: MENU_DRAWER_MOTION.left.exit }
    }
  ],
  defaultVariants: { closing: false, side: 'right' }
})

export const MenuDrawer = ({
  footerItems = [],
  items,
  label = 'Menu principal',
  onClose,
  onProfileClick,
  open,
  profileMenuItems,
  side = 'right',
  user
}: MenuDrawerProps) => {
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const presence = useExitPresence(open, MENU_DRAWER_EXIT_MS)

  const layer = useModalLayer(open, {
    ref: panelRef,
    onEscape: () => onClose(),
    initialFocus: () => closeRef.current
  })

  if (!presence.mounted) return null

  const slots = menuDrawer({ closing: presence.closing, side })

  return (
    <>
      <div aria-hidden="true" className={slots.scrim()} onClick={onClose} />
      {/* why: `data-viewport="mobile"` keeps the NavItems at 48px (App
          density) at any window width. */}
      <div
        aria-label={label}
        aria-modal="true"
        className={slots.panel()}
        data-side={side}
        data-viewport="mobile"
        onKeyDown={layer.onKeyDown}
        ref={panelRef}
        role="dialog"
        tabIndex={-1}
      >
        <div className={slots.bar()}>
          <Logo className="h-8" variant="full" />
          <IconButton
            aria-label="Fechar menu"
            color="neutral"
            onClick={onClose}
            ref={closeRef}
            size="medium"
            variant="ghost"
          >
            <Icon name="close" />
          </IconButton>
        </div>

        <div className={slots.middle()}>
          <Navigation aria-label={label} collapsed={false} items={items} />
        </div>

        <div className={slots.footer()}>
          {footerItems.length > 0 && (
            <ul className={slots.footerList()}>
              {footerItems.map((item, index) => (
                <NavItem key={index} {...item} collapsed={false} />
              ))}
            </ul>
          )}
          {user && (
            <ProfileButton
              icon="expand_more"
              menuItems={profileMenuItems}
              onClick={onProfileClick}
              user={user}
            />
          )}
        </div>
      </div>
    </>
  )
}
