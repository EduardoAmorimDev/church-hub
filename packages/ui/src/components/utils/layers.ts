// invariant: Figma "Motion and layers" (`z/*` of @church/tokens `layer`);
// literal classes so Tailwind's scanner sees them. Menus and popovers float
// at 52, above the drawer and the dialog they may open from.
export const LAYER = {
  drawer: 'z-41',
  dialog: 'z-50',
  floating: 'z-52',
  sheet: 'z-55',
  toast: 'z-60'
} as const

export type Layer = keyof typeof LAYER
