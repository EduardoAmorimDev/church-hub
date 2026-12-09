import { render, screen, within } from '@testing-library/react'
import { StatCard } from '@church/ui/molecules/StatCard'
import { PageBody, PageGrid } from '.'

// invariant: synthetic data only (constitution, Principle V).
const BODY = <p>Conteúdo da página</p>
const STATS = (
  <>
    <StatCard label="Total de exemplo" value={128} />
    <StatCard label="Ativos de exemplo" value={96} />
    <StatCard label="Inativos de exemplo" value={32} size="medium" />
  </>
)

const rootOf = (container: HTMLElement) => {
  const root = container.firstElementChild
  if (!(root instanceof HTMLElement)) throw new Error('no body root')
  return root
}
const sectionsOf = () => {
  const sections = screen.getByText('Conteúdo da página').parentElement
  if (!sections) throw new Error('no sections container')
  return sections
}
const statsOf = (container: HTMLElement) => {
  const stats = rootOf(container).firstElementChild
  if (!(stats instanceof HTMLElement)) throw new Error('no stats grid')
  return stats
}

describe('PageBody', () => {
  it('T026 organisms/PageBody exports PageBody and PageGrid, templates/Page does not', async () => {
    const organism: Record<string, unknown> =
      await import('@church/ui/organisms/PageBody')
    const template: Record<string, unknown> =
      await import('@church/ui/templates/Page')

    expect(typeof organism.PageBody).toBe('function')
    expect(typeof organism.PageGrid).toBe('function')
    expect(typeof template.Page).toBe('function')
    expect(template.PageBody).toBeUndefined()
    expect(Object.keys(template)).toEqual(['Page'])
  })

  it('T008 has no padding of its own and stacks with gap-layout-gap-large', () => {
    const { container } = render(<PageBody stats={STATS}>{BODY}</PageBody>)
    const root = rootOf(container)

    expect(root.tagName).toBe('DIV')
    expect(root).toHaveClass('flex', 'flex-col', 'gap-layout-gap-large')
    for (const legacy of ['px-5', 'pt-4', 'pb-8', 'px-8', 'gap-4'])
      expect(root).not.toHaveClass(legacy)
    expect(root.className).not.toMatch(/(^|\s)\S*:px-8(\s|$)/)
  })

  it('T009 wraps the children in a flex column with gap-layout-gap-default', () => {
    const { container } = render(<PageBody stats={STATS}>{BODY}</PageBody>)
    const sections = sectionsOf()

    expect(sections.parentElement).toBe(rootOf(container))
    expect(sections).toHaveClass('flex', 'flex-col', 'gap-layout-gap-default')
    expect(statsOf(container).nextElementSibling).toBe(sections)
  })

  it('T009 without stats the children container is the only child', () => {
    const { container } = render(<PageBody>{BODY}</PageBody>)

    expect(rootOf(container).children).toHaveLength(1)
    expect(rootOf(container).firstElementChild).toBe(sectionsOf())
    expect(container.querySelector('.grid')).toBeNull()
  })

  it('T010 stats: 2x2 with gap 12 on Mobile, one row of equal columns with gap 16 from Tablet', () => {
    const { container } = render(<PageBody stats={STATS}>{BODY}</PageBody>)
    const stats = statsOf(container)

    expect(stats).toHaveClass(
      'grid',
      'grid-cols-2',
      'gap-3',
      'tablet-up:grid-flow-col',
      'tablet-up:auto-cols-fr',
      'tablet-up:grid-cols-none',
      'tablet-up:gap-4'
    )
    expect(stats).not.toHaveClass('grid-cols-fill-55')
    expect(stats).not.toHaveClass('gap-4')
    expect(within(stats).getAllByRole('article')).toHaveLength(3)
  })

  it('T011 a stat card without size follows the breakpoint; an explicit size wins', () => {
    render(<PageBody stats={STATS}>{BODY}</PageBody>)
    const [auto, , fixed] = screen.getAllByRole('article')

    expect(auto).toHaveClass('p-4', 'tablet-up:p-6')
    expect(auto).not.toHaveClass('p-6')
    expect(within(auto ?? document.body).getByText('128')).toHaveClass(
      'text-number-medium',
      'tablet-up:text-number-large'
    )
    expect(fixed).toHaveClass('p-6')
    expect(fixed).not.toHaveClass('tablet-up:p-6')
    expect(within(fixed ?? document.body).getByText('32')).toHaveClass(
      'text-number-large'
    )
  })

  it('T011 a stat card in the children is not in the stats grid and stays medium', () => {
    render(
      <PageBody>
        <StatCard label="Fora da grade" value={7} />
      </PageBody>
    )

    expect(screen.getByRole('article')).toHaveClass('p-6')
    expect(screen.getByRole('article')).not.toHaveClass('p-4')
  })

  it('T012 the body and its sections container stretch (flex-1)', () => {
    const { container } = render(<PageBody stats={STATS}>{BODY}</PageBody>)

    expect(rootOf(container)).toHaveClass('flex-1')
    expect(sectionsOf()).toHaveClass('flex-1')
  })

  it('T013 PageGrid stacks below 1024 and splits in two equal columns from 1024', () => {
    const { container } = render(
      <PageGrid className="mt-2">
        <p>Seção A</p>
        <p>Seção B</p>
      </PageGrid>
    )
    const grid = rootOf(container)

    expect(grid).toHaveClass(
      'flex',
      'flex-col',
      'gap-4',
      'desktop-up:grid',
      'desktop-up:grid-cols-2',
      'mt-2'
    )
    expect(grid).not.toHaveClass('grid')
    expect(grid.children).toHaveLength(2)
  })
})
