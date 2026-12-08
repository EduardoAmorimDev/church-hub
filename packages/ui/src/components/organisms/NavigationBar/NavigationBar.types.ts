import type { IconName } from '@church/ui/atoms/Icon'

export type NavigationBarItem = {
  label: string
  iconName: IconName
  /** invariant: with `href` the item is a link; else a button. */
  href?: string
  onClick?: () => void
  selected?: boolean
}

// invariant: Figma "De 3 a 5 destinos": fewer or more fail to type-check.
export type NavigationBarItems = [
  NavigationBarItem,
  NavigationBarItem,
  NavigationBarItem,
  NavigationBarItem?,
  NavigationBarItem?
]

export type NavigationBarProps = {
  items: NavigationBarItems
  /** why: `env` reserves the device inset; `mock` draws the home indicator. */
  safeArea?: 'env' | 'mock' | 'none'
  'aria-label'?: string
  className?: string
}
