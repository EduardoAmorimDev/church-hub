import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Badge } from '../Badge'
import { TimelineItem } from './TimelineItem'
import * as stories from './TimelineItem.stories'
import { Timeline } from '@church/ui/molecules/Timeline'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the real DOM semantics, not computed styles.
const nodeOf = (container: HTMLElement) =>
  container.querySelector('[data-node]')
const railOf = (container: HTMLElement, side: 'before' | 'after') =>
  container.querySelector(`[data-rail="${side}"]`)

describe('TimelineItem', () => {
  it('M185 resolves from @church/ui/atoms/TimelineItem', async () => {
    const exported: Record<string, unknown> =
      await import('@church/ui/atoms/TimelineItem')

    expect(exported.TimelineItem).toBe(TimelineItem)
  })

  it('M144 a 16px rail indent, a 12px-padded content area and the f2/p2 text', () => {
    const { container } = render(
      <TimelineItem
        badge={<Badge>Novo</Badge>}
        detail="Detalhe de exemplo"
        meta="há 2 dias"
        title="Evento de exemplo"
      />
    )
    const root = container.firstElementChild
    const title = screen.getByText('Evento de exemplo')
    const content = title.closest('.p-3')

    expect(root).toHaveClass('pl-4')
    expect(root?.firstElementChild).toHaveClass('w-3')
    expect(content).toHaveClass('gap-4', 'rounded-xl', 'min-h-11')
    expect(title).toHaveClass('text-size-75', 'font-medium', 'text-primary')
    expect(title.parentElement).toHaveClass('gap-2')
    expect(title.parentElement).toContainElement(screen.getByText('Novo'))
    expect(title.parentElement?.parentElement).toHaveClass('flex-col', 'gap-1')
    expect(screen.getByText('Detalhe de exemplo')).toHaveClass(
      'text-size-50',
      'font-normal',
      'text-secondary'
    )
    expect(screen.getByText('há 2 dias')).toHaveClass(
      'text-size-50',
      'text-secondary'
    )
    expect(content?.lastElementChild).toHaveTextContent('há 2 dias')
  })

  it('M145 the 2px border-strong rail runs through a 12px node, filled positive when current', () => {
    const { container, rerender } = render(<TimelineItem title="Item" />)

    expect(railOf(container, 'before')).toHaveClass(
      'border-l-2',
      'border-strong'
    )
    expect(railOf(container, 'after')).toHaveClass(
      'border-l-2',
      'border-strong'
    )
    expect(nodeOf(container)).toHaveClass(
      'size-3',
      'rounded-full',
      'bg-surface',
      'border-2',
      'border-strong'
    )
    expect(nodeOf(container)).not.toHaveClass('bg-positive-solid')

    rerender(<TimelineItem current title="Item" />)

    expect(nodeOf(container)).toHaveClass('bg-positive-solid')
    expect(nodeOf(container)).not.toHaveClass('border-2')
  })

  it('M146 a link or button item gains bg-hover and a 2px focus-ring outline', async () => {
    const onClick = jest.fn()
    const { rerender } = render(
      <TimelineItem href="#evento" title="Item com link" />
    )
    const link = screen.getByRole('link', { name: /Item com link/ })

    expect(link).toHaveAttribute('href', '#evento')
    expect(link).toHaveClass(
      'hover:bg-hover',
      'focus-visible:outline-2',
      'focus-visible:outline-focus-ring'
    )

    rerender(<TimelineItem onClick={onClick} title="Item com ação" />)
    const button = screen.getByRole('button', { name: /Item com ação/ })
    await userEvent.tab()

    expect(button).toHaveFocus()
    expect(button).toHaveClass('hover:bg-hover')
    await userEvent.keyboard('{Enter}')
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('M147 loading swaps the text for 124x24, 47x24, 121x10 and 64x10 blocks; rail and node stay', () => {
    const { container } = render(
      <TimelineItem
        badge={<Badge>Novo</Badge>}
        detail="Detalhe"
        loading
        meta="Meta"
        title="Item"
      />
    )
    const blocks = Array.from(container.querySelectorAll('.bg-hover'))

    expect(screen.queryByText('Item')).toBeNull()
    expect(screen.queryByText('Novo')).toBeNull()
    expect(blocks).toHaveLength(4)
    expect(blocks[0]).toHaveClass('w-31', 'h-6')
    expect(blocks[1]).toHaveClass('w-11.75', 'h-6')
    expect(blocks[2]).toHaveClass('w-30.25', 'h-2.5')
    expect(blocks[3]).toHaveClass('w-16', 'h-2.5')
    blocks.forEach(block =>
      expect(block).toHaveClass(
        'rounded-lg',
        'motion-safe:animate-skeleton-pulse'
      )
    )
    expect(container.firstElementChild).toHaveAttribute('aria-busy', 'true')
    expect(railOf(container, 'before')).toBeInTheDocument()
    expect(nodeOf(container)).toBeInTheDocument()
  })

  it('M205 without href or onClick the item is not focusable and has no hover', async () => {
    render(<TimelineItem title="Item estático" />)
    const title = screen.getByText('Item estático')
    const content = title.closest('.p-3')

    await userEvent.tab()

    expect(document.body).toHaveFocus()
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.queryByRole('link')).toBeNull()
    expect(content).not.toHaveClass('hover:bg-hover')
  })
})

describe('TimelineItem stories', () => {
  it('M186 stories per state, linked to 14254-205', () => {
    expect(stories.default.parameters.design.url).toContain('node-id=14254-205')
    expect(stories.default.title).toBe('atoms/TimelineItem')
    expect(Object.keys(stories)).toEqual(
      expect.arrayContaining([
        'Default',
        'Current',
        'WithBadge',
        'AsLink',
        'Skeleton'
      ])
    )
  })
})

describe('TimelineItem (figma re-audit)', () => {
  it('R010 a 12px rail centres the 2px line at x=5; an 18px line puts the 12px node at y=18; the rest of the rail fills below', () => {
    const { container } = render(<TimelineItem current title="Item" />)
    const root = container.firstElementChild
    const rail = root?.firstElementChild
    const before = railOf(container, 'before')
    const after = railOf(container, 'after')

    expect(root).toHaveClass('relative', 'pl-4')
    expect(rail).toHaveClass(
      'absolute',
      'inset-y-0',
      'left-0',
      'w-3',
      'flex-col',
      'items-center'
    )
    expect(rail).not.toHaveClass('w-4')
    expect(Array.from(rail?.children ?? [])).toEqual([
      before,
      nodeOf(container),
      after
    ])
    expect(before).toHaveClass('w-0', 'border-l-2', 'h-4.5', 'flex-none')
    expect(before).not.toHaveClass('flex-1')
    expect(nodeOf(container)).toHaveClass('size-3', 'shrink-0')
    expect(after).toHaveClass('w-0', 'border-l-2', 'flex-1')
    expect(after).not.toHaveClass('h-4.5')
    expect(screen.getByText('Item').closest('.p-3')).not.toBeNull()
  })

  it('R010 in a Timeline the rail runs between items; the first has no line before, the last none after', () => {
    const { container } = render(
      <Timeline
        items={[
          { id: 'a', title: 'Primeiro' },
          { id: 'b', title: 'Segundo' },
          { id: 'c', title: 'Terceiro' }
        ]}
      />
    )
    const before = container.querySelectorAll('[data-rail="before"]')
    const after = container.querySelectorAll('[data-rail="after"]')

    expect(before[0]).toHaveClass('invisible')
    expect(before[1]).not.toHaveClass('invisible')
    expect(before[2]).not.toHaveClass('invisible')
    expect(after[0]).not.toHaveClass('invisible')
    expect(after[1]).not.toHaveClass('invisible')
    expect(after[2]).toHaveClass('invisible')
    after.forEach(line => expect(line).toHaveClass('flex-1'))
  })
})
