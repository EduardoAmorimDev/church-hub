import { ReactNode } from 'react'
import type { EmptyStateProps } from '@church/ui/molecules/EmptyState'

export type SectionState = 'default' | 'empty' | 'loading' | 'error'

export type SectionProps = {
  /** invariant: names the `<section>`. */
  title: ReactNode
  /** invariant: the title still names the `<section>` but is visually
   * hidden; with no `description` or `actions` the top row is dropped. */
  titleHidden?: boolean
  description?: ReactNode
  /** why: small Buttons; secondary ones `ghost` neutral, one `filled` neutral. */
  actions?: ReactNode
  /** why: usually a `SearchField size="small"`. */
  search?: ReactNode
  filters?: ReactNode
  chips?: ReactNode
  footer?: ReactNode
  /** invariant: marks the footer (`data-type`); neither type adds padding. */
  footerType?: 'paginator' | 'button'
  children?: ReactNode
  headingLevel?: 2 | 3
  /** invariant: outside `default`, body and footer give way to the state. */
  state?: SectionState
  /** invariant: names the `loading` Spinner's status; defaults to
   * "Carregando". */
  loadingLabel?: string
  /** invariant: shown as the page EmptyState, medium and neutral. */
  empty?: EmptyStateProps
  /** invariant: shown as the page EmptyState, medium, in the error status. */
  error?: EmptyStateProps
  /** invariant: drops the search/filters row (Figma Type=Simple). */
  simple?: boolean
  id?: string
  className?: string
}
