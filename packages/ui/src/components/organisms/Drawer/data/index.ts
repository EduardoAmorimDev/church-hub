// invariant: the modal panel's entrance and exit; styles.spec.ts resolves
// them in CSS. The exit runs only while `useExitPresence` reports `closing`.
export const DRAWER_SLIDE = 'motion-safe:animate-drawer-in'
export const DRAWER_EXIT = 'animate-drawer-out'

// invariant: Figma Drawer "o scrim escurece ao mesmo tempo": the scrim fades
// with the panel's entrance and exit; the exit runs only while `closing`.
export const SCRIM_FADE_IN = 'motion-safe:animate-scrim-in'
export const SCRIM_FADE_OUT = 'animate-scrim-out'

// invariant: Figma Motion "Saída · 200 ms" (`motion/duration/base`).
export const DRAWER_EXIT_MS = 200

// invariant: Figma Drawer record switch, "crossfade do conteúdo".
export const CONTENT_FADE = 'motion-safe:animate-content-fade'

// why: in a text field the arrows move the caret, not the record (Figma
// "desligado em campo de texto").
export const TEXT_ENTRY =
  'input, textarea, select, [contenteditable]:not([contenteditable="false"])'
