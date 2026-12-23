import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { VisitorDetail, VisitorGroup } from '~/types/visitors'
import { VisitorDrawer, type VisitorDrawerList } from './VisitorDrawer'

jest.mock('@church/ui/molecules/Toast', () => ({
  ...jest.requireActual('@church/ui/molecules/Toast'),
  toast: { success: jest.fn(), error: jest.fn() }
}))

import { toast } from '@church/ui/molecules/Toast'
import { fakeVisitorDetail, jsonResponse, pad } from '~/test/visitors'

// why: Tuesday, 15 December 2026, 12:00 in São Paulo.
const NOW = new Date('2026-12-15T15:00:00Z')

const GROUPS: VisitorGroup[] = [
  { id: 'gc-1', nome: 'GC Exemplo 1', rede: 'Rede Exemplo' },
  { id: 'gc-2', nome: 'GC Exemplo 2', rede: null }
]

type Route = (
  url: URL,
  init: RequestInit | undefined
) => Response | Promise<Response>

let detailRoute: Route
let patchRoute: Route
let fetchSpy: jest.SpyInstance

const requestUrl = (input: RequestInfo | URL) =>
  new URL(String(input), 'http://localhost')

const methodOf = (init: RequestInit | undefined) => init?.method ?? 'GET'

const callsTo = (method: string, pathname: string) =>
  fetchSpy.mock.calls.filter(
    ([input, init]) =>
      methodOf(init) === method && requestUrl(input).pathname === pathname
  )

/** A response held until the test lets it go. */
function deferred() {
  let release: (response: Response) => void = () => {}
  const promise = new Promise<Response>(resolve => {
    release = resolve
  })
  return { promise, release }
}

beforeEach(() => {
  jest.useFakeTimers({ now: NOW, advanceTimers: true })
  jest.clearAllMocks()
  detailRoute = url =>
    jsonResponse({
      data: fakeVisitorDetail(Number(url.pathname.split('-').at(-1)))
    })
  patchRoute = (_url, init) =>
    jsonResponse({
      data: {
        ...fakeVisitorDetail(7),
        ...(typeof init?.body === 'string' ? JSON.parse(init.body) : {})
      }
    })
  fetchSpy = jest
    .spyOn(global, 'fetch')
    .mockImplementation(async (input, init) => {
      const url = requestUrl(input)
      if (url.pathname === '/api/groups') return jsonResponse({ data: GROUPS })
      if (url.pathname.startsWith('/api/visitors/'))
        return methodOf(init) === 'PATCH'
          ? patchRoute(url, init)
          : detailRoute(url, init)
      throw new Error(`unexpected request ${url.pathname}`)
    })
})

afterEach(() => {
  fetchSpy.mockRestore()
  jest.useRealTimers()
})

const user = () =>
  userEvent.setup({ advanceTimers: ms => jest.advanceTimersByTime(ms) })

const PAGE_2: VisitorDrawerList = {
  ids: Array.from({ length: 10 }, (_, i) => `vis-${pad(i + 11)}`),
  page: 2,
  pageSize: 10,
  total: 60
}

const drawer = () => screen.getByRole('dialog')

const renderDrawer = async (
  props: Partial<Parameters<typeof VisitorDrawer>[0]> = {},
  name = 'Visitante Exemplo 07'
) => {
  const view = render(
    <VisitorDrawer
      mode="view"
      onClose={jest.fn()}
      onStep={jest.fn()}
      visitorId="vis-07"
      {...props}
    />
  )
  await within(drawer()).findByText(name)
  return view
}

const withDetail = (detail: VisitorDetail) => {
  detailRoute = () => jsonResponse({ data: detail })
}

/** The value a KeyValue pair shows for its label. */
const valueOf = (label: string) =>
  within(drawer()).getByText(label, { selector: 'dt' }).nextElementSibling
    ?.textContent

const sectionOf = (name: string) =>
  within(drawer()).getByRole('region', { name })

const startEditing = async () => {
  await user().click(within(drawer()).getByRole('button', { name: 'Editar' }))
  await screen.findByRole('dialog', { name: 'Editar visitante' })
  await waitFor(() =>
    expect(screen.getByRole('textbox', { name: 'Nome' })).toHaveValue(
      'Visitante Exemplo 07'
    )
  )
}

const follows = (first: Element, second: Element) =>
  Boolean(
    first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING
  )

describe('VisitorDrawer shell', () => {
  it('reads "Detalhes do visitante" in view mode', () => {
    render(<VisitorDrawer mode="view" onClose={jest.fn()} visitorId="vis-07" />)

    expect(
      screen.getByRole('dialog', { name: 'Detalhes do visitante' })
    ).toBeInTheDocument()
  })

  it('reads "Editar visitante" in edit mode', () => {
    render(<VisitorDrawer mode="edit" onClose={jest.fn()} visitorId="vis-07" />)

    expect(
      screen.getByRole('dialog', { name: 'Editar visitante' })
    ).toBeInTheDocument()
  })

  it('stays closed without a visitor', () => {
    render(<VisitorDrawer mode="view" onClose={jest.fn()} visitorId={null} />)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('asks to close on Fechar', async () => {
    const onClose = jest.fn()
    render(<VisitorDrawer mode="view" onClose={onClose} visitorId="vis-07" />)

    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }))

    expect(onClose).toHaveBeenCalled()
  })
})

describe('VisitorDrawer — detail (S3)', () => {
  it('C20 the header shows ‹ ›, "Detalhes do visitante", "17 de 60" for the 7th of page 2, then Editar and Fechar', async () => {
    await renderDrawer(
      { list: PAGE_2, visitorId: 'vis-17' },
      'Visitante Exemplo 17'
    )

    const panel = within(drawer())
    const previous = panel.getByRole('button', { name: 'Visitante anterior' })
    const next = panel.getByRole('button', { name: 'Próximo visitante' })
    const title = panel.getByRole('heading', { name: 'Detalhes do visitante' })
    const position = panel.getByText('17 de 60')
    const edit = panel.getByRole('button', { name: 'Editar' })
    const close = panel.getByRole('button', { name: 'Fechar' })

    expect(within(previous).getByText('chevron_left')).toBeInTheDocument()
    expect(within(next).getByText('chevron_right')).toBeInTheDocument()
    expect(previous).toBeEnabled()
    expect(next).toBeEnabled()
    const ordered = [previous, next, title, position, edit, close]
    for (const [index, element] of ordered.slice(1).entries()) {
      const before = ordered[index]
      if (!before) throw new Error('missing element')
      expect(follows(before, element)).toBe(true)
    }
  })

  it('C20 ‹ and › ask the list for the neighbour', async () => {
    const onStep = jest.fn()
    await renderDrawer(
      { list: PAGE_2, onStep, visitorId: 'vis-17' },
      'Visitante Exemplo 17'
    )

    await user().click(
      screen.getByRole('button', { name: 'Próximo visitante' })
    )
    await user().click(
      screen.getByRole('button', { name: 'Visitante anterior' })
    )

    expect(onStep.mock.calls).toEqual([[1], [-1]])
  })

  it('C22 the identity shows the name, the initials and "Novo" when novo is true', async () => {
    await renderDrawer()

    const panel = within(drawer())
    expect(panel.getByText('Visitante Exemplo 07')).toBeInTheDocument()
    expect(panel.getByText('V0')).toBeInTheDocument()
    expect(panel.getByText('Novo')).toBeInTheDocument()
  })

  it('C22 without novo there is no "Novo"', async () => {
    withDetail(fakeVisitorDetail(7, { novo: false }))
    await renderDrawer()

    expect(within(drawer()).queryByText('Novo')).not.toBeInTheDocument()
  })

  it('C22 the place reads "Bairro Exemplo · Cidade Exemplo", or only the part that exists', async () => {
    const { unmount } = await renderDrawer()
    expect(
      within(drawer()).getByText('Bairro Exemplo · Cidade Exemplo')
    ).toBeInTheDocument()
    unmount()

    withDetail(fakeVisitorDetail(7, { cidade: null }))
    const second = await renderDrawer()
    expect(within(drawer()).getByText(/^Bairro Exemplo$/)).toBeInTheDocument()
    expect(within(drawer()).queryByText(/·/)).not.toBeInTheDocument()
    second.unmount()

    withDetail(fakeVisitorDetail(7, { bairro: null }))
    await renderDrawer()
    expect(within(drawer()).getByText(/^Cidade Exemplo$/)).toBeInTheDocument()
  })

  it('C22 the WhatsApp link opens whatsappUrl in a new tab, and leaves when it is null', async () => {
    const { unmount } = await renderDrawer()

    const link = within(drawer()).getByRole('link', { name: /WhatsApp/ })
    expect(link).toHaveAttribute('href', 'https://wa.me/5511980000007')
    expect(link).toHaveAttribute('target', '_blank')
    unmount()

    withDetail(fakeVisitorDetail(7, { whatsappUrl: null }))
    await renderDrawer()
    expect(
      within(drawer()).queryByRole('link', { name: /WhatsApp/ })
    ).not.toBeInTheDocument()
  })

  it('C23 the attributes show first visit, visits, "Registro pelo App" and the GC name', async () => {
    withDetail(fakeVisitorDetail(7, { totalVisitas: 4 }))
    await renderDrawer()

    expect(valueOf('Primeira visita')).toBe('13/12/2026')
    expect(valueOf('Visitas')).toBe('4')
    expect(valueOf('Chegou por')).toBe('Registro pelo App')
    expect(valueOf('GC de interesse')).toBe('GC Exemplo 1')
  })

  it('C23 a painel visitor without GC reads "Sem registro" and "Sem GC"', async () => {
    withDetail(
      fakeVisitorDetail(7, { origem: 'painel', grupoCrescimento: null })
    )
    await renderDrawer()

    expect(valueOf('Chegou por')).toBe('Sem registro')
    expect(valueOf('GC de interesse')).toBe('Sem GC')
    expect(within(drawer()).getByText('Sem GC')).toHaveClass('text-secondary')
  })

  it('C24 "Histórico de visitas" shows the count and Data, Onde, Registrado por; Onde names gc, culto and app', async () => {
    await renderDrawer()

    const history = sectionOf('Histórico de visitas')
    expect(within(history).getByText('3')).toBeInTheDocument()
    const table = within(history).getByRole('table')
    expect(
      Array.from(table.querySelectorAll('thead th')).map(th => th.textContent)
    ).toEqual(['Data', 'Onde', 'Registrado por'])
    const places = Array.from(table.querySelectorAll('tbody tr')).map(
      row => row.querySelectorAll('td')[1]?.textContent
    )
    expect(places).toEqual(['GC Exemplo 1', 'Culto', 'Registrada pelo App'])
  })

  it('C24 "Recolher" hides the history table and a new click shows it', async () => {
    await renderDrawer()
    const history = sectionOf('Histórico de visitas')

    await user().click(
      within(history).getByRole('button', { name: 'Recolher' })
    )
    expect(within(history).queryByRole('table')).not.toBeInTheDocument()

    await user().click(
      within(history).getByRole('button', { name: 'Expandir' })
    )
    expect(within(history).getByRole('table')).toBeInTheDocument()
  })

  it('C25 "Observações" reads 0 and "Sem observações."; "Arquivos" 0 and "Nenhum arquivo anexado."', async () => {
    await renderDrawer()

    const notes = sectionOf('Observações')
    const files = sectionOf('Arquivos')
    expect(within(notes).getByText('0')).toBeInTheDocument()
    expect(within(notes).getByText('Sem observações.')).toBeInTheDocument()
    expect(within(files).getByText('0')).toBeInTheDocument()
    expect(
      within(files).getByText('Nenhum arquivo anexado.')
    ).toBeInTheDocument()
  })

  it('C61 while the detail is pending the body has a loading status', async () => {
    detailRoute = () => new Promise<Response>(() => {})
    render(<VisitorDrawer mode="view" onClose={jest.fn()} visitorId="vis-07" />)

    const body = within(drawer()).getByRole('group', { name: 'Conteúdo' })
    expect(
      within(body).getByRole('status', { name: 'Carregando visitante…' })
    ).toBeInTheDocument()
    await waitFor(() =>
      expect(callsTo('GET', '/api/visitors/vis-07')).toHaveLength(1)
    )
  })

  it('C61 a 500 shows "Não foi possível carregar o visitante."; "Tentar de novo" asks only the detail again', async () => {
    detailRoute = () => jsonResponse({ message: 'Falha de exemplo' }, 500)
    render(<VisitorDrawer mode="view" onClose={jest.fn()} visitorId="vis-07" />)

    const body = within(drawer()).getByRole('group', { name: 'Conteúdo' })
    expect(
      await within(body).findByText('Não foi possível carregar o visitante.')
    ).toBeInTheDocument()
    expect(toast.error).not.toHaveBeenCalled()

    withDetail(fakeVisitorDetail(7))
    await user().click(
      within(body).getByRole('button', { name: 'Tentar de novo' })
    )

    await within(drawer()).findByText('Visitante Exemplo 07')
    expect(callsTo('GET', '/api/visitors/vis-07')).toHaveLength(2)
    expect(fetchSpy).toHaveBeenCalledTimes(2)
  })
})

describe('VisitorDrawer — edit (S6)', () => {
  it('C46 "Editar" swaps the content for the form: "Editar visitante", no ‹ › nor position, Contato and Visita with the current values', async () => {
    await renderDrawer(
      { list: PAGE_2, visitorId: 'vis-17' },
      'Visitante Exemplo 17'
    )

    await user().click(within(drawer()).getByRole('button', { name: 'Editar' }))

    const panel = within(
      await screen.findByRole('dialog', { name: 'Editar visitante' })
    )
    expect(screen.getAllByRole('dialog')).toHaveLength(1)
    expect(
      panel.queryByRole('button', { name: 'Visitante anterior' })
    ).not.toBeInTheDocument()
    expect(
      panel.queryByRole('button', { name: 'Próximo visitante' })
    ).not.toBeInTheDocument()
    expect(panel.queryByText('17 de 60')).not.toBeInTheDocument()

    const contact = within(panel.getByRole('group', { name: 'Contato' }))
    const visit = within(panel.getByRole('group', { name: 'Visita' }))
    await waitFor(() =>
      expect(contact.getByRole('textbox', { name: 'Nome' })).toHaveValue(
        'Visitante Exemplo 17'
      )
    )
    expect(contact.getByRole('textbox', { name: 'Telefone' })).toHaveValue(
      '(11) 98000-0017'
    )
    expect(contact.getByRole('textbox', { name: /E-mail/ })).toHaveValue(
      'visitante17@example.test'
    )
    expect(contact.getByRole('textbox', { name: /Bairro/ })).toHaveValue(
      'Bairro Exemplo'
    )
    expect(visit.getByRole('textbox', { name: 'Primeira visita' })).toHaveValue(
      '13/12/2026'
    )
    await waitFor(() =>
      expect(visit.getByRole('combobox', { name: /GC/ })).toHaveTextContent(
        'GC Exemplo 1'
      )
    )
  })

  it('C47 the edit labels carry no "*"; empty fields give the C34 messages and no PATCH', async () => {
    await renderDrawer()
    await startEditing()
    const panel = within(drawer())

    const labels = Array.from(drawer().querySelectorAll('label')).map(
      label => label.textContent
    )
    expect(labels).toEqual(
      expect.arrayContaining(['Nome', 'Telefone', 'Primeira visita', 'GC'])
    )
    expect(labels.join('')).not.toContain('*')

    await user().clear(panel.getByRole('textbox', { name: 'Nome' }))
    await user().clear(panel.getByRole('textbox', { name: 'Telefone' }))
    await user().clear(panel.getByRole('textbox', { name: 'Primeira visita' }))
    await user().tab()
    await user().click(panel.getByRole('button', { name: 'Salvar alterações' }))

    expect(await panel.findByText('Informe o nome.')).toBeInTheDocument()
    expect(panel.getByText('Informe DDD e número.')).toBeInTheDocument()
    expect(
      panel.getByText('Informe a data da primeira visita.')
    ).toBeInTheDocument()
    expect(callsTo('PATCH', '/api/visitors/vis-07')).toHaveLength(0)
  })

  it('C47 a future first visit gives the C35 message and no PATCH', async () => {
    await renderDrawer()
    await startEditing()
    const panel = within(drawer())
    const date = panel.getByRole('textbox', { name: 'Primeira visita' })

    await user().clear(date)
    await user().type(date, '16122026')
    await user().tab()
    await user().click(panel.getByRole('button', { name: 'Salvar alterações' }))

    expect(
      await panel.findByText('A primeira visita não pode ser no futuro.')
    ).toBeInTheDocument()
    expect(callsTo('PATCH', '/api/visitors/vis-07')).toHaveLength(0)
  })

  it('C48 the footer has "Cancelar" then "Salvar alterações", which is blocked while the PATCH is pending', async () => {
    const pending = deferred()
    patchRoute = () => pending.promise
    await renderDrawer()
    await startEditing()
    const panel = within(drawer())

    const cancel = panel.getByRole('button', { name: 'Cancelar' })
    const save = panel.getByRole('button', { name: 'Salvar alterações' })
    expect(follows(cancel, save)).toBe(true)
    expect(save).toBeEnabled()

    await user().click(save)

    await waitFor(() => expect(save).toBeDisabled())
    expect(callsTo('PATCH', '/api/visitors/vis-07')).toHaveLength(1)
    await user().click(save)
    expect(callsTo('PATCH', '/api/visitors/vis-07')).toHaveLength(1)
    await act(async () =>
      pending.release(jsonResponse({ data: fakeVisitorDetail(7) }))
    )
  })

  it('C48 the PATCH sends the contract body', async () => {
    await renderDrawer()
    await startEditing()
    const name = screen.getByRole('textbox', { name: 'Nome' })

    await user().clear(name)
    await user().type(name, 'Visitante Exemplo Editado')
    await user().click(
      screen.getByRole('button', { name: 'Salvar alterações' })
    )

    await waitFor(() =>
      expect(callsTo('PATCH', '/api/visitors/vis-07')).toHaveLength(1)
    )
    const [, init] = callsTo('PATCH', '/api/visitors/vis-07')[0] ?? []
    expect(JSON.parse(init.body)).toEqual({
      nome: 'Visitante Exemplo Editado',
      telefone: '11980000007',
      email: 'visitante07@example.test',
      bairro: 'Bairro Exemplo',
      primeiraVisita: '2026-12-13',
      idGc: 'gc-1',
      aceitarDuplicata: false
    })
  })

  it('C50 a PATCH 500 keeps the edit with the typed values and the apiFetch error toast', async () => {
    patchRoute = () => jsonResponse({ message: 'Falha de exemplo' }, 500)
    await renderDrawer()
    await startEditing()
    const name = screen.getByRole('textbox', { name: 'Nome' })

    await user().clear(name)
    await user().type(name, 'Visitante Exemplo Editado')
    await user().click(
      screen.getByRole('button', { name: 'Salvar alterações' })
    )

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Algo deu errado. Tente novamente em instantes.'
        })
      )
    )
    expect(
      screen.getByRole('dialog', { name: 'Editar visitante' })
    ).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Nome' })).toHaveValue(
      'Visitante Exemplo Editado'
    )
    expect(
      screen.getByRole('button', { name: 'Salvar alterações' })
    ).toBeEnabled()
    expect(toast.success).not.toHaveBeenCalled()
  })

  it('C51 "Cancelar" without a change goes back to reading, with no dialog', async () => {
    await renderDrawer()
    await startEditing()

    await user().click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(
      await screen.findByRole('dialog', { name: 'Detalhes do visitante' })
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('dialog', { name: 'Descartar alterações?' })
    ).not.toBeInTheDocument()
  })

  it('C51 with a change, "Descartar alterações?" offers "Continuar editando", which keeps the edit, and "Descartar", which restores the reading', async () => {
    await renderDrawer()
    await startEditing()
    const name = screen.getByRole('textbox', { name: 'Nome' })
    await user().clear(name)
    await user().type(name, 'Visitante Exemplo Editado')

    await user().click(screen.getByRole('button', { name: 'Cancelar' }))
    const confirm = within(
      await screen.findByRole('dialog', { name: 'Descartar alterações?' })
    )
    expect(
      confirm.getByRole('button', { name: 'Continuar editando' })
    ).toBeInTheDocument()
    expect(
      confirm.getByRole('button', { name: 'Descartar' })
    ).toBeInTheDocument()

    await user().click(
      confirm.getByRole('button', { name: 'Continuar editando' })
    )
    expect(
      screen.queryByRole('dialog', { name: 'Descartar alterações?' })
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('dialog', { name: 'Editar visitante' })
    ).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Nome' })).toHaveValue(
      'Visitante Exemplo Editado'
    )

    await user().click(screen.getByRole('button', { name: 'Cancelar' }))
    await user().click(
      within(
        await screen.findByRole('dialog', { name: 'Descartar alterações?' })
      ).getByRole('button', { name: 'Descartar' })
    )

    const reading = within(
      await screen.findByRole('dialog', { name: 'Detalhes do visitante' })
    )
    expect(reading.getByText('Visitante Exemplo 07')).toBeInTheDocument()
    expect(
      reading.queryByText('Visitante Exemplo Editado')
    ).not.toBeInTheDocument()
    expect(callsTo('PATCH', '/api/visitors/vis-07')).toHaveLength(0)
  })
})

describe('a save answered after the drawer moved on', () => {
  const reopenOn = async (patch: Response) => {
    const held = deferred()
    patchRoute = () => held.promise
    const props = {
      mode: 'view' as const,
      onClose: jest.fn(),
      onNotFound: jest.fn(),
      onSaved: jest.fn()
    }
    const { rerender } = render(<VisitorDrawer {...props} visitorId="vis-07" />)
    await within(drawer()).findByText('Visitante Exemplo 07')
    await startEditing()
    await user().click(
      screen.getByRole('button', { name: 'Salvar alterações' })
    )
    await waitFor(() =>
      expect(callsTo('PATCH', '/api/visitors/vis-07')).toHaveLength(1)
    )
    rerender(<VisitorDrawer {...props} visitorId={null} />)
    rerender(<VisitorDrawer {...props} visitorId="vis-08" />)
    await within(drawer()).findByText('Visitante Exemplo 08')
    await act(async () => held.release(patch))
    return props
  }

  it('keeps the visitor now open, and still toasts and reloads the list', async () => {
    const { onSaved } = await reopenOn(
      jsonResponse({ data: fakeVisitorDetail(7) })
    )
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1))
    expect(toast.success).toHaveBeenCalledWith({ title: 'Alterações salvas.' })
    expect(
      within(drawer()).getByText('Visitante Exemplo 08')
    ).toBeInTheDocument()
    expect(within(drawer()).queryByText('Visitante Exemplo 07')).toBeNull()

    patchRoute = () => jsonResponse({ data: fakeVisitorDetail(8) })
    await user().click(within(drawer()).getByRole('button', { name: 'Editar' }))
    expect(screen.getByRole('textbox', { name: 'Nome' })).toHaveValue(
      'Visitante Exemplo 08'
    )
    await user().click(
      screen.getByRole('button', { name: 'Salvar alterações' })
    )
    await waitFor(() =>
      expect(callsTo('PATCH', '/api/visitors/vis-08')).toHaveLength(1)
    )
  })

  it('a 204 for the previous visitor does not close the one now open', async () => {
    const { onNotFound, onSaved } = await reopenOn(
      new Response(null, { status: 204 })
    )
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1))
    expect(onNotFound).not.toHaveBeenCalled()
    expect(toast.success).not.toHaveBeenCalled()
  })
})

it('an impossible first visit blocks the save and says why', async () => {
  await renderDrawer()
  await startEditing()
  const date = screen.getByRole('textbox', { name: 'Primeira visita' })
  await user().clear(date)
  await user().type(date, '31022026')
  await user().click(screen.getByRole('button', { name: 'Salvar alterações' }))
  expect(await screen.findByText('Data inválida.')).toBeInTheDocument()
  expect(callsTo('PATCH', '/api/visitors/vis-07')).toHaveLength(0)
})

describe('VisitorDrawer — a GC that is no longer active', () => {
  const groupField = () => screen.getByRole('combobox', { name: /GC/ })
  const saveEdit = () =>
    user().click(screen.getByRole('button', { name: 'Salvar alterações' }))
  const patches = () => callsTo('PATCH', '/api/visitors/vis-07')

  beforeEach(async () => {
    withDetail(
      fakeVisitorDetail(7, {
        grupoCrescimento: { id: 'gc-9', nome: 'GC Encerrado 9', rede: null }
      })
    )
    await renderDrawer()
    await startEditing()
    await user().click(groupField())
    await screen.findByRole('option', { name: /GC Exemplo 1/ })
    await user().click(groupField())
  })

  it('the edit shows the GC of the visitor, not "Sem GC"', () => {
    expect(groupField()).toHaveTextContent('GC Encerrado 9')
  })

  it.each([
    ['GC Exemplo 1', 'gc-1'],
    ['Sem GC', null]
  ])('saves only after it changes, here to "%s"', async (name, idGc) => {
    await saveEdit()
    expect(
      await screen.findByText('GC inexistente ou inativo')
    ).toBeInTheDocument()
    expect(patches()).toHaveLength(0)

    await user().click(groupField())
    await user().click(
      await screen.findByRole('option', { name: new RegExp(name) })
    )
    await saveEdit()

    await waitFor(() => expect(patches()).toHaveLength(1))
    expect(JSON.parse(String(patches()[0]?.[1]?.body))).toMatchObject({ idGc })
  })
})
