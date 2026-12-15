import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { VisitorGroup, VisitorItem } from '~/types/visitors'
import { VisitorsPage } from './VisitorsPage'

jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  ...jest.requireActual('~/test/navigation').fakeNavigation
}))

jest.mock('@church/ui/molecules/Toast', () => ({
  ...jest.requireActual('@church/ui/molecules/Toast'),
  toast: { success: jest.fn(), error: jest.fn() }
}))

import { toast } from '@church/ui/molecules/Toast'
import { currentHref, currentSearch, setUrl } from '~/test/navigation'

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

let visitorsRoute: Route
let groupsRoute: Route
let fetchSpy: jest.SpyInstance

const requestUrl = (input: RequestInfo | URL) =>
  new URL(String(input), 'http://localhost')

const visitorRequests = () =>
  fetchSpy.mock.calls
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
  fetchSpy = jest.spyOn(global, 'fetch').mockImplementation(async input => {
    const url = requestUrl(input)
    if (url.pathname === '/api/visitors') return visitorsRoute(url)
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

const renderLoaded = async (name = 'Visitante Exemplo 01') => {
  render(<VisitorsPage />)
  await screen.findByText(name)
}

const rowOf = (name: string) => {
  const row = screen.getByText(name).closest('tr')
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

    await user().click(screen.getByText('Visitante Exemplo 02'))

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
    await screen.findByText('Visitante Exemplo 02')
    await act(async () => older.release(listOf([visitor(3)])))

    expect(screen.getByText('Visitante Exemplo 02')).toBeInTheDocument()
    expect(screen.queryByText('Visitante Exemplo 03')).not.toBeInTheDocument()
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

    await screen.findByText('Visitante Exemplo 01')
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
    await renderLoaded()
    await waitFor(() => expect(groupRequests()).toHaveLength(1))

    await typeSearch('Exemplo')
    await waitFor(() =>
      expect(lastVisitorQuery().get('search')).toBe('Exemplo')
    )
    await user().click(gcFilter())
    await user().click(screen.getByRole('menuitem', { name: 'GC Exemplo 1' }))
    await user().click(dateFilter())
    await user().click(screen.getByRole('menuitem', { name: 'Últimos 7 dias' }))
    await screen.findByText('Visitante Exemplo 01')
    await user().click(screen.getByText('Visitante Exemplo 01'))
    await screen.findByRole('dialog', { name: 'Detalhes do visitante' })
    await user().click(screen.getByRole('button', { name: 'Fechar' }))
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    )
    await user().click(
      within(region()).getByRole('button', { name: /Adicionar visitante/ })
    )

    const allowed = [
      'tab',
      'search',
      'group',
      'first-visit',
      'page',
      'detail',
      'modal'
    ]
    const query = currentSearch()
    expect([...query.keys()].every(key => allowed.includes(key))).toBe(true)
    expect(query.get('modal')).toBe('add-visitor')
    for (const [key, value] of query.entries()) {
      if (key === 'search') continue
      expect(value).not.toMatch(/Visitante Exemplo|1198000|@example\.test/)
    }
  })
})
