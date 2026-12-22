// invariant: Figma #72 Page breakpoints: Mobile < 768 (`panel`), Tablet from
// 768, Desktop from 1024; `@church/ui` mirrors them as `--breakpoint-*` in rem.
export const breakpoint = {
  panel: 768,
  desktop: 1024
} as const
