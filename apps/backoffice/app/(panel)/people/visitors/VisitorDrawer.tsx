'use client'

import { Drawer } from '@church/ui/organisms/Drawer'

export type VisitorDrawerMode = 'view' | 'edit'

type Props = {
  /** invariant: the `detail` of the URL; `null` keeps the drawer closed. */
  visitorId: string | null
  mode: VisitorDrawerMode
  onClose: () => void
}

const TITLE: Record<VisitorDrawerMode, string> = {
  view: 'Detalhes do visitante',
  edit: 'Editar visitante'
}

// hazard: a shell for the list's row actions (criteria 13 and 14); the
// detail, its navigation and the edit form arrive with criteria 19–28, 46–51.
export function VisitorDrawer({ visitorId, mode, onClose }: Props) {
  return (
    <Drawer onClose={onClose} open={visitorId !== null} title={TITLE[mode]} />
  )
}
