import { act, render, screen } from '@testing-library/react'
import { Panorama } from '../Panorama'
import { TaskCard } from '../TaskCard'
import { TaskGrid, type GridCard } from './TaskGrid'
import type { HomeCardKind } from '~/lib/homeGrid'

function card(kind: HomeCardKind, id: string = kind): GridCard {
  return {
    id,
    kind,
    render: size => (
      <TaskCard count={1} size={size} title={`Cartão ${id}`} tone="neutral" />
    )
  }
}

const PANORAMA: GridCard = {
  id: 'panorama',
  kind: 'panorama',
  render: () => (
    <Panorama
      indicators={[
        { id: 'a', label: 'Indicador fictício A', value: 1 },
        { id: 'b', label: 'Indicador fictício B', value: 2 },
        { id: 'c', label: 'Indicador fictício C', value: 3 },
        { id: 'd', label: 'Indicador fictício D', value: 4 }
      ]}
    />
  )
}

const ALL_CLEAR = <TaskCard size="hero" title="Tudo em dia" tone="positive" />

const cellOf = (text: string) => {
  const cell = screen.getByText(text).closest('[data-card]')
  if (!(cell instanceof HTMLElement)) throw new Error(`no cell for ${text}`)
  return cell
}

const gridOf = (container: HTMLElement) => {
  const grid = container.firstElementChild
  if (!(grid instanceof HTMLElement)) throw new Error('no grid')
  return grid
}

const cells = (container: HTMLElement) =>
  Array.from(gridOf(container).querySelectorAll(':scope > [data-card]'))

function setReducedMotion(reduce: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (query: string): MediaQueryList => ({
      matches: reduce && query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false
    })
  })
}

beforeEach(() => setReducedMotion(false))

describe('TaskGrid — C25: the hero', () => {
  it('C25 is the first card of group 1 in a full-width col-span-2 cell', () => {
    const { container } = render(
      <TaskGrid
        allClear={ALL_CLEAR}
        cards={[card('done'), card('requests'), card('late')]}
      />
    )

    const hero = cells(container)[0]
    expect(hero).toHaveTextContent('Cartão late')
    expect(hero).toHaveClass('col-span-2')
  })
})

describe('TaskGrid — C26: the support grid', () => {
  it('C26 sits on gap-layout-gap-small; an odd last support card spans 2', () => {
    const { container } = render(
      <TaskGrid
        allClear={ALL_CLEAR}
        cards={[
          card('late'),
          card('requests'),
          card('birthdays'),
          card('done')
        ]}
      />
    )

    expect(gridOf(container)).toHaveClass('gap-layout-gap-small')
    const support = cells(container).slice(1)
    expect(support).toHaveLength(3)
    expect(support[0]).not.toHaveClass('col-span-2')
    expect(support[1]).not.toHaveClass('col-span-2')
    expect(support[2]).toHaveClass('col-span-2')
  })

  it('C26 with an even number no support card spans 2', () => {
    const { container } = render(
      <TaskGrid
        allClear={ALL_CLEAR}
        cards={[card('late'), card('requests'), PANORAMA]}
      />
    )

    const support = cells(container).slice(1)
    expect(support).toHaveLength(2)
    for (const cell of support) expect(cell).not.toHaveClass('col-span-2')
  })
})

describe('TaskGrid — C27: cards of a row share its height', () => {
  it('C27 keeps the default align-items and the Panorama is h-full', () => {
    const { container } = render(
      <TaskGrid
        allClear={ALL_CLEAR}
        cards={[card('late'), card('requests'), PANORAMA]}
      />
    )

    const classes = Array.from(gridOf(container).classList)
    expect(classes.filter(name => /(^|:)items-/.test(name))).toEqual([])
    expect(screen.getByRole('region', { name: 'Panorama' })).toHaveClass(
      'h-full'
    )
  })
})

describe('TaskGrid — C28: at most 4 task cards', () => {
  it('C28 renders 4 of 6 task cards and a plain "Mais 2 tarefas"', () => {
    const { container } = render(
      <TaskGrid
        allClear={ALL_CLEAR}
        cards={[
          card('late'),
          card('requests'),
          card('birthdays'),
          card('done', 'done-1'),
          card('done', 'done-2'),
          card('resolved')
        ]}
      />
    )

    expect(cells(container)).toHaveLength(4)
    const more = screen.getByText('Mais 2 tarefas')
    expect(more.closest('a, button')).toBeNull()
    expect(screen.queryByRole('link')).toBeNull()
  })
})

describe('TaskGrid — C30: one column below 768', () => {
  it('C30 is grid-cols-1 and tablet-up:grid-cols-2, the hero first in the DOM', () => {
    const { container } = render(
      <TaskGrid allClear={ALL_CLEAR} cards={[card('requests'), card('late')]} />
    )

    expect(gridOf(container)).toHaveClass(
      'grid-cols-1',
      'tablet-up:grid-cols-2'
    )
    expect(gridOf(container).firstElementChild).toBe(cellOf('Cartão late'))
  })
})

describe('TaskGrid — C31/C32: a card leaving the grid', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())

  it('C31 fades for 200 ms with opacity-0 and transition-opacity, then goes', () => {
    const late = card('late')
    const done = card('done')
    const { rerender } = render(
      <TaskGrid allClear={ALL_CLEAR} cards={[late, card('requests'), done]} />
    )

    rerender(<TaskGrid allClear={ALL_CLEAR} cards={[late, done]} />)

    expect(cellOf('Cartão requests')).toHaveClass(
      'opacity-0',
      'transition-opacity'
    )
    act(() => jest.advanceTimersByTime(199))
    expect(screen.getByText('Cartão requests')).toBeInTheDocument()
    act(() => jest.advanceTimersByTime(1))
    expect(screen.queryByText('Cartão requests')).toBeNull()
  })

  it('C32 with prefers-reduced-motion it goes in the same render', () => {
    setReducedMotion(true)
    const cards = [card('late'), card('requests')]
    const { rerender } = render(<TaskGrid allClear={ALL_CLEAR} cards={cards} />)

    rerender(<TaskGrid allClear={ALL_CLEAR} cards={cards.slice(0, 1)} />)

    expect(screen.queryByText('Cartão requests')).toBeNull()
  })
})

describe('TaskGrid — the empty group 1', () => {
  it('puts the all-clear card in the hero cell', () => {
    const { container } = render(
      <TaskGrid allClear={ALL_CLEAR} cards={[PANORAMA]} />
    )

    expect(cells(container)[0]).toHaveTextContent('Tudo em dia')
    expect(cells(container)[0]).toHaveClass('col-span-2')
  })
})
