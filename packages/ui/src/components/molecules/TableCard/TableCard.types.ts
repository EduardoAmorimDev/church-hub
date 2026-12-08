import type { AvatarProps } from '@church/ui/atoms/Avatar'
import type { BadgeProps } from '@church/ui/atoms/Badge'
import type { KeyValueProps } from '@church/ui/molecules/KeyValue'
import type { MenuItemProps } from '@church/ui/molecules/MenuDropdown'

export type TableCardAction = { label: string; onClick: () => void }

export type TableCardProps = {
  title: string
  subtitle?: string
  avatar?: AvatarProps
  badge?: BadgeProps
  /** invariant: Figma allows 3 pairs; extra pairs are not drawn. */
  pairs?: KeyValueProps[]
  action?: TableCardAction
  menuItems?: MenuItemProps[]
  menuLabel?: string
  onClick?: () => void
  /** invariant: selection mode wins over `onClick` and hides the kebab. */
  selectable?: boolean
  selected?: boolean
  onSelectedChange?: (selected: boolean) => void
  loading?: boolean
}
