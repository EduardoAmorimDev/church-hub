'use client'

import { useState } from 'react'
import { Icon } from '@church/ui/atoms/Icon'
import { Logo } from '@church/ui/atoms/Logo'
import { NavItem } from '@church/ui/atoms/NavItem'
import { tv } from '@church/ui/lib/tailwind-variants'
import { Navigation } from '@church/ui/molecules/Navigation'
import { ProfileButton } from './components'
import { SideMenuProps } from './SideMenu.types'

const sideMenu = tv({
  slots: {
    root: [
      'flex h-full shrink-0 flex-col border-r border-default bg-surface',
      'transition-width duration-300 ease-out'
    ],
    head: [
      'relative flex h-16 shrink-0 items-center justify-between',
      'border-b border-default px-4'
    ],
    // why: Lamb pins the button 18px down and 14px past the edge, so it sits
    // on the menu's border line; `z-2` keeps it over the content beside it.
    collapse: [
      'absolute top-4.5 -right-3.5 z-2 inline-flex size-7 items-center justify-center',
      'rounded-full border border-default bg-surface text-neutral-83',
      'shadow-elevation-low-bottom-24',
      'transition-colors hover:bg-hover'
    ],
    middle: 'min-h-0 flex-1 overflow-y-auto px-4 py-4',
    footer: 'flex flex-col gap-4 px-4 pb-4',
    footerList: 'flex flex-col gap-2'
  },
  variants: {
    collapsed: {
      true: {
        root: 'w-sidebar-collapsed',
        head: 'p-4',
        middle: 'px-4',
        footer: 'px-4 py-3'
      },
      false: {
        root: 'w-sidebar'
      },
      auto: {
        root: 'w-sidebar-collapsed desktop-up:w-sidebar',
        head: 'p-4 desktop-up:py-0',
        middle: 'px-4',
        footer: 'px-4 py-3 desktop-up:pt-0 desktop-up:pb-4'
      }
    }
  }
})

export const SideMenu = ({
  className,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  footerItems = [],
  items,
  label = 'Menu principal',
  logo,
  onCollapsedChange,
  onProfileClick,
  profileMenuItems,
  user
}: SideMenuProps) => {
  const [innerCollapsed, setInnerCollapsed] = useState(defaultCollapsed)
  const collapsed = collapsedProp ?? innerCollapsed
  const auto = collapsed === 'auto'
  const slots = sideMenu({ collapsed })

  const setCollapsed = (next: boolean) => {
    if (collapsedProp === undefined) setInnerCollapsed(next)
    onCollapsedChange?.(next)
  }

  const toggleButton = (toCollapse: boolean, className?: string) => (
    <button
      aria-expanded={toCollapse}
      aria-label={toCollapse ? 'Recolher menu' : 'Expandir menu'}
      className={slots.collapse({ className })}
      onClick={() => setCollapsed(toCollapse)}
      type="button"
    >
      <Icon
        className="text-icon-18! text-current"
        name={toCollapse ? 'chevron_left' : 'chevron_right'}
      />
    </button>
  )

  return (
    <aside
      className={slots.root({ className })}
      data-collapsed={collapsed === true}
      data-rail={auto ? 'auto' : undefined}
    >
      <div className={slots.head()}>
        {logo ??
          (auto ? (
            <>
              <Logo className="desktop-up:hidden h-8" variant="symbol" />
              <Logo className="desktop-up:block hidden h-8" variant="full" />
            </>
          ) : collapsed ? (
            <Logo className="h-8" variant="symbol" />
          ) : (
            <Logo className="h-8" variant="full" />
          ))}
        {auto ? (
          <>
            {toggleButton(false, 'desktop-up:hidden')}
            {toggleButton(true, 'hidden desktop-up:inline-flex')}
          </>
        ) : (
          toggleButton(!collapsed)
        )}
      </div>

      <div className={slots.middle()}>
        <Navigation aria-label={label} collapsed={collapsed} items={items} />
      </div>

      <div className={slots.footer()}>
        {footerItems.length > 0 && (
          <ul className={slots.footerList()}>
            {footerItems.map((item, index) => (
              <NavItem key={index} {...item} collapsed={collapsed} />
            ))}
          </ul>
        )}
        {user && (
          <ProfileButton
            collapsed={collapsed}
            menuItems={profileMenuItems}
            onClick={onProfileClick}
            user={user}
          />
        )}
      </div>
    </aside>
  )
}
