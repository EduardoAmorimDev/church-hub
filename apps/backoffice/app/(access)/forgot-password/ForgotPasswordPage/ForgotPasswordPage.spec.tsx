import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { requestPasswordReset } from '~/app/actions/access'
import { accessEmail } from '~/lib/accessEmail'
import { ForgotPasswordPage } from './ForgotPasswordPage'

// why: full replacement — the Server Actions run on the server; their own spec covers them.
jest.mock('~/app/actions/access', () => ({ requestPasswordReset: jest.fn() }))

const mockPush = jest.fn()
jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  useRouter: () => ({ push: mockPush })
}))

const mockRequest = jest.mocked(requestPasswordReset)
const EMAIL = 'pessoa@example.test'

let user: ReturnType<typeof userEvent.setup>

beforeEach(() => {
  jest.useFakeTimers({ now: 1_800_000_000_000 })
  user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })
  mockRequest.mockReset().mockResolvedValue({ kind: 'sent' })
  accessEmail.set(EMAIL)
})

afterEach(() => jest.useRealTimers())

const field = () => screen.getByLabelText('E-mail')
const send = () =>
  user.click(screen.getByRole('button', { name: 'Enviar link' }))

describe('ForgotPasswordPage', () => {
  it('SI15 shows the form with the e-mail of the login', async () => {
    render(<ForgotPasswordPage />)

    expect(
      screen.getByText('Mandamos um link para você criar uma senha nova.')
    ).toBeInTheDocument()
    expect(field()).toHaveValue(EMAIL)
    await user.click(screen.getByRole('button', { name: 'Voltar ao login' }))
    expect(mockPush).toHaveBeenCalledWith('/login')
  })

  it('SI16 SI18 sends, waits a minute and sends again to the same e-mail', async () => {
    render(<ForgotPasswordPage />)

    await send()
    expect(
      await screen.findByRole('heading', { name: 'Link enviado' })
    ).toBeInTheDocument()
    expect(screen.queryByLabelText('E-mail')).toBeNull()

    act(() => jest.advanceTimersByTime(60_000))
    await user.click(screen.getByRole('button', { name: 'Reenviar link' }))

    expect(
      await screen.findByRole('button', { name: 'Reenviar em 60 s' })
    ).toBeDisabled()
    expect(mockRequest.mock.calls).toEqual([[EMAIL], [EMAIL]])
  })

  it.each([
    ['', 'E-mail obrigatório'],
    ['pessoa@', 'E-mail inválido']
  ])('SI19 "%s" shows "%s" and sends nothing', async (email, message) => {
    accessEmail.set(email)
    render(<ForgotPasswordPage />)

    await send()

    expect(await screen.findByText(message)).toBeInTheDocument()
    expect(mockRequest).not.toHaveBeenCalled()
  })

  it('SI19 a failed send stays on the form, with the alert', async () => {
    mockRequest.mockResolvedValueOnce({ kind: 'unavailable' })
    render(<ForgotPasswordPage />)

    await send()
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Algo deu errado. Tente novamente em instantes.'
    )
    expect(field()).toHaveValue(EMAIL)

    mockRequest.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    await send()
    expect(
      await screen.findByText(
        'Não foi possível conectar. Verifique sua internet.'
      )
    ).toBeInTheDocument()
  })

  it('SI19 a failed resend keeps "Link enviado", with the alert', async () => {
    render(<ForgotPasswordPage />)
    await send()
    await screen.findByRole('heading', { name: 'Link enviado' })
    act(() => jest.advanceTimersByTime(60_000))
    mockRequest.mockResolvedValueOnce({ kind: 'unavailable' })

    await user.click(screen.getByRole('button', { name: 'Reenviar link' }))

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reenviar link' })).toBeEnabled()
  })

  it('SI39 waits with "Enviando…" and the field locked', async () => {
    mockRequest.mockReturnValue(new Promise(() => undefined))
    render(<ForgotPasswordPage />)

    await send()

    expect(
      await screen.findByRole('button', { name: 'Enviando…' })
    ).toBeDisabled()
    expect(field()).toBeDisabled()
  })
})
