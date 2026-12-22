'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { Typography } from '@church/ui/atoms/Typography'
import { tv } from '@church/ui/lib/tailwind-variants'
import { arrangeCards, type HomeCard } from '~/lib/homeGrid'
import type { TaskCardSize } from '../TaskCard'

export type GridCard = HomeCard & { render: (size: TaskCardSize) => ReactNode }

export type TaskGridProps = {
  cards: GridCard[]
  /** invariant: the hero only when group 1 is empty ("Tudo em dia", criterion 22). */
  allClear: ReactNode
}

/** invariant: the `--default-transition-duration` (motion.duration.base). */
export const EXIT_MS = 200

// why: Figma "Comece por aqui": hero full width, support in 2 columns 16
// apart, an odd last one across both; below 768 a single column.
// invariant: no `items-*` here, so cells keep `stretch` and a row's cards
// share its height (task criterion 11).
const grid = tv({
  slots: {
    root: 'grid grid-cols-1 gap-layout-gap-small tablet-up:grid-cols-2',
    cell: 'flex flex-col transition-opacity motion-reduce:transition-none',
    // why: `col-span-2` on a 1-column grid would add an implicit column.
    wide: 'col-span-2 mobile-only:col-span-1',
    more: 'm-0 text-secondary'
  },
  variants: {
    exiting: { true: { cell: 'opacity-0' }, false: {} }
  }
})

function prefersReducedMotion(): boolean {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export function TaskGrid({ allClear, cards }: TaskGridProps) {
  const [shown, setShown] = useState(cards)
  const [exiting, setExiting] = useState<GridCard[]>([])

  // why: a card that leaves stays mounted, faded, for one transition
  // (Landing: fade without an animation library).
  if (shown !== cards) {
    const gone = shown.filter(old => !cards.some(card => card.id === old.id))
    setShown(cards)
    if (gone.length > 0 && !prefersReducedMotion())
      setExiting(current => [...current, ...gone])
  }

  useEffect(() => {
    if (exiting.length === 0) return
    const timer = setTimeout(() => setExiting([]), EXIT_MS)
    return () => clearTimeout(timer)
  }, [exiting])

  const exitingIds = new Set(exiting.map(card => card.id))
  const { hero, support, hiddenTasks } = arrangeCards([
    ...cards,
    ...exiting.filter(card => !cards.some(kept => kept.id === card.id))
  ])
  const slots = grid()
  const cell = (card: GridCard, wide: boolean, size: TaskCardSize) => (
    <div
      className={slots.cell({
        className: wide ? slots.wide() : undefined,
        exiting: exitingIds.has(card.id)
      })}
      data-card={card.id}
      key={card.id}
    >
      {card.render(size)}
    </div>
  )
  const lastIsAlone = support.length % 2 === 1

  return (
    <div className={slots.root()}>
      {'render' in hero ? (
        cell(hero, true, 'hero')
      ) : (
        <div
          className={slots.cell({ className: slots.wide() })}
          data-card={hero.id}
        >
          {allClear}
        </div>
      )}
      {support.map((card, index) =>
        cell(card, lastIsAlone && index === support.length - 1, 'support')
      )}
      {hiddenTasks > 0 && (
        <Typography
          className={slots.more({ className: slots.wide() })}
          variant="p2"
        >
          {`Mais ${hiddenTasks} ${hiddenTasks === 1 ? 'tarefa' : 'tarefas'}`}
        </Typography>
      )}
    </div>
  )
}
