import { ReactNode } from 'react'

export type DrawerNavigation = {
  /** invariant: the record's place in its list, e.g. "3 de 120". */
  position: string
  /** invariant: a missing callback disables its arrow and its key. */
  onPrevious?: () => void
  onNext?: () => void
  previousLabel?: string
  nextLabel?: string
}

export type DrawerProps = {
  /** invariant: `false` unmounts after the 200ms modal exit. */
  open?: boolean
  /** invariant: Esc, Fechar and a scrim click only ask; the consumer
   * closes it. Without it there is no Fechar button. */
  onClose?: () => void
  /** why: a back step in multi-step flows; renders "Voltar" before the title. */
  onBack?: () => void
  title: ReactNode
  description?: ReactNode
  headerActions?: ReactNode
  /** why: ‹ › and ← → switch records without reopening (Figma Drawer). */
  navigation?: DrawerNavigation
  footer?: ReactNode
  children?: ReactNode
  divider?: boolean
  /** invariant: `modal` is a dialog with scrim, focus trap and Esc;
   * `inline` sits in the layout flow as a named region. */
  mode?: 'modal' | 'inline'
  closeLabel?: string
  className?: string
}
