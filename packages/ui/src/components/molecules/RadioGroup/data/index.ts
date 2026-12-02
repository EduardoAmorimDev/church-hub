// invariant: Figma `mol_core_radio_group` (14171:207) keeps default options
// 12px apart in the four modes (each App Radio row is already 44px); cards
// keep 8px. Literal classes so Tailwind sees them.
export const OPTIONS_GAP = {
  default: 'gap-y-3',
  card: 'gap-2'
} as const
