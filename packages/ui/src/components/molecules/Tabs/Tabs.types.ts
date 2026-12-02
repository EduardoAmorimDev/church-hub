type TabBase = {
  label: string
  /** invariant: above 0 a `CountBadge` follows the label; 0 shows nothing. */
  count?: number
  disabled?: boolean
}

// why: navigation between URLs keeps links with `aria-current` (Decided:
// Tabs nos dois modos), so the backoffice still routes between pages.
export type TabItem = TabBase & {
  href: string
  /** invariant: the tab of the page being shown; gets `aria-current="page"`. */
  current?: boolean
}

// invariant: a same-page tab drives the panel whose id is `panelId`
// (`aria-controls`), WAI-ARIA tablist.
export type PanelTabItem = TabBase & {
  value: string
  panelId: string
}

type TabsBase = {
  /** invariant: names the `<nav>` or the `tablist`. */
  label: string
  className?: string
}

export type LinkTabsProps = TabsBase & {
  items: ReadonlyArray<TabItem>
  value?: never
  onChange?: never
}

export type PanelTabsProps = TabsBase & {
  items: ReadonlyArray<PanelTabItem>
  value: string
  onChange: (value: string) => void
}

export type TabsProps = LinkTabsProps | PanelTabsProps
