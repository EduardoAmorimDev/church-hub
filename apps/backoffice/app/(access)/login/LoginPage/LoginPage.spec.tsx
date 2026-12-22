import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { redirect } from 'next/navigation'
import { isRedirectError } from 'next/dist/client/components/redirect-error'
import { toast } from '@church/ui/molecules/Toast'
import { login, type LoginFailure } from '~/app/actions/auth'
import { accessEmail } from '~/lib/accessEmail'
import { inDocumentOrder } from '~/test/order'
import { LoginPage } from './LoginPage'

// why: full replacement — the Server Action runs on the server; its own spec covers it.
jest.mock('~/app/actions/auth', () => ({ login: jest.fn() }))

const mockPush = jest.fn()
jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  useRouter: () => ({ push: mockPush })
}))

const mockSubmitRejected = jest.fn()

// why: in the browser Next takes the redirect from the window's unhandled
// rejections; here the submit's rejection is caught so it can be asserted.
jest.mock('react-hook-form', () => {
  const actual =
    jest.requireActual<typeof import('react-hook-form')>('react-hook-form')
  const useForm: typeof actual.useForm = options => {
    const form = actual.useForm(options)
    return {
      ...form,
      handleSubmit: (onValid, onInvalid) => event =>
        form.handleSubmit(onValid, onInvalid)(event).catch(mockSubmitRejected)
    }
  }
  return { ...actual, useForm }
})

jest.mock('@church/ui/molecules/Toast', () => ({
  ...jest.requireActual('@church/ui/molecules/Toast'),
  toast: { error: jest.fn(), info: jest.fn(), warning: jest.fn() }
}))

const mockLogin = jest.mocked(login)

const EMAIL = 'admin@example.test'
const PASSWORD = 'SenhaFake123'
// why: 19:00 in São Paulo.
const NOW = new Date('2026-12-22T22:00:00Z')
const TIMED_BLOCK: LoginFailure = {
  kind: 'blocked',
  until: '2026-12-22T22:15:00Z',
  waitMs: 15 * 60_000
}
const BLOCKED =
  'Acesso bloqueado por segurança. Tente de novo às 19h15 ou redefina sua senha.'
const WRONG = 'E-mail ou senha incorretos.'

let user: ReturnType<typeof userEvent.setup>

beforeEach(() => {
  jest.clearAllMocks()
  mockLogin.mockReset()
  accessEmail.set('')
  jest.useFakeTimers({ now: NOW })
  user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })
})

afterEach(() => jest.useRealTimers())

const emailField = () => screen.getByLabelText('E-mail')
const passwordField = () => screen.getByLabelText('Senha')
const enterButton = () => screen.getByRole('button', { name: 'Entrar' })

async function submit(email = EMAIL, password = PASSWORD) {
  await user.type(emailField(), email)
  await user.type(passwordField(), password)
  await user.click(enterButton())
}

// why: the DS announces an error as an alert and a warning as a status.
async function refused(failure: LoginFailure, role = 'alert') {
  // why: a real call takes a while, and the wait has to render before it ends.
  mockLogin.mockImplementation(
    () => new Promise(resolve => setTimeout(() => resolve(failure), 50))
  )
  render(<LoginPage />)
  await submit()
  await act(() => jest.advanceTimersByTimeAsync(50))
  return screen.findByRole(role)
}

function expectCleared() {
  expect(passwordField()).toHaveValue('')
  expect(emailField()).toHaveValue(EMAIL)
}

describe('LoginPage — the form', () => {
  it('SI1 shows every element in the order of the design', () => {
    const { container } = render(<LoginPage />)

    expect(container.querySelector('main')).toHaveClass('bg-page')
    const order = [
      screen.getByRole('img', { name: 'Igreja Batista Filadélfia de Canoas' }),
      screen.getByRole('heading', { name: 'Entrar no Painel' }),
      screen.getByText('Painel de Gestão da IBFC'),
      emailField(),
      passwordField(),
      enterButton(),
      screen.getByRole('button', { name: 'Esqueci minha senha' })
    ]
    expect(inDocumentOrder(order)).toBe(true)
    expect(emailField()).toHaveAttribute('placeholder', 'nome@ibfc.org.br')
    expect(passwordField()).toHaveAttribute('placeholder', 'Sua senha')
    expect(passwordField()).toHaveAttribute('type', 'password')
    expect(screen.queryByText('Lembrar de mim')).toBeNull()
    expect(screen.queryByRole('checkbox')).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('SI3 an empty form shows both errors and sends nothing', async () => {
    render(<LoginPage />)

    await user.click(enterButton())

    expect(await screen.findByText('E-mail obrigatório')).toBeInTheDocument()
    expect(screen.getByText('Senha obrigatória')).toBeInTheDocument()
    await user.click(emailField())
    await waitFor(() =>
      expect(screen.queryByText('E-mail obrigatório')).toBeNull()
    )
    expect(mockLogin).not.toHaveBeenCalled()
  })

  it('SI3 an invalid e-mail shows its error and sends nothing', async () => {
    render(<LoginPage />)

    await submit('admin@')

    expect(await screen.findByText('E-mail inválido')).toBeInTheDocument()
    expect(mockLogin).not.toHaveBeenCalled()
  })

  it.each(['senhafake1', 'fraca', ' '])(
    'SI3 sends "%s" as typed: the backend checks the password',
    async password => {
      mockLogin.mockResolvedValue({ kind: 'unavailable' })
      render(<LoginPage from="/members" />)

      await submit(EMAIL, password)

      await waitFor(() =>
        expect(mockLogin).toHaveBeenCalledWith({
          email: EMAIL,
          password,
          from: '/members'
        })
      )
    }
  )

  it('SI4 waits with "Entrando…", the fields locked, and sends once', async () => {
    let settle: (failure: LoginFailure) => void = () => undefined
    mockLogin.mockReturnValue(
      new Promise(resolve => {
        settle = resolve
      })
    )
    render(<LoginPage />)
    await user.type(emailField(), EMAIL)
    await user.type(passwordField(), PASSWORD)
    const form = screen.getByRole('form', { name: 'Entrar no Painel' })

    fireEvent.submit(form)
    fireEvent.submit(form)

    expect(
      await screen.findByRole('button', { name: 'Entrando…' })
    ).toBeDisabled()
    expect(emailField()).toBeDisabled()
    expect(passwordField()).toBeDisabled()
    expect(mockLogin).toHaveBeenCalledTimes(1)
    await act(async () => settle({ kind: 'unavailable' }))
    expect(enterButton()).toBeEnabled()
  })

  it('SI5 hands the redirect of a success on to Next, without an alert', async () => {
    mockLogin.mockImplementation(async () => redirect('/home'))
    render(<LoginPage />)

    await submit()

    await waitFor(() => expect(mockSubmitRejected).toHaveBeenCalledTimes(1))
    expect(isRedirectError(mockSubmitRejected.mock.calls[0]?.[0])).toBe(true)
    expect(screen.queryByRole('alert')).toBeNull()
    // why: a second send while the page changes would be a second login.
    expect(
      await screen.findByRole('button', { name: 'Entrando…' })
    ).toBeDisabled()
  })
})

describe('LoginPage — the refusals', () => {
  it('SI7 a wrong credential clears and focuses the password', async () => {
    const alert = await refused({ kind: 'credentials', lastAttempt: false })

    expect(alert).toHaveTextContent(WRONG)
    expect(alert).not.toHaveTextContent('Mais uma')
    expectCleared()
    await waitFor(() => expect(passwordField()).toHaveFocus())
  })

  it('SI8 the last attempt warns about the block', async () => {
    const alert = await refused(
      { kind: 'credentials', lastAttempt: true },
      'status'
    )

    expect(alert).toHaveTextContent(
      'E-mail ou senha incorretos. Mais uma tentativa errada bloqueia o acesso por 15 minutos.'
    )
    expectCleared()
    await waitFor(() => expect(passwordField()).toHaveFocus())
  })

  it('SI9 the block says the hour of São Paulo and offers the reset', async () => {
    const alert = await refused(TIMED_BLOCK)

    expect(alert).toHaveTextContent(BLOCKED)
    expectCleared()
    const reset = screen.getByRole('button', { name: 'Redefinir senha' })
    expect(alert).toContainElement(reset)
    await user.click(reset)
    expect(mockPush).toHaveBeenCalledWith('/forgot-password')
  })

  it('SI10 "Entrar" comes back by itself at the hour, and the alert goes', async () => {
    await refused(TIMED_BLOCK)
    expect(enterButton()).toBeDisabled()

    act(() => jest.advanceTimersByTime(14 * 60_000))
    expect(enterButton()).toBeDisabled()
    act(() => jest.advanceTimersByTime(60_000))

    expect(enterButton()).toBeEnabled()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it.each([20, -20])(
    'SI9 SI10 holds for 15 minutes on a clock %i minutes off',
    async minutes => {
      jest.setSystemTime(NOW.getTime() + minutes * 60_000)
      const alert = await refused(TIMED_BLOCK)

      expect(alert).toHaveTextContent(BLOCKED)
      expect(enterButton()).toBeDisabled()
      act(() => jest.advanceTimersByTime(15 * 60_000))
      expect(enterButton()).toBeEnabled()
    }
  )

  it('SI10 another e-mail is free; the blocked one, in any case, is not', async () => {
    await refused(TIMED_BLOCK)

    await user.type(emailField(), 'x')
    expect(enterButton()).toBeEnabled()
    expect(screen.queryByRole('alert')).toBeNull()

    await user.clear(emailField())
    await user.type(emailField(), EMAIL.toUpperCase())
    expect(enterButton()).toBeDisabled()
    expect(screen.getByRole('alert')).toHaveTextContent(BLOCKED)
  })

  it('SI11 a block without an hour leaves "Entrar" on', async () => {
    const alert = await refused({
      kind: 'blocked',
      until: null,
      waitMs: 0
    })

    expect(alert).toHaveTextContent(
      'Acesso bloqueado por segurança. Tente de novo mais tarde ou redefina sua senha.'
    )
    expect(enterButton()).toBeEnabled()
  })

  it.each([
    [
      'SI12 no connection',
      new TypeError('Failed to fetch'),
      'Não foi possível conectar. Verifique sua internet.'
    ],
    [
      'SI13 a server that fails',
      new Error('SESSION_SECRET missing'),
      'Algo deu errado. Tente novamente em instantes.'
    ]
  ])('%s keeps the fields filled', async (_name, error, message) => {
    mockLogin.mockRejectedValue(error)
    render(<LoginPage />)
    await submit()

    expect(await screen.findByRole('alert')).toHaveTextContent(message)
    expect(emailField()).toHaveValue(EMAIL)
    expect(passwordField()).toHaveValue(PASSWORD)
  })

  it('SI13 an unavailable backend keeps the fields filled', async () => {
    const alert = await refused({ kind: 'unavailable' })

    expect(alert).toHaveTextContent(
      'Algo deu errado. Tente novamente em instantes.'
    )
    expect(passwordField()).toHaveValue(PASSWORD)
  })

  it('SI14 sending again takes the alert away, and nothing is a toast', async () => {
    await refused({ kind: 'credentials', lastAttempt: false })
    mockLogin.mockReturnValue(new Promise(() => undefined))

    await user.type(passwordField(), PASSWORD)
    await user.click(enterButton())

    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull())
    expect(toast.error).not.toHaveBeenCalled()
  })
})

describe('LoginPage — SI45: a browser that refuses cookies', () => {
  const REFUSED =
    'Seu navegador não guardou a sessão. Permita os cookies deste site e entre de novo.'

  it('SI45 cookies turned off: says so at once and sends nothing', async () => {
    const enabled = jest
      .spyOn(navigator, 'cookieEnabled', 'get')
      .mockReturnValue(false)
    render(<LoginPage />)
    await submit()

    expect(await screen.findByRole('alert')).toHaveTextContent(REFUSED)
    expect(mockLogin).not.toHaveBeenCalled()
    expect(passwordField()).toHaveValue(PASSWORD)
    enabled.mockRestore()
  })

  it('SI45 a session cookie dropped: says so when the screen is freed', async () => {
    mockLogin.mockImplementation(async () => redirect('/home'))
    render(<LoginPage />)
    await submit()
    await waitFor(() => expect(mockSubmitRejected).toHaveBeenCalledTimes(1))
    expect(screen.queryByRole('alert')).toBeNull()

    act(() => jest.advanceTimersByTime(10_000))

    expect(screen.getByRole('alert')).toHaveTextContent(REFUSED)
    expect(enterButton()).toBeEnabled()
    expect(emailField()).toHaveValue(EMAIL)
  })
})

describe('LoginPage — the notices and the way out', () => {
  it('SI24 a session that ended is an alert, not a toast', () => {
    render(<LoginPage notice="session-expired" />)

    expect(screen.getByRole('status')).toHaveTextContent(
      'Sua sessão expirou. Entre de novo para continuar.'
    )
    expect(toast.info).not.toHaveBeenCalled()
  })

  it('SI15 "Esqueci minha senha" takes the typed e-mail, out of the URL', async () => {
    render(<LoginPage />)
    await user.type(emailField(), EMAIL)

    await user.click(
      screen.getByRole('button', { name: 'Esqueci minha senha' })
    )

    expect(accessEmail.get()).toBe(EMAIL)
    expect(mockPush).toHaveBeenCalledWith('/forgot-password')
  })
})
