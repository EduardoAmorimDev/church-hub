import fs from 'node:fs'
import path from 'node:path'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Timeline, TimelineEntry } from './Timeline'
import * as stories from './Timeline.stories'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the real DOM semantics, not computed styles.
const entries = (count: number): TimelineEntry[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `e${index + 1}`,
    title: `Evento ${index + 1}`
  }))

describe('Timeline', () => {
  it('M185 resolves from @church/ui/molecules/Timeline', async () => {
    const exported: Record<string, unknown> =
      await import('@church/ui/molecules/Timeline')

    expect(exported.Timeline).toBe(Timeline)
  })

  it('M148 items stack with no gap; the first has no rail above, the last none below', () => {
    render(<Timeline items={entries(3)} />)
    const list = screen.getByRole('list')
    const items = within(list).getAllByRole('listitem')
    const rail = (index: number, side: string) =>
      items[index]?.querySelector(`[data-rail="${side}"]`)

    expect(list).toHaveClass('flex-col')
    expect(list).not.toHaveClass('gap-2')
    expect(rail(0, 'before')).toHaveClass('invisible')
    expect(rail(0, 'after')).not.toHaveClass('invisible')
    expect(rail(1, 'before')).not.toHaveClass('invisible')
    expect(rail(2, 'after')).toHaveClass('invisible')
  })

  it('M149 above 5 items it shows 5 and "Ver todos (total)", indented 16px and 4px below', async () => {
    const onShowAll = jest.fn()
    render(<Timeline items={entries(7)} onShowAll={onShowAll} />)
    const button = screen.getByRole('button', { name: 'Ver todos (7)' })

    expect(screen.getAllByRole('listitem')).toHaveLength(5)
    expect(
      screen.getAllByRole('listitem')[4]?.querySelector('[data-rail="after"]')
    ).toHaveClass('invisible')
    expect(button).toHaveClass('ml-4', 'mt-1', 'h-10', 'bg-transparent')
    expect(button).toHaveClass('text-action')
    await userEvent.click(button)
    expect(onShowAll).toHaveBeenCalledTimes(1)
  })

  it('M149 with 5 items or fewer there is no "Ver todos" button', () => {
    render(<Timeline items={entries(5)} />)

    expect(screen.getAllByRole('listitem')).toHaveLength(5)
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('M150 the timeline is an ordered list with one li per item', () => {
    render(<Timeline items={entries(3)} />)
    const list = screen.getByRole('list')

    expect(list.tagName).toBe('OL')
    expect(within(list).getAllByRole('listitem')).toHaveLength(3)
    within(list)
      .getAllByRole('listitem')
      .forEach(item => expect(item.tagName).toBe('LI'))
  })

  it('M190 items keep the order received, without sorting', () => {
    const items = [
      { id: 'b', title: 'Segundo' },
      { id: 'c', title: 'Terceiro' },
      { id: 'a', title: 'Primeiro' }
    ]
    render(<Timeline items={items} />)

    expect(
      screen.getAllByRole('listitem').map(item => item.textContent)
    ).toEqual(['Segundo', 'Terceiro', 'Primeiro'])
  })
})

describe('Timeline stories', () => {
  const source = fs.readFileSync(
    path.join(__dirname, 'Timeline.stories.tsx'),
    'utf8'
  )

  it('M186 stories for up to 5, more than 5, current and skeleton, linked to 14254-205', () => {
    expect(stories.default.parameters.design.url).toContain('node-id=14254-205')
    expect(stories.default.title).toBe('molecules/Timeline')
    expect(Object.keys(stories)).toEqual(
      expect.arrayContaining([
        'Default',
        'WithCurrent',
        'FiveItems',
        'MoreThanFive',
        'Skeleton'
      ])
    )
  })

  it('M187 the stories carry no document, e-mail or phone', () => {
    expect(source.match(/\d{3}\.\d{3}\.\d{3}-\d{2}/g) ?? []).toEqual([])
    expect(source.match(/[\w.]+@[\w.]+\.\w+/g) ?? []).toEqual([])
  })
})
