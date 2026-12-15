import { render, screen, within } from '@testing-library/react'
import { Button } from '@church/ui/atoms/Button'
import { Filter } from '@church/ui/atoms/Filter'
import { FilterChip } from '@church/ui/atoms/FilterChip'
import { SearchField } from '@church/ui/molecules/SearchField'
import { isValidElement } from 'react'
import meta, { Tablet } from './Section.stories'
import { Section, SectionProps } from '.'

// why: jsdom loads no Tailwind CSS and has no layout, so these specs assert
// the utility classes requested and the real DOM semantics.

// invariant: synthetic data only (constitution, Principle V).
const renderSection = (props: Partial<SectionProps> = {}) =>
  render(
    <Section title="Membros" {...props}>
      <p>Conteúdo da seção</p>
    </Section>
  )

const regionOf = (name = 'Membros') => screen.getByRole('region', { name })
const headOf = () => {
  const head = regionOf().firstElementChild
  if (!(head instanceof HTMLElement)) throw new Error('no header')
  return head
}
const toolsOf = () => headOf().children.item(1)

describe('Section', () => {
  it('section markup (C51)', () => {
    renderSection({ id: 'membros' })
    const region = regionOf()

    expect(region.tagName).toBe('SECTION')
    expect(region).toHaveAttribute('id', 'membros')
    expect(region).toHaveClass(
      'flex',
      'flex-col',
      'bg-surface',
      'rounded-2xl',
      'min-w-0'
    )
  })

  it('header (C52)', () => {
    const full = renderSection({
      actions: (
        <>
          <Button size="small" variant="ghost">
            Importar
          </Button>
          <Button size="small">Novo membro</Button>
        </>
      ),
      description: '1.234 pessoas cadastradas'
    })
    const head = headOf()
    const top = head.firstElementChild
    const heading = screen.getByRole('heading', { level: 2, name: 'Membros' })
    const description = screen.getByText('1.234 pessoas cadastradas')
    const actions = screen.getByRole('button', {
      name: 'Importar'
    }).parentElement

    expect(head).toHaveClass('flex', 'flex-col', 'gap-4')
    expect(top).toHaveClass(
      'flex',
      'flex-wrap',
      'items-start',
      'justify-between',
      'gap-4'
    )
    expect(heading).toHaveClass('text-size-100', 'font-medium')
    expect(description.tagName).toBe('P')
    expect(description).toHaveClass(
      'text-size-50',
      'leading-5',
      'font-normal',
      'text-secondary'
    )
    expect(description.previousElementSibling).toBe(heading)
    expect(actions?.parentElement).toBe(top)
    expect(actions).toHaveClass('flex', 'flex-wrap', 'items-center', 'gap-2')
    expect(actions?.previousElementSibling).toContainElement(heading)
    full.unmount()

    renderSection({ headingLevel: 3 })
    expect(
      screen.getByRole('heading', { level: 3, name: 'Membros' })
    ).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument()
    expect(headOf().firstElementChild?.children).toHaveLength(1)
  })

  it('tools row (C53)', () => {
    const full = renderSection({
      filters: (
        <>
          <Button size="small" variant="ghost">
            Situação
          </Button>
          <Button size="small" variant="ghost">
            GC
          </Button>
        </>
      ),
      search: <SearchField placeholder="Buscar membro" size="small" />
    })
    const tools = toolsOf()
    const searchWrapper = screen.getByRole('search').parentElement
    const filters = screen.getByRole('button', { name: 'GC' }).parentElement

    expect(tools).toHaveClass('flex', 'flex-wrap', 'items-center', 'gap-3')
    expect(searchWrapper?.parentElement).toBe(tools)
    expect(searchWrapper).toHaveClass(
      'grow',
      'shrink',
      'basis-80',
      'min-w-70',
      'max-w-90'
    )
    expect(filters?.parentElement).toBe(tools)
    expect(filters).toHaveClass('flex', 'flex-wrap', 'items-center', 'gap-2')
    full.unmount()

    const onlyFilters = renderSection({ filters: <Button>GC</Button> })
    expect(toolsOf()).not.toBeNull()
    onlyFilters.unmount()

    const simple = renderSection({
      filters: <Button>GC</Button>,
      search: <SearchField size="small" />,
      simple: true
    })
    expect(headOf().children).toHaveLength(1)
    expect(screen.queryByRole('search')).not.toBeInTheDocument()
    simple.unmount()

    renderSection()
    expect(headOf().children).toHaveLength(1)
  })

  it('body (C54)', () => {
    renderSection()
    const body = screen.getByText('Conteúdo da seção').parentElement

    expect(body?.parentElement).toBe(regionOf())
    expect(body?.previousElementSibling).toBe(headOf())
    expect(body).toHaveClass('flex', 'flex-col', 'gap-2.5', 'min-w-0')
  })

  it('footer (C55)', () => {
    const button = renderSection({ footer: <Button>Ver todos</Button> })
    const buttonFooter = screen.getByRole('button', {
      name: 'Ver todos'
    }).parentElement

    expect(buttonFooter?.parentElement).toBe(regionOf())
    expect(buttonFooter).toHaveClass('flex', 'items-center', 'gap-4')
    expect(buttonFooter).toHaveAttribute('data-type', 'button')
    button.unmount()

    const paginator = renderSection({
      footer: <Button>Próxima</Button>,
      footerType: 'paginator'
    })
    const paginatorFooter = screen.getByRole('button', {
      name: 'Próxima'
    }).parentElement
    expect(paginatorFooter).toHaveClass('flex', 'items-center', 'gap-4')
    expect(paginatorFooter).toHaveAttribute('data-type', 'paginator')
    paginator.unmount()

    renderSection()
    expect(regionOf().children).toHaveLength(2)
  })

  it('titleHidden: the title only names the region', () => {
    renderSection({
      filters: <Button>Adicionar membro</Button>,
      search: <SearchField placeholder="Buscar membro" size="small" />,
      titleHidden: true
    })
    const heading = screen.getByRole('heading', { level: 2, name: 'Membros' })
    const tools = screen.getByRole('search').parentElement?.parentElement

    expect(regionOf()).toBeInTheDocument()
    expect(heading).toHaveClass('sr-only')
    expect(heading.parentElement).toBe(headOf())
    expect(tools?.parentElement).toBe(headOf())
    expect(tools).not.toHaveClass('pt-4')
  })

  it('titleHidden keeps the top row when there are actions', () => {
    renderSection({ actions: <Button>Novo</Button>, titleHidden: true })
    const heading = screen.getByRole('heading', { level: 2, name: 'Membros' })

    expect(heading).toHaveClass('sr-only')
    expect(heading.parentElement?.parentElement).toHaveClass('gap-4')
  })
  it('O041 the root is a bordered card with 24px padding and 16px bands', () => {
    renderSection()

    expect(regionOf()).toHaveClass(
      'flex',
      'flex-col',
      'p-6',
      'gap-4',
      'rounded-2xl',
      'border',
      'border-default',
      'bg-surface'
    )
  })

  it('O042 no divider and no padding of their own in the bands', () => {
    renderSection({
      description: '1.234 pessoas cadastradas',
      filters: <Button>GC</Button>,
      footer: <Button>Próxima</Button>,
      footerType: 'paginator',
      search: <SearchField size="small" />
    })
    const head = headOf()
    const top = head.firstElementChild
    const tools = toolsOf()
    const body = screen.getByText('Conteúdo da seção').parentElement
    const footer = screen.getByRole('button', { name: 'Próxima' }).parentElement

    expect(head).not.toHaveClass('border-b')
    expect(footer).not.toHaveClass('border-t')
    for (const band of [top, tools, body, footer])
      for (const utility of ['p-4', 'px-4', 'py-2', 'pb-4'])
        expect(band).not.toHaveClass(utility)
  })

  it('O043 title in f1 text-primary; description in p2l, 4px below', () => {
    renderSection({ description: '1.234 pessoas cadastradas' })
    const heading = screen.getByRole('heading', { level: 2, name: 'Membros' })
    const description = screen.getByText('1.234 pessoas cadastradas')

    expect(heading).toHaveClass('font-medium', 'text-size-100', 'text-primary')
    expect(heading).not.toHaveClass('text-size-200')
    expect(heading).not.toHaveClass('font-semibold')
    expect(description).toHaveClass(
      'text-size-50',
      'leading-5',
      'font-normal',
      'text-secondary'
    )
    expect(description).not.toHaveClass('mt-0.5')
    expect(heading.parentElement).toBe(description.parentElement)
    expect(heading.parentElement).toHaveClass('flex', 'flex-col', 'gap-1')
  })

  it('O044 actions 8px apart and 16px from the title block', () => {
    renderSection({
      actions: (
        <>
          <Button size="small">Importar</Button>
          <Button size="small">Novo membro</Button>
        </>
      )
    })
    const actions = screen.getByRole('button', {
      name: 'Importar'
    }).parentElement

    expect(actions).toHaveClass('gap-2')
    expect(actions?.parentElement).toHaveClass('gap-4')
  })

  it('O045 bar: 12px gap, search 280-320-360, filters pushed right 8px apart', () => {
    renderSection({
      filters: <Button>GC</Button>,
      search: <SearchField size="small" />
    })
    const search = screen.getByRole('search').parentElement
    const filters = screen.getByRole('button', { name: 'GC' }).parentElement

    expect(toolsOf()).toHaveClass('gap-3')
    expect(search).toHaveClass('basis-80', 'min-w-70', 'max-w-90')
    expect(search).not.toHaveClass('basis-60')
    expect(search).not.toHaveClass('max-w-77.25')
    expect(filters).toHaveClass('ml-auto', 'gap-2')
  })

  it.each([
    ['default' as const, false],
    ['empty' as const, true],
    ['loading' as const, true],
    ['error' as const, true]
  ])('O046 state %s replaces body and footer: %s', (state, replaced) => {
    renderSection({
      empty: { title: 'Nenhum membro' },
      error: { title: 'Falha de exemplo' },
      footer: <Button>Próxima</Button>,
      state
    })
    const area = regionOf().querySelector('[data-state]')

    expect(screen.queryByText('Conteúdo da seção') === null).toBe(replaced)
    expect(screen.queryByRole('button', { name: 'Próxima' }) === null).toBe(
      replaced
    )
    if (!replaced) expect(area).toBeNull()
    else
      expect(area).toHaveClass(
        'flex',
        'flex-1',
        'items-center',
        'justify-center'
      )
    if (state === 'loading')
      expect(regionOf()).toHaveAttribute('aria-busy', 'true')
    else expect(regionOf()).not.toHaveAttribute('aria-busy')
  })

  it('O046 loading shows the medium neutral Spinner', () => {
    renderSection({ state: 'loading' })
    const spinner = within(regionOf()).getByRole('status', {
      name: 'Carregando'
    })

    expect(spinner).toHaveClass('size-5', 'text-primary')
    expect(spinner).toHaveAttribute('data-spinner')
  })

  it('C15 loadingLabel names the Spinner status and the section stays busy', () => {
    renderSection({ loadingLabel: 'Carregando visitantes…', state: 'loading' })

    expect(
      within(regionOf()).getByRole('status', { name: 'Carregando visitantes…' })
    ).toHaveAttribute('data-spinner')
    expect(regionOf()).toHaveAttribute('aria-busy', 'true')
  })

  it('O047 empty is the page EmptyState, medium and neutral, with its props', () => {
    renderSection({
      empty: {
        description: 'Descrição de exemplo',
        status: 'success',
        title: 'Nenhum membro'
      },
      state: 'empty'
    })
    const title = screen.getByRole('heading', { name: 'Nenhum membro' })
    const root = title.parentElement?.parentElement
    const circle = root?.firstElementChild

    expect(screen.getByText('Descrição de exemplo')).toBeInTheDocument()
    expect(root).toHaveClass('min-h-90', 'justify-center')
    expect(root).not.toHaveClass('border-dashed')
    expect(circle).toHaveClass('bg-hover', 'text-secondary')
    expect(circle).not.toHaveClass('bg-positive-subtle')
  })

  it('O047 error is the page EmptyState in the error status, with its props', () => {
    renderSection({
      error: { title: 'Falha de exemplo', variant: 'inline' },
      state: 'error'
    })
    const title = screen.getByRole('heading', { name: 'Falha de exemplo' })
    const root = title.parentElement?.parentElement
    const circle = root?.firstElementChild

    expect(root).toHaveAttribute('role', 'status')
    expect(root).toHaveClass('min-h-90', 'justify-center')
    expect(root).not.toHaveClass('border-dashed')
    expect(circle).toHaveClass('bg-danger-subtle', 'text-danger')
  })

  it('O047 a state without its props leaves the centred area empty', () => {
    renderSection({ state: 'empty' })

    expect(regionOf().querySelector('[data-state]')).toBeEmptyDOMElement()
  })

  it('O048 filters take Filter atoms', () => {
    renderSection({
      filters: (
        <>
          <Filter label="Situação" value="Ativo" />
          <Filter count={2} variant="icon" />
        </>
      )
    })

    expect(
      screen.getByRole('button', { name: 'Filtros, 2 ativos' }).parentElement
    ).toHaveClass('ml-auto', 'gap-2')
  })

  it('O048 the Section story fills the bar with Filter atoms', () => {
    const filters = meta.args?.filters

    expect(Array.isArray(filters)).toBe(true)
    const nodes: unknown[] = Array.isArray(filters) ? filters : []
    expect(nodes.length).toBeGreaterThan(0)
    for (const node of nodes)
      expect(isValidElement(node) && node.type === Filter).toBe(true)
  })

  describe('R109 chips band', () => {
    const chips = (
      <FilterChip label="Situação" onRemove={jest.fn()} value="Ativo" />
    )
    const search = <SearchField placeholder="Buscar membro" size="small" />
    const chipOf = () => screen.getByText('Ativo')

    it('R109 chips sit in a band 12px below the bar', () => {
      renderSection({ chips, search })
      const bar = toolsOf()
      const band = bar?.lastElementChild

      expect(bar).toHaveClass('flex', 'flex-col', 'gap-3')
      expect(bar?.firstElementChild).toContainElement(
        screen.getByRole('searchbox')
      )
      expect(band).toHaveClass('flex', 'flex-wrap', 'items-center', 'gap-2')
      expect(band).toContainElement(chipOf())
      expect(headOf()).toHaveClass('gap-4')
    })

    it('R109 without chips there is no band; the bar stays 16px from the rest', () => {
      renderSection({ search })
      const bar = toolsOf()

      expect(bar).toHaveClass('flex', 'flex-wrap', 'items-center', 'gap-3')
      expect(bar).not.toHaveClass('flex-col')
      expect(headOf()).toHaveClass('gap-4')
      expect(headOf()).not.toHaveClass('-mb-1')
      expect(headOf().children).toHaveLength(2)
    })

    it('R109 with chips the body sits 12px below the band, the footer 16px below the body', () => {
      renderSection({ chips, footer: <p>Rodapé exemplo</p>, search })
      const body = screen.getByText('Conteúdo da seção').parentElement

      expect(regionOf()).toHaveClass('gap-4')
      expect(headOf()).toHaveClass('-mb-1')
      expect(headOf().nextElementSibling).toBe(body)
      expect(body?.nextElementSibling).toHaveTextContent('Rodapé exemplo')
      expect(body).not.toHaveClass('-mb-1')
    })

    it('R109 with chips and a state, the state area sits 12px below the band', () => {
      renderSection({ chips, state: 'loading' })

      expect(headOf()).toHaveClass('-mb-1')
      expect(headOf().nextElementSibling).toHaveAttribute(
        'data-state',
        'loading'
      )
    })

    it('R109 chips without a bar sit right in the head', () => {
      renderSection({ chips, simple: true })
      const band = toolsOf()

      expect(band).toHaveClass('flex', 'flex-wrap', 'gap-2')
      expect(band).toContainElement(chipOf())
    })
  })

  it.each(['empty', 'loading', 'error'] as const)(
    'T012 state %s stretches the section to the end of the page (flex-1)',
    state => {
      renderSection({ state })

      expect(regionOf()).toHaveClass('flex-1')
    }
  )

  it('T012 the default state keeps its own height', () => {
    renderSection()

    expect(regionOf()).not.toHaveClass('flex-1')
  })
  it('T024 Mobile: the section drops its frame and keeps the bands and the 16 gap', () => {
    renderSection()

    expect(regionOf()).toHaveClass(
      'mobile-only:p-0',
      'mobile-only:border-0',
      'mobile-only:rounded-none',
      'mobile-only:bg-transparent',
      'gap-4',
      'p-6',
      'rounded-2xl',
      'border',
      'bg-surface'
    )
    expect(regionOf()).not.toHaveClass('mobile-only:gap-0')
  })

  it('T025 Tablet: the search fills the bar and the filters stay right; Desktop keeps 280-360', () => {
    renderSection({
      filters: <Filter label="Status" />,
      search: <SearchField size="small" />
    })
    const search = screen.getByRole('search').parentElement

    expect(search).toHaveClass(
      'tablet-up:flex-1',
      'tablet-up:max-w-none',
      'desktop-up:basis-80',
      'desktop-up:max-w-90'
    )
    expect(search?.nextElementSibling).toHaveClass('ml-auto')
  })

  it('R207 Mobile: the header stacks titles and actions 12 apart; Painel keeps the row', () => {
    renderSection({
      actions: <Button size="small">Novo membro</Button>,
      description: '1.234 pessoas cadastradas'
    })
    const top = headOf().firstElementChild

    expect(top).toHaveClass('mobile-only:flex-col', 'mobile-only:gap-3')
    expect(top).toHaveClass('flex-wrap', 'items-start', 'justify-between')
    expect(top).toHaveClass('gap-4')
    expect(top?.lastElementChild).toContainElement(
      screen.getByRole('button', { name: 'Novo membro' })
    )
  })

  it('R204 the Tablet story forces tablet and passes only the compact Filtros trigger', () => {
    const filters = Tablet.args?.filters
    const [trigger] = Array.isArray(filters) ? filters : []

    expect(Array.isArray(filters) && filters).toHaveLength(1)
    expect(isValidElement(trigger) && trigger.type === Filter).toBe(true)
    expect(
      isValidElement<{ variant?: string }>(trigger) && trigger.props.variant
    ).toBe('icon')
    expect(Tablet.decorators).toBeDefined()
  })

  it('R209 Mobile: the search fills the bar; Painel keeps the 280-360 basis', () => {
    renderSection({
      filters: <Filter count={2} variant="icon" />,
      search: <SearchField size="small" />
    })
    const search = screen.getByRole('search').parentElement

    expect(search).toHaveClass(
      'mobile-only:flex-1',
      'mobile-only:min-w-0',
      'mobile-only:max-w-none'
    )
    expect(search).toHaveClass('basis-80', 'min-w-70', 'max-w-90')
  })
})
