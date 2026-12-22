import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { redirect } from 'next/navigation'
import { isRedirectError } from 'next/dist/client/components/redirect-error'
import { LoginPage } from './LoginPage'

// why: full replacement — the Server Action runs on the server; its own spec covers it.
jest.mock('~/app/actions/auth', () => ({
  login: jest.fn()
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
  toast: { error: jest.fn(), info: jest.fn() }
}))

import { login } from '~/app/actions/auth'
import { toast } from '@church/ui/molecules/Toast'

const mockLogin = jest.mocked(login)

beforeEach(() => {
  jest.clearAllMocks()
})

async function submit(email: string, password: string) {
  await userEvent.type(screen.getByPlaceholderText('Digite seu email'), email)
  await userEvent.type(
    screen.getByPlaceholderText('Digite sua senha'),
    password
  )
  await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
}

describe('LoginPage — renders form', () => {
  it('logo is the 40px Horizontal lockup on the page background F49', () => {
    const { container } = render(<LoginPage />)
    const logo = screen.getByRole('img', {
      name: 'Igreja Batista Filadélfia de Canoas'
    })

    expect(logo).toHaveClass('h-10')
    expect(logo.querySelector('svg')).toHaveAttribute('viewBox', '0 0 119 40')
    expect(container.querySelector('main')).toHaveClass('bg-page')
  })

  it('renders heading, email field and submit button', () => {
    render(<LoginPage />)

    expect(
      screen.getByRole('heading', { name: 'Bem-vindo de volta' })
    ).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Digite seu email')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Digite sua senha')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeInTheDocument()
  })
})

describe('LoginPage — valid credentials → login action', () => {
  it('calls login with the form values and rememberMe, without a toast', async () => {
    mockLogin.mockResolvedValue(undefined)
    render(<LoginPage />)

    await userEvent.click(screen.getByText('Lembrar de mim'))
    await submit('admin@example.test', 'SenhaFake123')

    await waitFor(() =>
      expect(mockLogin).toHaveBeenCalledWith({
        email: 'admin@example.test',
        password: 'SenhaFake123',
        rememberMe: true
      })
    )
    expect(toast.error).not.toHaveBeenCalled()
  })
})

describe('LoginPage — the redirect of a successful login', () => {
  it('goes on to Next and shows no error toast', async () => {
    mockLogin.mockImplementation(async () => redirect('/home'))
    render(<LoginPage />)

    await submit('admin@example.test', 'SenhaFake123')

    await waitFor(() => expect(mockSubmitRejected).toHaveBeenCalledTimes(1))
    expect(isRedirectError(mockSubmitRejected.mock.calls[0]?.[0])).toBe(true)
    expect(toast.error).not.toHaveBeenCalled()
  })
})

describe('LoginPage — C7: action failure → toast.error(message)', () => {
  it('M042 shows the message the action returns through the DS toast', async () => {
    mockLogin.mockResolvedValue({ message: 'E-mail ou senha inválidos.' })
    render(<LoginPage />)

    await submit('x@example.test', 'SenhaErrada123')

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith({
        title: 'E-mail ou senha inválidos.'
      })
    )
  })

  it('shows the generic message when the action itself throws', async () => {
    mockLogin.mockRejectedValue(new Error('SESSION_SECRET missing'))
    render(<LoginPage />)

    await submit('x@example.test', 'SenhaFake123')

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith({
        title: 'Algo deu errado. Tente novamente em instantes.'
      })
    )
  })
})

describe('LoginPage — C30: expired session notice', () => {
  it('M042 shows the DS info toast once with the fixed id', () => {
    render(<LoginPage sessionExpired />)

    expect(toast.info).toHaveBeenCalledTimes(1)
    expect(toast.info).toHaveBeenCalledWith({
      id: 'session-expired',
      title: 'Sua sessão expirou. Entre novamente.'
    })
  })

  it('shows nothing on a normal visit', () => {
    render(<LoginPage />)

    expect(toast.info).not.toHaveBeenCalled()
  })
})

describe('LoginPage — the password only has to be filled in', () => {
  it.each(['senhafake1', 'SENHAFAKE1', 'fraca', ' '])(
    'sends "%s" as typed and leaves the check to the backend',
    async password => {
      mockLogin.mockResolvedValue(undefined)
      render(<LoginPage />)

      await submit('admin@example.test', password)

      await waitFor(() =>
        expect(mockLogin).toHaveBeenCalledWith({
          email: 'admin@example.test',
          password,
          rememberMe: false
        })
      )
    }
  )

  it('an empty password shows its error and does not call login', async () => {
    render(<LoginPage />)

    await userEvent.type(
      screen.getByPlaceholderText('Digite seu email'),
      'admin@example.test'
    )
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByText('Senha obrigatória')).toBeInTheDocument()
    expect(mockLogin).not.toHaveBeenCalled()
  })
})

describe('LoginPage — focus clears field error', () => {
  it('removes the error message when the field is focused after a validation error', async () => {
    render(<LoginPage />)

    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))

    await waitFor(() =>
      expect(screen.getByText('E-mail obrigatório')).toBeInTheDocument()
    )

    await userEvent.click(screen.getByPlaceholderText('Digite seu email'))

    await waitFor(() =>
      expect(screen.queryByText('E-mail obrigatório')).not.toBeInTheDocument()
    )
  })
})
