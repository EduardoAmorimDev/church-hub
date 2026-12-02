import { IconName } from '@church/ui/atoms/Icon'

// hazard: react-toastify loads its CSS after Tailwind, so each override
// carries `!`.
// why: Figma `mol_core_toast` (47:343) is one opaque surface box for every
// status, with the node's `elevation/low/bottom` shadow (`-24`).
export const TOAST_BOX_CLASSES = [
  'mb-0! min-h-0! w-68! rounded-10! p-3! font-sans!',
  'border! border-default! bg-surface! text-primary!',
  'shadow-elevation-low-bottom-24!'
].join(' ')

export type ToastVariant = 'error' | 'info' | 'success' | 'warning'

// invariant: outlined 20px glyph before the title; `info` draws none
// (Decided: Toast `info`).
export const TOAST_ICON: Record<
  ToastVariant,
  { name: IconName; className: string } | undefined
> = {
  success: { name: 'check_circle', className: 'text-positive' },
  warning: { name: 'warning_amber', className: 'text-yellow-33' },
  error: { name: 'report', className: 'text-danger' },
  info: undefined
}

// invariant: Figma "Some em 5 s; com ação, 8 s."
export const TOAST_AUTO_CLOSE = { plain: 5000, withAction: 8000 } as const

// why: Figma lists "Empilhar mais de 2 toasts" as a Don't; the rest queue.
export const TOAST_LIMIT = 2
