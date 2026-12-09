import type { ComponentProps } from 'react'
import { Avatar } from '@church/ui/atoms/Avatar'
import { Icon } from '@church/ui/atoms/Icon'
import type { IconName } from '@church/ui/atoms/Icon'
import { tv } from '@church/ui/lib/tailwind-variants'
import { MenuDropdown } from '@church/ui/molecules/MenuDropdown'
import type { MenuItemProps } from '@church/ui/molecules/MenuDropdown'
import type { NavUser } from '../SideMenu.types'

const profile = tv({
  slots: {
    root: [
      'flex w-full items-center gap-3 rounded-full px-2.5 py-2 text-start',
      'text-primary transition-colors hover:bg-hover'
    ],
    text: 'flex min-w-0 flex-1 flex-col',
    name: 'text-size-50 truncate font-medium text-primary',
    role: 'text-size-25 truncate font-medium text-secondary',
    icon: 'shrink-0 text-secondary'
  },
  variants: {
    collapsed: {
      true: { root: 'justify-center p-1' },
      auto: {
        root: [
          'justify-center p-1',
          'desktop-up:justify-start desktop-up:px-2.5 desktop-up:py-2'
        ],
        text: 'hidden desktop-up:flex',
        icon: 'hidden desktop-up:block'
      }
    }
  }
})

type MenuTriggerAttributes = Pick<
  ComponentProps<'button'>,
  'aria-controls' | 'aria-expanded' | 'aria-haspopup' | 'onClick'
>

export type ProfileButtonProps = MenuTriggerAttributes & {
  user: NavUser
  collapsed?: boolean | 'auto'
  /** invariant: with items, the button opens them in a menu above it; the
   * profile sits at the bottom of the screen. */
  menuItems?: MenuItemProps[]
  /** why: Figma draws `unfold_more` in the SideMenu, `expand_more` in the MenuDrawer. */
  icon?: IconName
}

export const ProfileButton = ({
  collapsed = false,
  icon = 'unfold_more',
  menuItems = [],
  user,
  ...trigger
}: ProfileButtonProps) => {
  const slots = profile({ collapsed })
  const collapsedLabel = user.role ? `${user.name}, ${user.role}` : user.name

  const button = (
    <button
      {...trigger}
      aria-label={collapsed === false ? undefined : collapsedLabel}
      className={slots.root()}
      type="button"
    >
      <Avatar alt={user.name} decorative size="small" src={user.src ?? ''} />
      {collapsed !== true && (
        <>
          <span className={slots.text()}>
            <span className={slots.name()}>{user.name}</span>
            {user.role && <span className={slots.role()}>{user.role}</span>}
          </span>
          <Icon className={slots.icon()} name={icon} size="large" />
        </>
      )}
    </button>
  )

  if (menuItems.length === 0) return button

  return (
    <MenuDropdown
      items={menuItems}
      label="Menu do perfil"
      side="top"
      trigger={button}
    />
  )
}
