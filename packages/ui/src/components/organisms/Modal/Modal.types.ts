import { ReactNode } from 'react'
import type {
  DialogAction,
  DialogPrimaryAction
} from '@church/ui/organisms/Dialog'

export type ModalSize = 'medium' | 'large' | 'xLarge' | 'fullScreen'

export type ModalPrimaryAction = DialogPrimaryAction & {
  /** why: Figma draws the confirmations of the Painel settings in accent. */
  color?: 'neutral' | 'accent'
}

export type ModalProps = {
  open: boolean
  /** invariant: Esc, Fechar and a scrim click only ask; the consumer closes. */
  onClose?: () => void
  title: ReactNode
  /** invariant: becomes the panel's `aria-describedby`. */
  description?: ReactNode
  /** why: Figma ⬚ Tabs takes only `mol_core_tabs`, at most one row. */
  tabs?: ReactNode
  children?: ReactNode
  size?: ModalSize
  dividers?: boolean
  primaryAction?: ModalPrimaryAction
  secondaryAction?: DialogAction
  tertiaryAction?: DialogAction
  /** why: replaces the built footer; mark the safe button `data-autofocus`. */
  footer?: ReactNode
  closeLabel?: string
  className?: string
}
