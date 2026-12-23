import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { VisitorDuplicate, VisitorGroup } from '~/types/visitors'
import { AddVisitorModal } from './AddVisitorModal'

jest.mock('@church/ui/molecules/Toast', () => ({
  ...jest.requireActual('@church/ui/molecules/Toast'),
  toast: { success: jest.fn(), error: jest.fn() }
}))

import { toast } from '@church/ui/molecules/Toast'
import { fakeDuplicate, fakeVisitorDetail, jsonResponse } from '~/test/visitors'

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

let createRoute: Route
let duplicatesRoute: Route
let fetchSpy: jest.SpyInstance

const requestUrl = (input: RequestInfo | URL) =>
  new URL(String(input), 'http://localhost')

const methodOf = (init: RequestInit | undefined) => init?.method ?? 'GET'

const posts = () =>
  fetchSpy.mock.calls.filter(
    ([input, init]) =>
      methodOf(init) === 'POST' &&
      requestUrl(input).pathname === '/api/visitors'
  )

const postedBody = (index = 0) => {
  const [, init] = posts()[index] ?? []
  return JSON.parse(init.body)
}

const duplicateChecks = () =>
  fetchSpy.mock.calls
    .map(([input]) => requestUrl(input))
    .filter(url => url.pathname === '/api/visitors/duplicates')

/** A response held until the test lets it go. */
function deferred() {
  let release: (response: Response) => void = () => {}
  const promise = new Promise<Response>(resolve => {
    release = resolve
  })
  return { promise, release }
}

const conflict = (duplicata: VisitorDuplicate) =>
  jsonResponse(
    {
      error: 'PossivelDuplicataException',
      message: 'Já existe um cadastro com este telefone ou e-mail.',
      duplicata
    },
    409
  )

beforeAll(() => {
  // why: `motion` and the Select read matchMedia, which jsdom lacks.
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
  createRoute = () =>
    jsonResponse({ data: fakeVisitorDetail(99, { origem: 'painel' }) }, 201)
  duplicatesRoute = () => new Response(null, { status: 204 })
  fetchSpy = jest
    .spyOn(global, 'fetch')
    .mockImplementation(async (input, init) => {
      const url = requestUrl(input)
      if (url.pathname === '/api/groups') return jsonResponse({ data: GROUPS })
      if (url.pathname === '/api/visitors/duplicates')
        return duplicatesRoute(url, init)
      if (url.pathname === '/api/visitors' && methodOf(init) === 'POST')
        return createRoute(url, init)
      throw new Error(`unexpected request ${url.pathname}`)
    })
})

afterEach(() => {
  fetchSpy.mockRestore()
  jest.useRealTimers()
})

const user = () =>
  userEvent.setup({ advanceTimers: ms => jest.advanceTimersByTime(ms) })

const props = {
  onClose: jest.fn(),
  onCreated: jest.fn(),
  onOpenVisitor: jest.fn()
}

const renderModal = () => render(<AddVisitorModal {...props} />)

const modal = () => screen.getByRole('dialog', { name: 'Adicionar visitante' })
const field = (name: string | RegExp) =>
  within(modal()).getByRole('textbox', { name })
const submitButton = () =>
  within(modal()).getByRole('button', {
    name: /^(Cadastrar visitante|Cadastrando…)$/
  })

const fillValid = async (phone = '11980000099') => {
  await user().type(field('Nome'), 'Visitante Exemplo 99')
  await user().type(field('Telefone'), phone)
  await user().tab()
}

const duplicateAlert = () =>
  within(modal()).findByRole('status', {
    name: (_name, element) =>
      element.textContent?.includes('Já existe') ?? false
  })

const textOf = (alert: HTMLElement) =>
  alert.querySelector('p')?.textContent?.replace(/^Atenção: /, '')

const follows = (first: Element, second: Element) =>
  Boolean(
    first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING
  )

describe('AddVisitorModal — form (S4)', () => {
  it('C30 the fields come in order with their labels, placeholders, "Opcional" and only the DS date hint; the footer reads Cancelar then Cadastrar visitante', async () => {
    renderModal()
    const form = within(modal()).getByRole('form', {
      name: 'Dados do visitante'
    })

    const labels = Array.from(form.querySelectorAll('label'))
    expect(labels.map(label => label.textContent)).toEqual([
      'Nome',
      'Telefone',
      'E-mail',
      'Bairro',
      'Primeira visita',
      'GC'
    ])
    const optional = labels.map(
      label => label.parentElement?.textContent?.includes('Opcional') ?? false
    )
    expect(optional).toEqual([false, false, true, true, false, true])

    expect(field('Nome')).toHaveAttribute('placeholder', 'Nome e sobrenome')
    expect(field('Telefone')).toHaveAttribute('placeholder', '(51) 99999-9999')
    expect(field(/E-mail/)).toHaveAttribute('placeholder', 'nome@email.com')
    expect(field(/Bairro/)).toHaveAttribute('placeholder', 'Ex.: Centro')
    expect(field('Primeira visita')).toHaveAccessibleDescription(
      'Use dia, mês e ano.'
    )
    expect(
      within(modal()).getByRole('combobox', { name: /GC/ })
    ).toHaveTextContent(/^Sem GC$/)

    const cancel = within(modal()).getByRole('button', { name: 'Cancelar' })
    const submit = submitButton()
    expect(submit).toHaveTextContent('Cadastrar visitante')
    expect(follows(cancel, submit)).toBe(true)
    await waitFor(() =>
      expect(fetchSpy).toHaveBeenCalledWith('/api/groups', expect.anything())
    )
  })

  it('C31 no label of the modal has "*", and Nome, Telefone and Primeira visita stay aria-required', async () => {
    renderModal()

    const form = within(modal()).getByRole('form', {
      name: 'Dados do visitante'
    })
    for (const label of Array.from(form.querySelectorAll('label'))) {
      expect(label.parentElement?.textContent).not.toContain('*')
    }
    expect(modal()).not.toHaveTextContent('*')
    for (const name of ['Nome', 'Telefone', 'Primeira visita']) {
      expect(field(name)).toHaveAttribute('aria-required', 'true')
    }
    await waitFor(() => expect(fetchSpy).toHaveBeenCalled())
  })

  it('C32 at 2026-12-15T02:30:00Z (still the 14th in São Paulo) Primeira visita opens on 14/12/2026', async () => {
    jest.setSystemTime(new Date('2026-12-15T02:30:00Z'))
    renderModal()

    expect(field('Primeira visita')).toHaveValue('14/12/2026')
    await waitFor(() => expect(fetchSpy).toHaveBeenCalled())
  })

  it('C33 the GC select lists "Sem GC" first, then the /api/groups GCs with their network as description', async () => {
    renderModal()
    await waitFor(() =>
      expect(fetchSpy).toHaveBeenCalledWith('/api/groups', expect.anything())
    )

    await user().click(within(modal()).getByRole('combobox', { name: /GC/ }))

    const options = within(screen.getByRole('listbox')).getAllByRole('option')
    expect(options.map(option => option.textContent)).toEqual([
      'Sem GC',
      'GC Exemplo 1Rede Exemplo',
      'GC Exemplo 2'
    ])
    expect(within(options[1] ?? modal()).getByText('Rede Exemplo')).toHaveClass(
      'text-secondary'
    )
  })

  it('C34 empty Nome, Telefone and Primeira visita show their messages, focus Nome and send no POST; the button was never disabled', async () => {
    renderModal()
    await user().clear(field('Primeira visita'))
    await user().tab()

    expect(submitButton()).not.toHaveAttribute('disabled')
    await user().click(submitButton())

    expect(await screen.findByText('Informe o nome.')).toBeInTheDocument()
    expect(screen.getByText('Informe DDD e número.')).toBeInTheDocument()
    expect(
      screen.getByText('Informe a data da primeira visita.')
    ).toBeInTheDocument()
    await waitFor(() => expect(field('Nome')).toHaveFocus())
    expect(posts()).toHaveLength(0)
  })

  it('C35 a first visit tomorrow shows "A primeira visita não pode ser no futuro." and sends no POST', async () => {
    renderModal()
    await fillValid()
    const date = field('Primeira visita')
    await user().clear(date)
    await user().type(date, '16122026')
    await user().tab()

    await user().click(submitButton())

    expect(
      await screen.findByText('A primeira visita não pode ser no futuro.')
    ).toBeInTheDocument()
    expect(posts()).toHaveLength(0)
  })

  it('C36 with the POST pending the button reads "Cadastrando…" and is blocked; a second click sends no second POST', async () => {
    const pending = deferred()
    createRoute = () => pending.promise
    renderModal()
    await fillValid()

    await user().click(submitButton())

    await waitFor(() =>
      expect(submitButton()).toHaveTextContent('Cadastrando…')
    )
    expect(submitButton()).toBeDisabled()
    await user().click(submitButton())
    expect(posts()).toHaveLength(1)
    expect(postedBody()).toEqual({
      nome: 'Visitante Exemplo 99',
      telefone: '11980000099',
      email: null,
      bairro: null,
      primeiraVisita: '2026-12-15',
      idGc: null,
      aceitarDuplicata: false
    })
    await act(async () =>
      pending.release(jsonResponse({ data: fakeVisitorDetail(99) }, 201))
    )
    await waitFor(() => expect(props.onCreated).toHaveBeenCalledTimes(1))
  })

  it('C38 a POST 500 keeps the modal with the typed values and an error Alert at the top, with no toast', async () => {
    createRoute = () => jsonResponse({ message: 'Falha de exemplo' }, 500)
    renderModal()
    await fillValid()

    await user().click(submitButton())

    const alert = await within(modal()).findByRole('alert')
    expect(alert).toHaveTextContent(
      'Não foi possível cadastrar. Tente de novo.'
    )
    expect(alert).toHaveClass('bg-danger-subtle')
    expect(
      follows(
        alert,
        within(modal()).getByRole('form', { name: 'Dados do visitante' })
      )
    ).toBe(true)
    expect(field('Nome')).toHaveValue('Visitante Exemplo 99')
    expect(field('Telefone')).toHaveValue('11980000099')
    expect(props.onCreated).not.toHaveBeenCalled()
    expect(toast.error).not.toHaveBeenCalled()
    expect(toast.success).not.toHaveBeenCalled()
  })
})

describe('AddVisitorModal — possible duplicate (S5)', () => {
  it('C40 leaving Telefone with 11980000003 asks duplicates?phone=11980000003 and shows the stacked warning at the top with both actions', async () => {
    duplicatesRoute = () => jsonResponse({ data: fakeDuplicate() })
    renderModal()

    await user().type(field('Telefone'), '11980000003')
    await user().tab()

    const alert = await duplicateAlert()
    expect(duplicateChecks().at(-1)?.searchParams.get('phone')).toBe(
      '11980000003'
    )
    expect(textOf(alert)).toBe(
      'Já existe um visitante com este telefone: Visitante Exemplo 03 (GC Exemplo 1, primeira visita 13/12/2026).'
    )
    expect(alert).toHaveClass('bg-attention-subtle', 'max-w-112')
    expect(
      within(alert)
        .getAllByRole('button')
        .map(button => button.textContent)
    ).toEqual(['Abrir cadastro', 'Cadastrar mesmo assim'])
    expect(
      follows(
        alert,
        within(modal()).getByRole('form', { name: 'Dados do visitante' })
      )
    ).toBe(true)
  })

  it('C40 a member found by e-mail reads "membro" and "e-mail", with only the parts that exist', async () => {
    duplicatesRoute = () =>
      jsonResponse({
        data: fakeDuplicate({
          idPessoa: 'pessoa-12',
          nome: 'Membro Exemplo 12',
          tipo: 'membro',
          campo: 'email',
          nomeGrupoCrescimento: null,
          primeiraVisita: null
        })
      })
    renderModal()

    await user().type(field(/E-mail/), 'membro12@example.test')
    await user().tab()

    const alert = await duplicateAlert()
    expect(duplicateChecks().at(-1)?.searchParams.get('email')).toBe(
      'membro12@example.test'
    )
    expect(textOf(alert)).toBe(
      'Já existe um membro com este e-mail: Membro Exemplo 12.'
    )
  })

  it('C40 a visitor without a GC keeps only the first visit in the parentheses', async () => {
    duplicatesRoute = () =>
      jsonResponse({ data: fakeDuplicate({ nomeGrupoCrescimento: null }) })
    renderModal()

    await user().type(field('Telefone'), '11980000003')
    await user().tab()

    expect(textOf(await duplicateAlert())).toBe(
      'Já existe um visitante com este telefone: Visitante Exemplo 03 (primeira visita 13/12/2026).'
    )
  })

  it('C41 with the duplicate alert showing, "Cadastrar visitante" is disabled', async () => {
    duplicatesRoute = () => jsonResponse({ data: fakeDuplicate() })
    renderModal()
    expect(submitButton()).toBeEnabled()

    await user().type(field('Telefone'), '11980000003')
    await user().tab()
    await duplicateAlert()

    expect(submitButton()).toBeDisabled()
  })

  it('C42 "Cadastrar mesmo assim" sends the POST with aceitarDuplicata: true', async () => {
    duplicatesRoute = () => jsonResponse({ data: fakeDuplicate() })
    renderModal()
    await fillValid('11980000003')
    const alert = await duplicateAlert()

    await user().click(
      within(alert).getByRole('button', { name: 'Cadastrar mesmo assim' })
    )

    await waitFor(() => expect(posts()).toHaveLength(1))
    expect(postedBody()).toMatchObject({
      telefone: '11980000003',
      aceitarDuplicata: true
    })
    await waitFor(() => expect(props.onCreated).toHaveBeenCalledTimes(1))
  })

  it('C44 a POST 409 PossivelDuplicataException shows the same alert with its duplicata, and no toast', async () => {
    createRoute = () => conflict(fakeDuplicate())
    renderModal()
    await fillValid()

    await user().click(submitButton())

    const alert = await duplicateAlert()
    expect(textOf(alert)).toBe(
      'Já existe um visitante com este telefone: Visitante Exemplo 03 (GC Exemplo 1, primeira visita 13/12/2026).'
    )
    expect(
      within(alert).getByRole('button', { name: 'Cadastrar mesmo assim' })
    ).toBeInTheDocument()
    expect(props.onCreated).not.toHaveBeenCalled()
    expect(toast.error).not.toHaveBeenCalled()
    expect(within(modal()).queryByRole('alert')).not.toBeInTheDocument()
  })

  it('C45 changing Telefone drops the alert; it only comes back on the next exit with a match', async () => {
    duplicatesRoute = url =>
      url.searchParams.get('phone') === '11980000003'
        ? jsonResponse({ data: fakeDuplicate() })
        : new Response(null, { status: 204 })
    renderModal()
    await user().type(field('Telefone'), '11980000003')
    await user().tab()
    await duplicateAlert()

    await user().type(field('Telefone'), '4')
    expect(
      within(modal()).queryByText(/Já existe um visitante/)
    ).not.toBeInTheDocument()
    await user().tab()
    await waitFor(() =>
      expect(duplicateChecks().at(-1)?.searchParams.get('phone')).toBe(
        '119800000034'
      )
    )
    await act(async () => {
      jest.advanceTimersByTime(50)
    })
    expect(
      within(modal()).queryByText(/Já existe um visitante/)
    ).not.toBeInTheDocument()

    await user().type(field('Telefone'), '{Backspace}')
    await user().tab()

    expect(textOf(await duplicateAlert())).toContain('Visitante Exemplo 03')
  })

  it('C65 a member duplicate keeps "Cadastrar mesmo assim" without "Abrir cadastro"', async () => {
    duplicatesRoute = () =>
      jsonResponse({
        data: fakeDuplicate({
          idPessoa: 'pessoa-12',
          nome: 'Membro Exemplo 12',
          tipo: 'membro',
          nomeGrupoCrescimento: null,
          primeiraVisita: null
        })
      })
    renderModal()

    await user().type(field('Telefone'), '11900000012')
    await user().tab()

    const alert = await duplicateAlert()
    expect(
      within(alert)
        .getAllByRole('button')
        .map(button => button.textContent)
    ).toEqual(['Cadastrar mesmo assim'])
    expect(
      within(alert).queryByRole('button', { name: 'Abrir cadastro' })
    ).not.toBeInTheDocument()
  })
})

describe('AddVisitorModal — a phone match and then the e-mail', () => {
  const matchByPhone = async () => {
    duplicatesRoute = url =>
      url.searchParams.has('phone')
        ? jsonResponse({ data: fakeDuplicate() })
        : new Response(null, { status: 204 })
    renderModal()
    await user().type(field('Telefone'), '11980000003')
    await user().tab()
    await duplicateAlert()
  }

  it('the phone warning comes back when a unique e-mail is left', async () => {
    await matchByPhone()
    await user().type(field(/E-mail/), 'novo@example.test')
    expect(modal()).not.toHaveTextContent('Já existe')

    await user().tab()
    expect(textOf(await duplicateAlert())).toContain('com este telefone')
    expect(submitButton()).toBeDisabled()
  })

  it('it is gone for good once the phone changes to a unique one', async () => {
    await matchByPhone()
    duplicatesRoute = () => new Response(null, { status: 204 })
    const checks = duplicateChecks().length
    await user().clear(field('Telefone'))
    await user().type(field('Telefone'), '11980000099')
    await user().tab()

    await waitFor(() => expect(duplicateChecks()).toHaveLength(checks + 1))
    await act(async () => {})
    expect(submitButton()).toBeEnabled()
    expect(modal()).not.toHaveTextContent('Já existe')
  })
})

it.each(['31/02/2026', '10/1'])(
  'the first visit "%s" blocks the create and says why',
  async typed => {
    renderModal()
    await user().type(field('Nome'), 'Visitante Exemplo 99')
    await user().type(field('Telefone'), '11980000099')
    const date = field(/primeira visita/i)
    await user().clear(date)
    await user().type(date, typed)
    await user().click(submitButton())

    expect(await screen.findByText('Data inválida.')).toBeInTheDocument()
    expect(posts()).toHaveLength(0)
  }
)
