// invariant: `motion-safe:` only, so under `prefers-reduced-motion: reduce`
// the skeleton stays still. Literal so Tailwind sees it; every skeleton of
// the base (List, fields, ListItem, StatCard) shares this pulse.
export const SKELETON_PULSE = 'motion-safe:animate-skeleton-pulse'
