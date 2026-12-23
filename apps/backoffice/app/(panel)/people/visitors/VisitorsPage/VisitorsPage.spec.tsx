import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { VisitorGroup, VisitorItem } from '~/types/visitors'
import { VisitorsPage } from './VisitorsPage'
import { VISITOR_COLUMNS } from '../visitorRows'

jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  ...jest.requireActual('~/test/navigation').fakeNavigation
}))

jest.mock('@church/ui/molecules/Toast', () => ({
  ...jest.requireActual('@church/ui/molecules/Toast'),
  toast: { success: jest.fn(), error: jest.fn() }
}))

import { toast } from '@church/ui/molecules/Toast'
import {
  currentHref,
  currentSearch,
  holdNavigation,
  setUrl
} from '~/test/navigation'
import { fakeDuplicate, fakeVisitorDetail } from '~/test/visitors'

// why: Tuesday, 15 December 2026, 12:00 in São Paulo.
const NOW = new Date('2026-12-15T15:00:00Z')

// invariant: synthetic data only (constitution, Principle V).
const pad = (n: number) => String(n).padStart(2, '0')

function visitor(n: number, extra: Partial<VisitorItem> = {}): VisitorItem {
  return {
    idPessoa: `vis-${pad(n)}`,
    nome: `Visitante Exemplo ${pad(n)}`,
    telefone: `119800000${pad(n)}`,
    primeiraVisita: '2026-12-13',
    grupoCrescimento: {
      id: 'gc-1',
      nome: 'GC Exemplo 1',
      rede: 'Rede Exemplo'
    },
    possivelDuplicata: false,
    ...extra
  }
}

const GROUPS: VisitorGroup[] = [
  { id: 'gc-1', nome: 'GC Exemplo 1', rede: 'Rede Exemplo' },
  { id: 'gc-2', nome: 'GC Exemplo 2', rede: null }
]

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' }
  })

const listOf = (items: VisitorItem[], total = items.length, page = 1) =>
  json({ data: items, total, page })

type Route = (url: URL) => Response | Promise<Response>
type BodyRoute = (
  url: URL,
  init: RequestInit | undefined
) => Response | Promise<Response>

let visitorsRoute: Route
let groupsRoute: Route
// invariant: `/api/visitors/<id>` (GET and PATCH), the POST and the
// duplicate check; by default the detail never answers, so the drawer
// stays open in its loading state.
let detailRoute: BodyRoute
let createRoute: BodyRoute
let duplicatesRoute: Route
let fetchSpy: jest.SpyInstance

const requestUrl = (input: RequestInfo | URL) =>
  new URL(String(input), 'http://localhost')

const methodOf = (init: unknown) =>
  typeof init === 'object' &&
  init !== null &&
  'method' in init &&
  typeof init.method === 'string'
    ? init.method
    : 'GET'

// invariant: the list requests, so a POST to the same path is not one.
const visitorRequests = () =>
  fetchSpy.mock.calls
    .filter(([, init]) => methodOf(init) === 'GET')
    .map(([input]) => requestUrl(input))
    .filter(url => url.pathname === '/api/visitors')

const groupRequests = () =>
  fetchSpy.mock.calls
    .map(([input]) => requestUrl(input))
    .filter(url => url.pathname === '/api/groups')

const lastVisitorQuery = () => {
  const last = visitorRequests().at(-1)
  if (!last) throw new Error('no /api/visitors request')
  return last.searchParams
}

/** A response held until the test lets it go. */
function deferred() {
  let release: (response: Response) => void = () => {}
  const promise = new Promise<Response>(resolve => {
    release = resolve
  })
  return { promise, release }
}

beforeAll(() => {
  // why: `motion` reads the reduced-motion preference through matchMedia,
  // which jsdom does not provide.
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      onchange: null,
      dispatchEvent: () => false
    })
  })
})

beforeEach(() => {
  jest.useFakeTimers({ now: NOW, advanceTimers: true })
  jest.clearAllMocks()
  setUrl('/people?tab=visitors')
  visitorsRoute = () => listOf([visitor(1), visitor(2)], 2)
  groupsRoute = () => json({ data: GROUPS })
  detailRoute = () => new Promise<Response>(() => {})
  createRoute = () => new Response(null, { status: 500 })
  duplicatesRoute = () => new Response(null, { status: 204 })
  fetchSpy = jest
    .spyOn(global, 'fetch')
    .mockImplementation(async (input, init) => {
      const url = requestUrl(input)
      if (url.pathname === '/api/visitors')
        return methodOf(init) === 'POST'
          ? createRoute(url, init)
          : visitorsRoute(url)
      if (url.pathname === '/api/visitors/duplicates')
        return duplicatesRoute(url)
      if (url.pathname.startsWith('/api/visitors/'))
        return detailRoute(url, init)
      if (url.pathname === '/api/groups') return groupsRoute(url)
      throw new Error(`unexpected request ${url.pathname}`)
    })
})

afterEach(() => {
  fetchSpy.mockRestore()
  jest.useRealTimers()
})

const user = () =>
  userEvent.setup({ advanceTimers: ms => jest.advanceTimersByTime(ms) })

const region = () => screen.getByRole('region', { name: 'Lista de visitantes' })

// why: the mobile card list (criterion 53) repeats each name in the DOM,
// as jsdom applies no media query, so names are read in the table.
const inTable = () =>
  within(screen.getByRole('table', { name: 'Lista de visitantes' }))

const findInTable = (name: string) => waitFor(() => inTable().getByText(name))

const renderLoaded = async (name = 'Visitante Exemplo 01') => {
  render(<VisitorsPage />)
  await findInTable(name)
}

const rowOf = (name: string) => {
  const row = inTable().getByText(name).closest('tr')
  if (!row) throw new Error(`no row for ${name}`)
  return row
}

const cellsOf = (name: string) =>
  within(rowOf(name))
    .getAllByRole('cell')
    .map(cell => cell.textContent)

const searchInput = () => screen.getByPlaceholderText('Nome ou telefone')
const gcFilter = () => screen.getByRole('button', { name: /^GC:/ })
const dateFilter = () => screen.getByRole('button', { name: /^Data:/ })
const stateArea = () => {
  const area = region().querySelector('[data-state]')
  if (!(area instanceof HTMLElement)) throw new Error('no state area')
  return within(area)
}

const typeSearch = async (text: string) => {
  await user().type(searchInput(), text)
  await act(async () => {
    jest.advanceTimersByTime(300)
  })
}

describe('VisitorsPage — list (S1)', () => {
  it('C1 renders the "Lista de visitantes" section with the five columns in order, asking limit=10', async () => {
    await renderLoaded()

    expect(region()).toBeInTheDocument()
    // why: the DS header cell carries the column's drag role, so the
    // headers are read as the table's `th`s.
    expect(
      Array.from(region().querySelectorAll('thead th')).map(
        header => header.textContent
      )
    ).toEqual(['Visitante', 'Telefone', 'Primeira visita', 'GC', 'Ações'])
    expect(
      within(region()).getByRole('table', { name: 'Lista de visitantes' })
    ).toBeInTheDocument()
    expect(lastVisitorQuery().get('limit')).toBe('10')
    expect(
      visitorRequests().every(url => url.searchParams.get('limit') === '10')
    ).toBe(true)
  })

  it('C2 a row shows the avatar and name, the formatted phone and date, and the GC with its network', async () => {
    visitorsRoute = () =>
      listOf([
        visitor(1, { telefone: '51989309158', primeiraVisita: '2026-12-13' })
      ])
    await renderLoaded()

    const row = within(rowOf('Visitante Exemplo 01'))
    const avatar = rowOf('Visitante Exemplo 01').querySelector(
      '[role="img"][aria-label="Visitante Exemplo 01"]'
    )
    expect(avatar).toHaveTextContent('V0')
    expect(cellsOf('Visitante Exemplo 01')).toEqual([
      'V0Visitante Exemplo 01',
      '(51) 98930-9158',
      '13/12/2026',
      'GC Exemplo 1Rede Exemplo',
      expect.any(String)
    ])
    expect(row.getByText('Rede Exemplo')).toHaveClass('text-secondary')
  })

  it('C3 a visitor without a GC shows the neutral "Sem GC" tag', async () => {
    visitorsRoute = () => listOf([visitor(1, { grupoCrescimento: null })])
    await renderLoaded()

    const tag = within(rowOf('Visitante Exemplo 01')).getByText('Sem GC')
    expect(tag).toHaveClass(
      'border',
      'border-default',
      'bg-surface',
      'text-secondary'
    )
    expect(cellsOf('Visitante Exemplo 01')[3]).toBe('Sem GC')
  })

  it('C4 possivelDuplicata true adds "Possível duplicata" under the name; false does not', async () => {
    visitorsRoute = () =>
      listOf([visitor(1, { possivelDuplicata: true }), visitor(2)])
    await renderLoaded()

    expect(cellsOf('Visitante Exemplo 01')[0]).toBe(
      'V0Visitante Exemplo 01Possível duplicata'
    )
    expect(cellsOf('Visitante Exemplo 02')[0]).toBe('V0Visitante Exemplo 02')
    expect(
      within(rowOf('Visitante Exemplo 01')).getByText('Possível duplicata')
    ).toHaveClass('text-secondary')
  })

  it('C5 keeps the order the list arrives in', async () => {
    visitorsRoute = () =>
      listOf([
        visitor(9, { primeiraVisita: '2026-12-14' }),
        visitor(3, { primeiraVisita: '2026-12-13' }),
        visitor(4, { primeiraVisita: '2026-12-13' })
      ])
    await renderLoaded('Visitante Exemplo 09')

    const names = within(region())
      .getAllByRole('row')
      .slice(1)
      .map(row => row.textContent?.match(/Visitante Exemplo \d{2}/)?.[0])
    expect(names).toEqual([
      'Visitante Exemplo 09',
      'Visitante Exemplo 03',
      'Visitante Exemplo 04'
    ])
  })

  it('C6 with total 60 the footer shows "Linhas:", "1–10 de 60 itens" and "Ir para página:"', async () => {
    visitorsRoute = () =>
      listOf(
        Array.from({ length: 10 }, (_, i) => visitor(i + 1)),
        60
      )
    await renderLoaded()

    expect(within(region()).getByText('Linhas:')).toBeInTheDocument()
    expect(within(region()).getByText('1–10 de 60 itens')).toBeInTheDocument()
    expect(within(region()).getByText('Ir para página:')).toBeInTheDocument()
  })

  it('C7 the bar shows search, "GC: Todos", "Data: Qualquer data" and "Adicionar visitante" in this DOM order', async () => {
    await renderLoaded()

    const search = searchInput()
    const gc = gcFilter()
    const date = dateFilter()
    const add = within(region()).getByRole('button', {
      name: /Adicionar visitante/
    })
    expect(gc).toHaveTextContent('GC:')
    expect(gc).toHaveTextContent('Todos')
    expect(date).toHaveTextContent('Data:')
    expect(date).toHaveTextContent('Qualquer data')
    expect(within(add).getByText('person_add')).toBeInTheDocument()
    const ordered = [search, gc, date, add]
    for (const [index, element] of ordered.slice(1).entries()) {
      const position = ordered[index]?.compareDocumentPosition(element) ?? 0
      expect(position & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    }
  })

  it('C8 typing "Exemplo 07" asks search=Exemplo 07 and puts ?search=Exemplo+07 in the URL', async () => {
    await renderLoaded()

    await typeSearch('Exemplo 07')

    await waitFor(() =>
      expect(lastVisitorQuery().get('search')).toBe('Exemplo 07')
    )
    expect(currentHref()).toContain('search=Exemplo+07')
  })

  it('C9 choosing a GC asks group=<id> and sets ?group=<id>; "Todos" removes it', async () => {
    await renderLoaded()
    await waitFor(() => expect(groupRequests()).toHaveLength(1))

    await user().click(gcFilter())
    await user().click(
      await screen.findByRole('menuitem', { name: 'GC Exemplo 2' })
    )

    await waitFor(() => expect(lastVisitorQuery().get('group')).toBe('gc-2'))
    expect(currentSearch().get('group')).toBe('gc-2')
    expect(gcFilter()).toHaveTextContent('GC Exemplo 2')

    await user().click(gcFilter())
    await user().click(screen.getByRole('menuitem', { name: 'Todos' }))

    await waitFor(() => expect(currentSearch().has('group')).toBe(false))
    await waitFor(() => expect(lastVisitorQuery().has('group')).toBe(false))
  })

  it('C10 "Últimos 30 dias" asks firstVisitFrom = today − 30 days and sets ?first-visit=30d; "Qualquer data" removes it', async () => {
    await renderLoaded()

    await user().click(dateFilter())
    await user().click(
      screen.getByRole('menuitem', { name: 'Últimos 30 dias' })
    )

    await waitFor(() =>
      expect(lastVisitorQuery().get('firstVisitFrom')).toBe('2026-11-15')
    )
    expect(currentSearch().get('first-visit')).toBe('30d')

    await user().click(dateFilter())
    await user().click(screen.getByRole('menuitem', { name: 'Qualquer data' }))

    await waitFor(() => expect(currentSearch().has('first-visit')).toBe(false))
    await waitFor(() =>
      expect(lastVisitorQuery().has('firstVisitFrom')).toBe(false)
    )
  })

  it('C10 the date is the São Paulo day, not the UTC one', async () => {
    // why: 02:30 UTC on the 15th is still the 14th in São Paulo.
    jest.setSystemTime(new Date('2026-12-15T02:30:00Z'))
    setUrl('/people?tab=visitors&first-visit=30d')
    await renderLoaded()

    expect(lastVisitorQuery().get('firstVisitFrom')).toBe('2026-11-14')
  })

  it('C11 going to page 3 sets ?page=3', async () => {
    visitorsRoute = () =>
      listOf(
        Array.from({ length: 10 }, (_, i) => visitor(i + 1)),
        60
      )
    await renderLoaded()

    await user().click(screen.getByRole('button', { name: 'Página 3' }))

    expect(currentSearch().get('page')).toBe('3')
    await waitFor(() => expect(lastVisitorQuery().get('page')).toBe('3'))
  })

  it('C11 mounting with search, group, first-visit and page asks with the four values and the controls show them', async () => {
    setUrl('/people?tab=visitors&search=x&group=gc-1&first-visit=7d&page=2')
    visitorsRoute = url =>
      listOf([visitor(11)], 60, Number(url.searchParams.get('page')))
    await renderLoaded('Visitante Exemplo 11')

    const first = visitorRequests()[0]?.searchParams
    expect(first?.get('search')).toBe('x')
    expect(first?.get('group')).toBe('gc-1')
    expect(first?.get('firstVisitFrom')).toBe('2026-12-08')
    expect(first?.get('page')).toBe('2')
    expect(visitorRequests()).toHaveLength(1)
    expect(searchInput()).toHaveValue('x')
    await waitFor(() => expect(gcFilter()).toHaveTextContent('GC Exemplo 1'))
    expect(dateFilter()).toHaveTextContent('Últimos 7 dias')
    expect(screen.getByRole('button', { name: 'Página 2' })).toHaveAttribute(
      'aria-current',
      'page'
    )
  })

  it('C12 on page 3, a new search asks page=1 and drops page from the URL', async () => {
    setUrl('/people?tab=visitors&page=3')
    visitorsRoute = url =>
      listOf([visitor(21)], 60, Number(url.searchParams.get('page')))
    await renderLoaded('Visitante Exemplo 21')

    await typeSearch('abc')

    await waitFor(() => expect(lastVisitorQuery().get('search')).toBe('abc'))
    expect(lastVisitorQuery().get('page')).toBe('1')
    expect(currentSearch().has('page')).toBe(false)
  })

  it('C12 on page 3, a filter asks page=1 and drops page from the URL', async () => {
    setUrl('/people?tab=visitors&page=3')
    visitorsRoute = url =>
      listOf([visitor(21)], 60, Number(url.searchParams.get('page')))
    await renderLoaded('Visitante Exemplo 21')

    await user().click(dateFilter())
    await user().click(screen.getByRole('menuitem', { name: 'Últimos 7 dias' }))

    await waitFor(() =>
      expect(lastVisitorQuery().get('firstVisitFrom')).toBe('2026-12-08')
    )
    expect(lastVisitorQuery().get('page')).toBe('1')
    expect(currentSearch().has('page')).toBe(false)
  })

  it('C13 a click on a cell opens the drawer of that visitor', async () => {
    await renderLoaded()

    await user().click(inTable().getByText('Visitante Exemplo 02'))

    expect(currentSearch().get('detail')).toBe('vis-02')
    expect(
      await screen.findByRole('dialog', { name: 'Detalhes do visitante' })
    ).toBeInTheDocument()
  })

  it('C13 Enter on a focused row opens the drawer of that visitor', async () => {
    await renderLoaded()

    act(() => rowOf('Visitante Exemplo 01').focus())
    await user().keyboard('{Enter}')

    expect(currentSearch().get('detail')).toBe('vis-01')
    expect(
      await screen.findByRole('dialog', { name: 'Detalhes do visitante' })
    ).toBeInTheDocument()
  })

  it('C14 ⋮ opens "Ver detalhes" and "Editar"; each opens the drawer in its mode', async () => {
    await renderLoaded()

    await user().click(
      within(rowOf('Visitante Exemplo 01')).getByRole('button', {
        name: 'Mais ações'
      })
    )
    const menu = screen.getByRole('menu', { name: 'Mais ações' })
    expect(
      within(menu)
        .getAllByRole('menuitem')
        .map(item => item.textContent?.replace(/^(visibility|edit)/, ''))
    ).toEqual(['Ver detalhes', 'Editar'])

    await user().click(
      within(menu).getByRole('menuitem', { name: /Ver detalhes/ })
    )
    expect(
      await screen.findByRole('dialog', { name: 'Detalhes do visitante' })
    ).toBeInTheDocument()
    expect(currentSearch().get('detail')).toBe('vis-01')

    await user().click(screen.getByRole('button', { name: 'Fechar' }))
    await waitFor(() => expect(currentSearch().has('detail')).toBe(false))
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    )

    await user().click(
      within(rowOf('Visitante Exemplo 02')).getByRole('button', {
        name: 'Mais ações'
      })
    )
    await user().click(screen.getByRole('menuitem', { name: /Editar/ }))
    expect(
      await screen.findByRole('dialog', { name: 'Editar visitante' })
    ).toBeInTheDocument()
    expect(currentSearch().get('detail')).toBe('vis-02')
  })

  it('C64 the date filter offers exactly its four options; the GC filter "Todos" and the groups, without "Sem GC"', async () => {
    await renderLoaded()
    await waitFor(() => expect(groupRequests()).toHaveLength(1))

    await user().click(dateFilter())
    expect(
      within(screen.getByRole('menu', { name: 'Data' }))
        .getAllByRole('menuitem')
        .map(item => item.textContent)
    ).toEqual([
      'Qualquer data',
      'Últimos 7 dias',
      'Últimos 30 dias',
      'Últimos 90 dias'
    ])
    await user().keyboard('{Escape}')

    await user().click(gcFilter())
    const gcItems = within(screen.getByRole('menu', { name: 'GC' }))
      .getAllByRole('menuitem')
      .map(item => item.textContent)
    expect(gcItems).toEqual(['Todos', 'GC Exemplo 1', 'GC Exemplo 2'])
    expect(gcItems).not.toContain('Sem GC')
  })

  it('C62 "a", "ab" and "abc" typed within 300 ms send one request, with search=abc', async () => {
    // why: a manual clock, so only the test moves time between keystrokes.
    jest.useFakeTimers({ now: NOW })
    await renderLoaded()
    const before = visitorRequests().length
    const typist = userEvent.setup({
      advanceTimers: ms => jest.advanceTimersByTime(ms),
      delay: null
    })

    await typist.type(searchInput(), 'a')
    await act(async () => {
      jest.advanceTimersByTime(100)
    })
    await typist.type(searchInput(), 'b')
    await act(async () => {
      jest.advanceTimersByTime(100)
    })
    await typist.type(searchInput(), 'c')
    await act(async () => {
      jest.advanceTimersByTime(299)
    })
    expect(searchInput()).toHaveValue('abc')
    expect(visitorRequests()).toHaveLength(before)
    await act(async () => {
      jest.advanceTimersByTime(1)
    })

    await waitFor(() => expect(visitorRequests()).toHaveLength(before + 1))
    expect(
      visitorRequests()
        .slice(before)
        .map(url => url.searchParams.get('search'))
    ).toEqual(['abc'])
  })

  it('C62 an older search answering after the latest one does not replace it', async () => {
    const older = deferred()
    const latest = deferred()
    visitorsRoute = url => {
      const search = url.searchParams.get('search')
      if (search === 'abc') return older.promise
      if (search === 'abcd') return latest.promise
      return listOf([visitor(1)])
    }
    await renderLoaded()

    await typeSearch('abc')
    await waitFor(() => expect(lastVisitorQuery().get('search')).toBe('abc'))
    await typeSearch('d')
    await waitFor(() => expect(lastVisitorQuery().get('search')).toBe('abcd'))

    await act(async () => latest.release(listOf([visitor(2)])))
    await findInTable('Visitante Exemplo 02')
    await act(async () => older.release(listOf([visitor(3)])))

    expect(inTable().getByText('Visitante Exemplo 02')).toBeInTheDocument()
    expect(screen.queryAllByText('Visitante Exemplo 03')).toHaveLength(0)
  })
})

describe('VisitorsPage — list states (S2)', () => {
  it('C15 while the list is pending the section is busy with "Carregando visitantes…" and the bar stays', async () => {
    visitorsRoute = () => new Promise<Response>(() => {})
    groupsRoute = () => new Promise<Response>(() => {})
    render(<VisitorsPage />)

    expect(region()).toHaveAttribute('aria-busy', 'true')
    expect(
      within(region()).getByRole('status', { name: 'Carregando visitantes…' })
    ).toBeInTheDocument()
    expect(searchInput()).toBeInTheDocument()
    expect(gcFilter()).toBeInTheDocument()
    expect(dateFilter()).toBeInTheDocument()
    expect(
      within(region()).getByRole('button', { name: /Adicionar visitante/ })
    ).toBeInTheDocument()
    await waitFor(() => expect(groupRequests()).toHaveLength(1))
  })

  it('C16 a 500 shows the error state; "Tentar de novo" asks only /api/visitors again, and no toast', async () => {
    visitorsRoute = () => json({ message: 'Falha de exemplo' }, 500)
    render(<VisitorsPage />)

    const error = await screen.findByText(
      'Não foi possível carregar os visitantes.'
    )
    expect(error).toBeInTheDocument()
    expect(
      screen.getByText('Não foi possível conectar. Verifique sua internet.')
    ).toBeInTheDocument()
    await waitFor(() => expect(groupRequests()).toHaveLength(1))
    const visitorsBefore = visitorRequests().length

    visitorsRoute = () => listOf([visitor(1)])
    await user().click(screen.getByRole('button', { name: 'Tentar de novo' }))

    await findInTable('Visitante Exemplo 01')
    expect(visitorRequests()).toHaveLength(visitorsBefore + 1)
    expect(groupRequests()).toHaveLength(1)
    expect(toast.error).not.toHaveBeenCalled()
    expect(toast.success).not.toHaveBeenCalled()
  })

  it('C17 a "zzz" search with total 0 shows search_off and its title; table and paginator leave', async () => {
    setUrl('/people?tab=visitors&search=zzz')
    visitorsRoute = () => listOf([], 0)
    render(<VisitorsPage />)

    expect(
      await screen.findByText("Nenhum visitante encontrado para 'zzz'.")
    ).toBeInTheDocument()
    expect(stateArea().getByText('search_off')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(screen.queryByText('Linhas:')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('navigation', { name: 'Paginação' })
    ).not.toBeInTheDocument()
  })

  it('C17 "Limpar busca" drops search from the URL; "Cadastrar pessoa" sets modal=add-visitor', async () => {
    setUrl('/people?tab=visitors&search=zzz')
    visitorsRoute = () => listOf([], 0)
    render(<VisitorsPage />)
    await screen.findByText("Nenhum visitante encontrado para 'zzz'.")

    await user().click(
      stateArea().getByRole('button', { name: 'Cadastrar pessoa' })
    )
    expect(currentSearch().get('modal')).toBe('add-visitor')

    await user().click(
      stateArea().getByRole('button', { name: 'Limpar busca' })
    )
    expect(currentSearch().has('search')).toBe(false)
    await waitFor(() => expect(searchInput()).toHaveValue(''))
  })

  it('C18 a filter without search and total 0 shows filter_alt_off, its title and description; "Limpar filtros" drops group and first-visit', async () => {
    setUrl('/people?tab=visitors&group=gc-1&first-visit=7d')
    visitorsRoute = () => listOf([], 0)
    render(<VisitorsPage />)

    expect(
      await screen.findByText('Nenhum visitante com esses filtros.')
    ).toBeInTheDocument()
    expect(
      screen.getByText('Remova o filtro para ver todos os visitantes.')
    ).toBeInTheDocument()
    expect(stateArea().getByText('filter_alt_off')).toBeInTheDocument()

    await user().click(
      stateArea().getByRole('button', { name: 'Limpar filtros' })
    )

    expect(currentSearch().has('group')).toBe(false)
    expect(currentSearch().has('first-visit')).toBe(false)
    expect(currentSearch().get('tab')).toBe('visitors')
  })

  it('C60 no search, no filter and total 0 shows "Nenhum visitante cadastrado." whose "Adicionar visitante" sets modal=add-visitor', async () => {
    visitorsRoute = () => listOf([], 0)
    render(<VisitorsPage />)

    expect(
      await screen.findByText('Nenhum visitante cadastrado.')
    ).toBeInTheDocument()

    await user().click(
      stateArea().getByRole('button', { name: /Adicionar visitante/ })
    )

    expect(currentSearch().get('modal')).toBe('add-visitor')
  })
})

describe('VisitorsPage — BFF and privacy (S8)', () => {
  it('C57 a 403 on the list shows the toast "Sem permissão para realizar esta ação."', async () => {
    visitorsRoute = () =>
      json(
        { message: 'Acesso restrito para este perfil', statusCode: 403 },
        403
      )
    render(<VisitorsPage />)

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Sem permissão para realizar esta ação.'
        })
      )
    )
    expect(groupRequests()).toHaveLength(1)
  })

  it('C58 after searching, filtering, opening and adding, the URL holds only its keys and no personal data outside search', async () => {
    const allowed = [
      'tab',
      'search',
      'group',
      'first-visit',
      'page',
      'detail',
      'modal'
    ]
    const expectCleanUrl = () => {
      const query = currentSearch()
      expect([...query.keys()].filter(key => !allowed.includes(key))).toEqual(
        []
      )
      for (const [key, value] of query.entries()) {
        if (key === 'search') continue
        expect({ key, value }).toEqual({
          key,
          value: expect.not.stringMatching(
            /Visitante Exemplo|1198000|@example\.test/
          )
        })
      }
    }

    await renderLoaded()
    await waitFor(() => expect(groupRequests()).toHaveLength(1))

    await typeSearch('Exemplo')
    await waitFor(() =>
      expect(lastVisitorQuery().get('search')).toBe('Exemplo')
    )
    expectCleanUrl()
    await user().click(gcFilter())
    await user().click(screen.getByRole('menuitem', { name: 'GC Exemplo 1' }))
    await user().click(dateFilter())
    await user().click(screen.getByRole('menuitem', { name: 'Últimos 7 dias' }))
    expectCleanUrl()
    await findInTable('Visitante Exemplo 01')
    await user().click(inTable().getByText('Visitante Exemplo 01'))
    await screen.findByRole('dialog', { name: 'Detalhes do visitante' })

    expect(currentSearch().get('detail')).toBe('vis-01')
    expect(currentSearch().get('group')).toBe('gc-1')
    expect(currentSearch().get('first-visit')).toBe('7d')
    expectCleanUrl()

    await user().click(screen.getByRole('button', { name: 'Fechar' }))
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    )
    expect(currentSearch().has('detail')).toBe(false)
    expectCleanUrl()
    await user().click(
      within(region()).getByRole('button', { name: /Adicionar visitante/ })
    )
    await screen.findByRole('dialog', { name: 'Adicionar visitante' })

    expect(currentSearch().get('modal')).toBe('add-visitor')
    expectCleanUrl()
  })
})

/** Pages of ten over 60 visitors: page p holds vis-(10p−9)…vis-(10p). */
const pagedList: Route = url => {
  const page = Number(url.searchParams.get('page') ?? '1')
  return listOf(
    Array.from({ length: 10 }, (_, i) => visitor((page - 1) * 10 + i + 1)),
    60,
    page
  )
}

const idOf = (url: URL) => Number(url.pathname.split('-').at(-1))

const detailRequests = (method = 'GET') =>
  fetchSpy.mock.calls
    .filter(([, init]) => methodOf(init) === method)
    .map(([input]) => requestUrl(input))
    .filter(url => /^\/api\/visitors\/(?!duplicates$)/.test(url.pathname))

const openDrawer = (name = 'Detalhes do visitante') =>
  screen.findByRole('dialog', { name })

const addModal = () =>
  screen.getByRole('dialog', { name: 'Adicionar visitante' })

const focusInside = (element: HTMLElement) =>
  waitFor(() => expect(element.contains(document.activeElement)).toBe(true))

describe('VisitorsPage — detail drawer (S3)', () => {
  beforeEach(() => {
    detailRoute = url => json({ data: fakeVisitorDetail(idOf(url)) })
  })

  it('C19 opening a row sets ?detail=<idPessoa>', async () => {
    await renderLoaded()

    await user().click(inTable().getByText('Visitante Exemplo 02'))

    expect(currentSearch().get('detail')).toBe('vis-02')
    const drawer = await openDrawer()
    expect(
      await within(drawer).findByText('Visitante Exemplo 02')
    ).toBeInTheDocument()
  })

  it('C19 mounting with ?detail=vis-07 opens the drawer of vis-07 over the list', async () => {
    setUrl('/people?tab=visitors&detail=vis-07')
    visitorsRoute = pagedList
    await renderLoaded()

    const drawer = await openDrawer()
    expect(
      await within(drawer).findByText('Visitante Exemplo 07')
    ).toBeInTheDocument()
    expect(detailRequests().map(url => url.pathname)).toEqual([
      '/api/visitors/vis-07'
    ])
    expect(region()).toBeInTheDocument()
  })

  it('C21 › on the 10th of page 1 opens the 1st of page 2 and the position reads "11 de 60"', async () => {
    setUrl('/people?tab=visitors&detail=vis-10')
    visitorsRoute = pagedList
    await renderLoaded()
    const drawer = await openDrawer()
    expect(await within(drawer).findByText('10 de 60')).toBeInTheDocument()

    await user().click(
      within(drawer).getByRole('button', { name: 'Próximo visitante' })
    )

    expect(await within(drawer).findByText('11 de 60')).toBeInTheDocument()
    expect(currentSearch().get('page')).toBe('2')
    expect(currentSearch().get('detail')).toBe('vis-11')
    expect(lastVisitorQuery().get('page')).toBe('2')
    expect(
      await within(drawer).findByText('Visitante Exemplo 11')
    ).toBeInTheDocument()

    await user().click(
      within(drawer).getByRole('button', { name: 'Visitante anterior' })
    )
    expect(await within(drawer).findByText('10 de 60')).toBeInTheDocument()
    expect(currentSearch().has('page')).toBe(false)
    expect(currentSearch().get('detail')).toBe('vis-10')
  })

  it('C21 ‹ is disabled on "1 de 60"', async () => {
    setUrl('/people?tab=visitors&detail=vis-01')
    visitorsRoute = pagedList
    await renderLoaded()
    const drawer = await openDrawer()

    expect(await within(drawer).findByText('1 de 60')).toBeInTheDocument()
    expect(
      within(drawer).getByRole('button', { name: 'Visitante anterior' })
    ).toBeDisabled()
    expect(
      within(drawer).getByRole('button', { name: 'Próximo visitante' })
    ).toBeEnabled()
  })

  it('C21 › is disabled on "60 de 60"', async () => {
    setUrl('/people?tab=visitors&page=6&detail=vis-60')
    visitorsRoute = pagedList
    await renderLoaded('Visitante Exemplo 51')
    const drawer = await openDrawer()

    expect(await within(drawer).findByText('60 de 60')).toBeInTheDocument()
    expect(
      within(drawer).getByRole('button', { name: 'Próximo visitante' })
    ).toBeDisabled()
    expect(
      within(drawer).getByRole('button', { name: 'Visitante anterior' })
    ).toBeEnabled()
  })

  it('C26 a possivelDuplicataDe shows an inline warning Alert right after the identity; "Abrir cadastro" switches detail without closing', async () => {
    setUrl('/people?tab=visitors&detail=vis-06')
    visitorsRoute = pagedList
    detailRoute = url =>
      json({
        data: fakeVisitorDetail(idOf(url), {
          possivelDuplicataDe:
            idOf(url) === 6
              ? {
                  idPessoa: 'vis-05',
                  nome: 'Visitante Exemplo 05',
                  tipo: 'visitante'
                }
              : null
        })
      })
    await renderLoaded()
    const drawer = await openDrawer()

    const title = await within(drawer).findByText(
      (_content, element) =>
        element?.tagName === 'P' &&
        element.textContent ===
          'Atenção: Possível duplicata de Visitante Exemplo 05'
    )
    const alert = title.closest('.rounded-10')
    if (!(alert instanceof HTMLElement)) throw new Error('no alert root')
    expect(alert).toHaveClass(
      'bg-attention-subtle',
      'max-w-180',
      'items-center'
    )
    expect(alert.previousElementSibling).toHaveTextContent(
      'Visitante Exemplo 06'
    )

    await user().click(
      within(alert).getByRole('button', { name: 'Abrir cadastro' })
    )

    expect(currentSearch().get('detail')).toBe('vis-05')
    expect(
      await within(drawer).findByText('Visitante Exemplo 05', {
        selector: 'p'
      })
    ).toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: 'Detalhes do visitante' })).toBe(
      drawer
    )
  })

  it('C27 Esc drops detail from the URL and gives the focus back to the row', async () => {
    await renderLoaded()

    await user().click(inTable().getByText('Visitante Exemplo 02'))
    const drawer = await openDrawer()
    await focusInside(drawer)
    await user().keyboard('{Escape}')

    await waitFor(() => expect(currentSearch().has('detail')).toBe(false))
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    )
    expect(rowOf('Visitante Exemplo 02')).toHaveFocus()
  })

  it('C27 "Fechar" drops detail from the URL and gives the focus back to the row', async () => {
    await renderLoaded()

    await user().click(inTable().getByText('Visitante Exemplo 01'))
    const drawer = await openDrawer()
    await focusInside(drawer)
    await user().click(within(drawer).getByRole('button', { name: 'Fechar' }))

    await waitFor(() => expect(currentSearch().has('detail')).toBe(false))
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    )
    expect(rowOf('Visitante Exemplo 01')).toHaveFocus()
  })

  it('C28 ?detail=inexistente answering 204 closes the drawer, drops detail and toasts "Visitante não encontrado."', async () => {
    setUrl('/people?tab=visitors&detail=inexistente')
    detailRoute = () => new Response(null, { status: 204 })
    await renderLoaded()

    await waitFor(() => expect(currentSearch().has('detail')).toBe(false))
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    )
    expect(toast.error).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Visitante não encontrado.' })
    )
    expect(detailRequests().map(url => url.pathname)).toEqual([
      '/api/visitors/inexistente'
    ])
  })
})

describe('VisitorsPage — add visitor (S4, S5)', () => {
  const fillValid = async (phone = '11980000099') => {
    const modal = within(addModal())
    await user().type(
      modal.getByRole('textbox', { name: 'Nome' }),
      'Visitante Exemplo 99'
    )
    await user().type(modal.getByRole('textbox', { name: 'Telefone' }), phone)
    await user().tab()
  }

  it('C29 "Adicionar visitante" sets ?modal=add-visitor and opens the 560px (max-w-140) dialog', async () => {
    await renderLoaded()

    await user().click(
      within(region()).getByRole('button', { name: /Adicionar visitante/ })
    )

    expect(currentSearch().get('modal')).toBe('add-visitor')
    expect(addModal()).toHaveClass('max-w-140')
  })

  it('C29 "Cadastrar pessoa" sets ?modal=add-visitor and opens the dialog', async () => {
    setUrl('/people?tab=visitors&search=zzz')
    visitorsRoute = () => listOf([], 0)
    render(<VisitorsPage />)
    await screen.findByText("Nenhum visitante encontrado para 'zzz'.")

    await user().click(
      stateArea().getByRole('button', { name: 'Cadastrar pessoa' })
    )

    expect(currentSearch().get('modal')).toBe('add-visitor')
    expect(addModal()).toBeInTheDocument()
  })

  it('C29 mounting with ?modal=add-visitor opens "Adicionar visitante"', async () => {
    setUrl('/people?tab=visitors&modal=add-visitor')
    await renderLoaded()

    expect(addModal()).toHaveClass('max-w-140')
  })

  it('C37 a POST 201 closes the modal, drops modal, toasts "Visitante cadastrado." for 4 s and asks the list again', async () => {
    setUrl('/people?tab=visitors&modal=add-visitor')
    createRoute = () =>
      json({ data: fakeVisitorDetail(99, { origem: 'painel' }) }, 201)
    await renderLoaded()
    await fillValid()
    const before = visitorRequests().length

    await user().click(
      within(addModal()).getByRole('button', { name: 'Cadastrar visitante' })
    )

    await waitFor(() =>
      expect(
        screen.queryByRole('dialog', { name: 'Adicionar visitante' })
      ).not.toBeInTheDocument()
    )
    expect(currentSearch().has('modal')).toBe(false)
    expect(toast.success).toHaveBeenCalledTimes(1)
    expect(toast.success).toHaveBeenCalledWith({
      title: 'Visitante cadastrado.',
      autoClose: 4000
    })
    await waitFor(() => expect(visitorRequests()).toHaveLength(before + 1))
  })

  it('C39 "Cancelar", "Fechar" and Esc close the modal and drop modal', async () => {
    setUrl('/people?tab=visitors&modal=add-visitor')
    await renderLoaded()
    const reopen = () =>
      user().click(
        within(region()).getByRole('button', { name: /Adicionar visitante/ })
      )
    const closed = async () => {
      await waitFor(() =>
        expect(
          screen.queryByRole('dialog', { name: 'Adicionar visitante' })
        ).not.toBeInTheDocument()
      )
      expect(currentSearch().has('modal')).toBe(false)
    }

    await user().click(
      within(addModal()).getByRole('button', { name: 'Cancelar' })
    )
    await closed()

    await reopen()
    await user().click(
      within(addModal()).getByRole('button', { name: 'Fechar' })
    )
    await closed()

    await reopen()
    await focusInside(addModal())
    await user().keyboard('{Escape}')
    await closed()
  })

  it('C43 "Abrir cadastro" of a visitor duplicate drops modal and sets detail=<idPessoa>', async () => {
    setUrl('/people?tab=visitors&modal=add-visitor')
    duplicatesRoute = () => json({ data: fakeDuplicate() })
    detailRoute = url => json({ data: fakeVisitorDetail(idOf(url)) })
    await renderLoaded()

    await user().type(
      within(addModal()).getByRole('textbox', { name: 'Telefone' }),
      '11980000003'
    )
    await user().tab()
    await user().click(
      await within(addModal()).findByRole('button', { name: 'Abrir cadastro' })
    )

    expect(currentSearch().has('modal')).toBe(false)
    expect(currentSearch().get('detail')).toBe('vis-03')
    const drawer = await openDrawer()
    expect(
      await within(drawer).findByText('Visitante Exemplo 03', {
        selector: 'p'
      })
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('dialog', { name: 'Adicionar visitante' })
    ).not.toBeInTheDocument()
  })
})

describe('VisitorsPage — edit visitor (S6)', () => {
  it('C49 a PATCH 200 returns the drawer to reading with the new name, toasts "Alterações salvas." and asks the list again', async () => {
    setUrl('/people?tab=visitors&detail=vis-07')
    visitorsRoute = pagedList
    detailRoute = (url, init) =>
      methodOf(init) === 'PATCH'
        ? json({
            data: fakeVisitorDetail(7, { nome: 'Visitante Exemplo Editado' })
          })
        : json({ data: fakeVisitorDetail(idOf(url)) })
    await renderLoaded()
    const drawer = await openDrawer()
    await within(drawer).findByText('Visitante Exemplo 07', { selector: 'p' })
    const before = visitorRequests().length

    await user().click(within(drawer).getByRole('button', { name: 'Editar' }))
    const name = await screen.findByRole('textbox', { name: 'Nome' })
    await waitFor(() => expect(name).toHaveValue('Visitante Exemplo 07'))
    await user().clear(name)
    await user().type(name, 'Visitante Exemplo Editado')
    await user().click(
      screen.getByRole('button', { name: 'Salvar alterações' })
    )

    const reading = await openDrawer()
    expect(
      await within(reading).findByText('Visitante Exemplo Editado', {
        selector: 'p'
      })
    ).toBeInTheDocument()
    expect(toast.success).toHaveBeenCalledWith({ title: 'Alterações salvas.' })
    await waitFor(() => expect(visitorRequests()).toHaveLength(before + 1))
    expect(detailRequests('PATCH')).toHaveLength(1)
  })
})

describe('VisitorsPage — tablet and mobile (S7)', () => {
  const filtersButtons = () =>
    within(region()).getAllByRole('button', { name: 'Filtros' })

  it('C52 tablet: 5 columns without priority 2, label filters only from desktop up, "Filtros" from tablet to desktop, "Adicionar visitante" last, the modal medium', async () => {
    await renderLoaded()

    expect(region().querySelectorAll('thead th')).toHaveLength(5)
    expect(VISITOR_COLUMNS.some(column => column.priority === 2)).toBe(false)
    for (const header of Array.from(region().querySelectorAll('thead th'))) {
      expect(header).not.toHaveClass('hidden')
    }
    for (const filter of [gcFilter(), dateFilter()]) {
      expect(filter).toHaveClass('hidden', 'desktop-up:inline-flex')
    }
    const tablet = filtersButtons().find(button =>
      within(button).queryByText('Filtros')
    )
    if (!tablet) throw new Error('no "Filtros" icon filter')
    expect(tablet).toHaveClass(
      'hidden',
      'tablet-up:inline-flex',
      'desktop-up:hidden'
    )
    const add = within(region()).getByRole('button', {
      name: /Adicionar visitante/
    })
    for (const before of [gcFilter(), dateFilter(), ...filtersButtons()]) {
      expect(
        before.compareDocumentPosition(add) & Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy()
    }
    expect(add.parentElement?.lastElementChild).toBe(add)

    await user().click(add)
    expect(addModal()).toHaveClass('max-w-140')
  })

  it('C52 "Filtros" opens a panel whose GC and Data choices filter the list', async () => {
    await renderLoaded()
    await waitFor(() => expect(groupRequests()).toHaveLength(1))
    const tablet = filtersButtons().find(button =>
      within(button).queryByText('Filtros')
    )
    if (!tablet) throw new Error('no "Filtros" icon filter')

    await user().click(tablet)
    const panel = within(await screen.findByRole('dialog', { name: 'Filtros' }))
    await user().click(panel.getByRole('combobox', { name: /Data/ }))
    await user().click(screen.getByRole('option', { name: 'Últimos 7 dias' }))

    await waitFor(() => expect(currentSearch().get('first-visit')).toBe('7d'))
    await waitFor(() =>
      expect(lastVisitorQuery().get('firstVisitFrom')).toBe('2026-12-08')
    )
  })

  it('C53 mobile: the TableCardList shows only in mobile-only and the table hides there; icon-only filter; the FAB; full-screen drawer and modal', async () => {
    await renderLoaded()

    const cards = screen.getByRole('list', { name: 'Lista de visitantes' })
    expect(cards).toHaveClass('hidden', 'mobile-only:flex')
    expect(within(cards).getAllByRole('listitem')).toHaveLength(2)
    expect(within(cards).getByText('Visitante Exemplo 01')).toBeInTheDocument()
    const table = screen.getByRole('table', { name: 'Lista de visitantes' })
    expect(table.closest('.mobile-only\\:hidden')).not.toBeNull()

    const iconOnly = filtersButtons().find(
      button => !within(button).queryByText('Filtros')
    )
    if (!iconOnly) throw new Error('no icon-only filter')
    expect(iconOnly).toHaveClass('w-10', 'tablet-up:hidden')

    const fab = screen
      .getAllByRole('button', { name: 'Adicionar visitante' })
      .find(button => !region().contains(button))
    if (!fab) throw new Error('no floating "Adicionar visitante"')
    expect(fab).toHaveAttribute('data-slot', 'fab')
    expect(fab).toHaveClass('tablet-up:hidden')
    expect(fab).not.toHaveTextContent('Adicionar visitante')
    expect(region()).not.toContainElement(fab)

    await user().click(
      within(cards).getByRole('button', {
        name: 'Visitante Exemplo 01'
      })
    )
    expect(currentSearch().get('detail')).toBe('vis-01')
    expect(await openDrawer()).toHaveClass('mobile-only:inset-0')
    await user().click(screen.getByRole('button', { name: 'Fechar' }))
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    )

    await user().click(fab)
    expect(currentSearch().get('modal')).toBe('add-visitor')
    expect(addModal()).toHaveClass('mobile-only:h-full')
  })
})

describe('VisitorsPage — a page past the end', () => {
  it('moves to the last page that has visitors', async () => {
    setUrl('/people?tab=visitors&page=9')
    visitorsRoute = url =>
      url.searchParams.get('page') === '6'
        ? listOf([visitor(51)], 60, 6)
        : listOf([], 60, 9)
    await renderLoaded('Visitante Exemplo 51')

    expect(currentSearch().get('page')).toBe('6')
  })
})

describe('VisitorsPage — a new visitor saved after "Cancelar"', () => {
  const cancelWhileSaving = async () => {
    const answer = deferred()
    createRoute = () => answer.promise
    setUrl('/people?tab=visitors&modal=add-visitor')
    const view = render(<VisitorsPage />)
    await findInTable('Visitante Exemplo 01')
    const modal = within(
      screen.getByRole('dialog', { name: 'Adicionar visitante' })
    )
    await user().type(
      modal.getByRole('textbox', { name: 'Nome' }),
      'Visitante Exemplo 99'
    )
    await user().type(
      modal.getByRole('textbox', { name: 'Telefone' }),
      '11980000099'
    )
    await user().tab()
    await user().click(
      modal.getByRole('button', { name: 'Cadastrar visitante' })
    )
    await modal.findByRole('button', { name: 'Cadastrando…' })
    await user().click(modal.getByRole('button', { name: 'Cancelar' }))
    const release = () =>
      act(async () =>
        answer.release(json({ data: fakeVisitorDetail(99) }, 201))
      )
    return { release, view }
  }

  it('never brings back someone who already left the page', async () => {
    const { release, view } = await cancelWhileSaving()
    view.unmount()
    setUrl('/home')
    await release()

    await waitFor(() => expect(toast.success).toHaveBeenCalledTimes(1))
    expect(currentHref()).toBe('/home')
  })

  it('leaves a second modal open and reloads the list', async () => {
    const { release } = await cancelWhileSaving()
    const before = visitorRequests().length
    await user().click(
      within(region()).getByRole('button', { name: /Adicionar visitante/ })
    )
    await release()

    await waitFor(() =>
      expect(visitorRequests().length).toBeGreaterThan(before)
    )
    expect(
      screen.getByRole('dialog', { name: 'Adicionar visitante' })
    ).toBeInTheDocument()
  })
})

describe('VisitorsPage — a slow navigation', () => {
  it('a visitor opened right after typing stays open', async () => {
    await renderLoaded()
    const release = holdNavigation()
    await user().type(searchInput(), 'Exemplo')
    await user().click(inTable().getByText('Visitante Exemplo 01'))
    await act(async () => {
      jest.advanceTimersByTime(300)
    })
    await act(async () => release())

    expect(currentSearch().get('search')).toBe('Exemplo')
    expect(currentSearch().get('detail')).toBe('vis-01')
  })
})
