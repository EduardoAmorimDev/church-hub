// invariant: the panel enters from its own side and leaves the same way
// (Figma Navigation, Drawer motion); styles.spec.ts resolves them in CSS.
export const MENU_DRAWER_MOTION = {
  right: {
    enter: 'motion-safe:animate-drawer-in',
    exit: 'animate-drawer-out'
  },
  left: {
    enter: 'motion-safe:animate-drawer-in-left',
    exit: 'animate-drawer-out-left'
  }
} as const

// invariant: Figma Motion "Saída · 200 ms" (`motion/duration/base`).
export const MENU_DRAWER_EXIT_MS = 200
