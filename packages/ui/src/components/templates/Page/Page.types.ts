import type { ReactNode } from 'react'
import type { SideMenuProps } from '@church/ui/organisms/SideMenu'

export type PageProps = {
  /** invariant: without it the page has no SideMenu. */
  nav?: SideMenuProps
  /** invariant: rendered first inside `<main>`, before the children. */
  header?: ReactNode
  children?: ReactNode
  // invariant: with `nav`, below 768px the SideMenu gives way to a top bar and
  // the MenuDrawer, 768-1023 shows the rail (CSS only); `false` keeps the
  // SideMenu everywhere.
  responsive?: boolean
  /** invariant: "Pular para o conteúdo" by default. */
  skipLinkLabel?: string
}
