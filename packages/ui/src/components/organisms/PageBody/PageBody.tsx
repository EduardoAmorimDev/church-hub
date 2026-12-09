'use client'

import { tv } from '@church/ui/lib/tailwind-variants'
import { StatCardAutoSizeContext } from '@church/ui/molecules/StatCard'
import { PageBodyProps, PageGridProps } from './PageBody.types'

// invariant: Figma `_org_painel_page_body` (13630:21130): no padding of its
// own (the Page's `<main>` pads it); stat cards in a 2x2 grid on Mobile and
// one row of equal columns from Tablet; sections stretch to the page end.
const pageBody = tv({
  slots: {
    root: 'flex flex-1 flex-col gap-layout-gap-large',
    stats: [
      'grid grid-cols-2 gap-3',
      'tablet-up:grid-flow-col tablet-up:auto-cols-fr tablet-up:grid-cols-none tablet-up:gap-4'
    ],
    sections: 'flex flex-1 flex-col gap-layout-gap-default'
  }
})

// invariant: Figma `Row` (13631:4380, 14444:10913): two equal sections side
// by side from 1024, stacked below, 16 apart.
const pageGrid = tv({
  base: 'flex flex-col gap-4 desktop-up:grid desktop-up:grid-cols-2'
})

export const PageBody = ({ children, stats }: PageBodyProps) => {
  const slots = pageBody()

  return (
    <div className={slots.root()}>
      {stats && (
        <StatCardAutoSizeContext.Provider value>
          <div className={slots.stats()}>{stats}</div>
        </StatCardAutoSizeContext.Provider>
      )}
      <div className={slots.sections()}>{children}</div>
    </div>
  )
}

export const PageGrid = ({ children, className }: PageGridProps) => (
  <div className={pageGrid({ className })}>{children}</div>
)
