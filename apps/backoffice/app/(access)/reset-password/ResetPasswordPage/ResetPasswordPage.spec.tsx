import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { resetPassword } from '~/app/actions/access'
import { ResetPasswordPage } from './ResetPasswordPage'

// why: full replacement — the Server Actions run on the server; their own spec covers them.
jest.mock('~/app/actions/access', () => ({ resetPassword: jest.fn() }))

jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  useRouter: () => ({ push: jest.fn() })
}))

const mockReset = jest.mocked(resetPassword)
const PASSWORD = 'senhaFake123'

beforeEach(() => mockReset.mockReset())

const password = () => screen.getByLabelText('Senha')
const confirmation = () => screen.getByLabelText('Confirmar senha')

async function save(first = PASSWORD, second = first) {
  render(<ResetPasswordPage token="token-fake" />)
  if (first) await userEvent.type(password(), first)
  if (second) await userEvent.type(confirmation(), second)
  await userEvent.click(
    screen.getByRole('button', { name: 'Salvar nova senha' })
  )
}

describe('ResetPasswordPage', () => {
  it('SI20 shows the copy of the design, without a way back', () => {
    render(<ResetPasswordPage token="token-fake" />)

    expect(
      screen.getByText('Crie a senha que você vai usar para entrar no Painel.')
    ).toBeInTheDocument()
    expect(password()).toHaveValue('')
    expect(confirmation()).toHaveValue('')
    expect(screen.queryByRole('button', { name: 'Voltar ao login' })).toBeNull()
  })

  it('SI21 sends the token with the password', async () => {
    mockReset.mockResolvedValue({ kind: 'unavailable' })
    await save()

    expect(mockReset).toHaveBeenCalledWith({
      token: 'token-fake',
      password: PASSWORD
    })
  })

  it.each([
    ['curta1', 'curta1', 'A senha precisa ter 8 caracteres ou mais.'],
    ['somenteletras', 'somenteletras', 'A senha precisa ter letra e número.'],
    ['senha fake 1', 'senha fake 1', 'A senha não pode ter espaços.'],
    [PASSWORD, 'senhaFake124', 'As senhas não conferem.']
  ])('SI37 "%s" and "%s" show "%s", without a call', async (a, b, message) => {
    await save(a, b)

    expect(await screen.findByText(message)).toBeInTheDocument()
    expect(mockReset).not.toHaveBeenCalled()
  })

  it('SI38 the refusal of the backend goes to the password field', async () => {
    // why: a real call takes a while, and the wait has to render first.
    mockReset.mockImplementation(async () => {
      await new Promise(resolve => setTimeout(resolve, 20))
      return { kind: 'password', message: 'Senha fraca.' }
    })
    await save()

    expect(await screen.findByText('Senha fraca.')).toBeInTheDocument()
    expect(password()).toBeInvalid()
    await waitFor(() => expect(password()).toHaveFocus())
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('SI39 waits with "Salvando…" and the fields locked', async () => {
    mockReset.mockReturnValue(new Promise(() => undefined))
    await save()

    expect(
      await screen.findByRole('button', { name: 'Salvando…' })
    ).toBeDisabled()
    expect(password()).toBeDisabled()
  })

  it('SI40 a failure keeps the fields filled', async () => {
    mockReset.mockRejectedValue(new TypeError('Failed to fetch'))
    await save()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível conectar. Verifique sua internet.'
    )
    expect(password()).toHaveValue(PASSWORD)
    expect(confirmation()).toHaveValue(PASSWORD)
  })

  it('SI22 a link that ended meanwhile takes the screen', async () => {
    mockReset.mockResolvedValue({ kind: 'problem', problem: 'expired' })
    await save()

    expect(
      await screen.findByText('Este link expirou. Peça um novo.')
    ).toBeInTheDocument()
    expect(screen.queryByLabelText('Senha')).toBeNull()
  })
})
