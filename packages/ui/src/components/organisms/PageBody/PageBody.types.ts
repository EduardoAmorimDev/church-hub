import type { ReactNode } from 'react'

export type PageBodyProps = {
  /** invariant: the stat cards, laid out before the children. */
  stats?: ReactNode
  children?: ReactNode
}

export type PageGridProps = {
  children: ReactNode
  className?: string
}
