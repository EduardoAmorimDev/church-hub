import { render, screen, within } from '@testing-library/react'
import { Button } from '@church/ui/atoms/Button'
import { Chip } from '@church/ui/atoms/Chip'
import type { BreadcrumbItem } from '@church/ui/molecules/Breadcrumb'
import { PageHeader } from '.'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the real DOM semantics.
const PANEL = 'panel:not-in-data-[viewport=mobile]:'
const DESKTOP = 'in-data-[viewport=desktop]:'
const ACTIONS_HIDDEN_WITH_FAB = 'page-fab:hidden'

// invariant: synthetic data only (constitution, Principle V).
const TRAIL: BreadcrumbItem[] = [
  { label: 'Início', href: '/' },
  { label: 'Pessoas', href: '/pessoas' },
  { label: 'Membros' }
]
const ACTIONS = (
  <>
    <Button size="small">Adicionar</Button>
    <Button size="small" variant="ghost">
      Exportar
    </Button>
  </>
)
const CHIPS = (
  <>
    <Chip selected>Todos</Chip>
    <Chip>Ativos</Chip>
  </>
)

const headerOf = () => screen.getByRole('banner')
const headingOf = () => screen.getByRole('heading', { level: 1 })
const rowOf = () => {
  const row = headerOf().firstElementChild
  if (!(row instanceof HTMLElement)) throw new Error('no row')
  return row
}

describe('PageHeader', () => {
  it('header shell (C21)', () => {
    render(<PageHeader chips={CHIPS} title="Membros" />)
    const header = headerOf()

    expect(header.tagName).toBe('HEADER')
    expect(header).toHaveClass('flex', 'flex-col', 'gap-6')
    expect(header.innerHTML).not.toMatch(/(^|[\s"])lg:/)
    expect(Array.from(header.children)).toEqual([
      rowOf(),
      screen.getByRole('group', { name: 'Filtros rápidos' })
    ])
  })

  it('main row layout (C22)', () => {
    render(
      <PageHeader
        actions={ACTIONS}
        description="Quem faz parte"
        title="Membros"
      />
    )
    const row = rowOf()
    const titles = headingOf().parentElement
    const actions = screen.getByRole('button', {
      name: 'Adicionar'
    }).parentElement

    expect(row).toHaveClass('flex', 'items-center', 'justify-between', 'gap-4')
    expect(Array.from(row.children)).toEqual([titles, actions])
    expect(titles).toHaveClass('flex', 'flex-col', 'gap-1', 'min-w-0')
    expect(actions).toHaveClass('flex', 'items-center', 'gap-2')
    expect(actions).toContainElement(
      screen.getByRole('button', { name: 'Exportar' })
    )
  })

  it('main row layout (C22): no actions, no actions row', () => {
    render(<PageHeader title="Membros" />)

    expect(rowOf().children).toHaveLength(1)
  })

  it('primary header (C23)', () => {
    const { unmount } = render(
      <PageHeader
        actions={ACTIONS}
        breadcrumb={TRAIL}
        chips={CHIPS}
        description="Quem faz parte da igreja"
        title="Membros"
      />
    )
    const heading = headingOf()
    const titles = heading.parentElement
    const trail = screen.getByRole('navigation', {
      name: 'Trilha de navegação'
    })
    const description = screen.getByText('Quem faz parte da igreja')
    const chips = screen.getByRole('group', { name: 'Filtros rápidos' })

    expect(titles && Array.from(titles.children)).toEqual([
      trail,
      heading,
      description
    ])
    expect(within(trail).getAllByRole('listitem')).toHaveLength(3)
    expect(heading.tagName).toBe('H1')
    expect(heading).toHaveTextContent('Membros')
    expect(heading).toHaveClass('text-size-400', 'font-semibold')
    expect(description.tagName).toBe('P')
    expect(description).toHaveClass(
      'text-size-50',
      'leading-5',
      'font-normal',
      'text-secondary'
    )
    expect(chips).toHaveClass('flex', 'gap-2', 'flex-wrap')
    expect(within(chips).getByRole('button', { name: 'Todos' })).toBeVisible()
    expect(rowOf().nextElementSibling).toBe(chips)
    unmount()

    render(<PageHeader title="Membros" />)

    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
    expect(screen.queryByRole('group')).not.toBeInTheDocument()
    expect(headingOf().parentElement?.children).toHaveLength(1)
  })

  it('home header (C24)', () => {
    const { rerender } = render(
      <PageHeader
        breadcrumb={TRAIL}
        chips={CHIPS}
        description="Resumo da semana"
        greeting="Olá, Pessoa Exemplo"
        title="Início"
        type="home"
      />
    )
    const heading = headingOf()

    expect(heading.tagName).toBe('H1')
    expect(heading).toHaveTextContent('Olá, Pessoa Exemplo')
    expect(heading).toHaveClass(
      'font-oswald',
      'font-bold',
      'uppercase',
      'text-size-300',
      'leading-7.5'
    )
    expect(heading.nextElementSibling).toBe(
      screen.getByText('Resumo da semana')
    )
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('group', { name: 'Filtros rápidos' })
    ).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Todos' })).toBeNull()

    rerender(<PageHeader title="Início" type="home" />)

    expect(headingOf()).toHaveTextContent('Início')
    expect(headingOf()).toHaveClass('font-oswald', 'uppercase')
  })

  it('tabs: rendered under the title row, primary only', () => {
    const { unmount } = render(
      <PageHeader
        tabs={<nav aria-label="Seções de pessoas">abas</nav>}
        title="Gestão de pessoas"
      />
    )
    const tabs = screen.getByRole('navigation', { name: 'Seções de pessoas' })

    expect(tabs.parentElement).toBe(headerOf())
    expect(tabs.previousElementSibling).toBe(rowOf())
    unmount()

    render(
      <PageHeader
        tabs={<nav aria-label="Seções de pessoas">abas</nav>}
        title="Olá"
        type="home"
      />
    )
    expect(
      screen.queryByRole('navigation', { name: 'Seções de pessoas' })
    ).not.toBeInTheDocument()
  })

  it('T007 the header has no padding of its own', () => {
    render(<PageHeader chips={CHIPS} title="Membros" />)

    for (const legacy of [
      'px-5',
      'pt-4',
      'pb-3',
      'px-8',
      `${PANEL}px-8`,
      `${DESKTOP}px-8`
    ])
      expect(headerOf()).not.toHaveClass(legacy)
    expect(headerOf().className).not.toMatch(/(^|\s)p[xytrbl]?-/)
  })

  it('T014 the primary title is h1 Headline/X Large 30/36 in text-primary', () => {
    render(<PageHeader title="Membros" />)

    expect(headingOf()).toHaveClass(
      'font-sans',
      'font-semibold',
      'text-size-400',
      'text-primary'
    )
    expect(headingOf()).not.toHaveClass('text-size-300')
  })

  it('T015 the description is p2l (14/20 Regular) in text-secondary', () => {
    render(<PageHeader description="Quem faz parte" title="Membros" />)
    const description = screen.getByText('Quem faz parte')

    expect(description).toHaveClass(
      'font-sans',
      'font-normal',
      'text-size-50',
      'leading-5',
      'text-secondary'
    )
    expect(description).not.toHaveClass('text-primary')
  })

  it('T016 the title row centres titles and actions, with the node gaps', () => {
    render(
      <PageHeader
        actions={ACTIONS}
        breadcrumb={TRAIL}
        chips={CHIPS}
        description="Quem faz parte"
        title="Membros"
      />
    )
    const actions = screen.getByRole('button', {
      name: 'Adicionar'
    }).parentElement

    expect(rowOf()).toHaveClass('items-center', 'gap-4')
    expect(rowOf()).not.toHaveClass('items-end')
    expect(headingOf().parentElement).toHaveClass('gap-1')
    expect(actions).toHaveClass('flex', 'items-center', 'gap-2')
    expect(headerOf()).toHaveClass('gap-6')
    expect(screen.getByRole('group', { name: 'Filtros rápidos' })).toHaveClass(
      'gap-2'
    )
  })

  it('R201 the title row never wraps: titles fill and shrink, actions keep their width', () => {
    render(
      <PageHeader
        actions={ACTIONS}
        description="Quem faz parte"
        title="Membros"
      />
    )
    const actions = screen.getByRole('button', {
      name: 'Adicionar'
    }).parentElement

    expect(rowOf()).toHaveClass('flex', 'flex-nowrap', 'items-center')
    expect(rowOf()).not.toHaveClass('flex-wrap')
    expect(headingOf().parentElement).toHaveClass('flex-1', 'min-w-0')
    expect(actions).toHaveClass('shrink-0')
  })

  it('T018 on Mobile with a FAB only the actions hide; tabs and chips stay', () => {
    render(
      <PageHeader
        actions={ACTIONS}
        chips={CHIPS}
        tabs={<nav aria-label="Seções de pessoas">abas</nav>}
        title="Membros"
      />
    )
    const actions = screen.getByRole('button', {
      name: 'Adicionar'
    }).parentElement
    const tabs = screen.getByRole('navigation', { name: 'Seções de pessoas' })
    const chips = screen.getByRole('group', { name: 'Filtros rápidos' })

    expect(actions).toHaveClass(ACTIONS_HIDDEN_WITH_FAB)
    expect(chips).not.toHaveClass(ACTIONS_HIDDEN_WITH_FAB)
    expect(tabs).not.toHaveClass(ACTIONS_HIDDEN_WITH_FAB)
    expect(headerOf().innerHTML.match(/page-fab:/g)).toHaveLength(1)
  })
})
