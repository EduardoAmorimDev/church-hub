export { SKELETON_PULSE } from '@church/ui/utils'

// why: the skeleton row keeps the ListItem's height for the List's density,
// so the list does not jump when the items arrive.
export const SKELETON_ROW_HEIGHT = {
  compact: 'min-h-12',
  default: 'min-h-16',
  comfortable: 'min-h-18'
} as const
