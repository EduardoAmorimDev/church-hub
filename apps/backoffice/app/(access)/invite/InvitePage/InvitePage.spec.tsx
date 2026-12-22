import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createAccess } from '~/app/actions/access'
import { inDocumentOrder } from '~/test/order'
import { InvitePage } from './InvitePage'

// why: full replacement — the Server Actions run on the server; their own spec covers them.
jest.mock('~/app/actions/access', () => ({ createAccess: jest.fn() }))

jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  useRouter: () => ({ push: jest.fn() })
}))

const mockCreate = jest.mocked(createAccess)
const PASSWORD = 'senhaFake123'

beforeEach(() => mockCreate.mockReset())

function show(props: Partial<Parameters<typeof InvitePage>[0]> = {}) {
  return render(
    <InvitePage
      email="convite@example.test"
      name="Pessoa Exemplo"
      roles={['secretaria']}
      token="token-fake"
      {...props}
    />
  )
}

const name = () => screen.getByLabelText('Nome completo')
const password = () => screen.getByLabelText('Senha')

async function fill(first = PASSWORD, second = first) {
  await userEvent.type(password(), first)
  await userEvent.type(screen.getByLabelText('Confirmar senha'), second)
  await userEvent.click(screen.getByRole('button', { name: 'Criar acesso' }))
}

describe('InvitePage', () => {
  it('SI26 shows the copy of the design and the e-mail locked', () => {
    show()

    expect(
      screen.getByText('Seu convite para o Painel de Gestão da IBFC.')
    ).toBeInTheDocument()
    const email = screen.getByLabelText('E-mail')
    expect(email).toHaveValue('convite@example.test')
    expect(email).toBeDisabled()
    expect(email).toHaveAccessibleDescription(
      'O convite vale só para este e-mail.'
    )
    expect(name()).toHaveAttribute('placeholder', 'Nome e sobrenome')
    expect(screen.getByLabelText('Confirmar senha')).toBeInTheDocument()
  })

  it('SI26 SI27 the role comes before the fields, in their order', () => {
    show()

    expect(
      inDocumentOrder([
        screen.getByRole('heading'),
        screen.getByText('Você entra como Secretaria'),
        screen.getByLabelText('E-mail'),
        name(),
        password(),
        screen.getByLabelText('Confirmar senha'),
        screen.getByRole('button', { name: 'Criar acesso' })
      ])
    ).toBe(true)
  })

  it('SI27 one role, and the sum of several', () => {
    const { unmount } = show()
    expect(screen.getByText('Você entra como Secretaria')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Cuida do cadastro de membros e visitantes e aprova alterações de perfil.'
      )
    ).toBeInTheDocument()
    unmount()

    show({ roles: ['secretaria', 'mentor'] })
    expect(
      screen.getByText('Você entra como Mentor e Secretaria')
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        'Acompanha os GCs da carteira: relatórios, cobranças e pedidos de edição. Cuida do cadastro de membros e visitantes e aprova alterações de perfil.'
      )
    ).toBeInTheDocument()
  })

  it('SI28 the known name comes filled and can change', async () => {
    mockCreate.mockResolvedValue({ kind: 'unavailable' })
    show()
    expect(name()).toHaveValue('Pessoa Exemplo')

    await userEvent.type(name(), ' Nova ')
    await fill()

    expect(mockCreate).toHaveBeenCalledWith({
      token: 'token-fake',
      name: 'Pessoa Exemplo Nova',
      password: PASSWORD
    })
  })

  it('SI28 SI29 without a record the name is empty and required', async () => {
    show({ name: '' })
    expect(name()).toHaveValue('')

    await fill()

    expect(await screen.findByText('Informe o nome.')).toBeInTheDocument()
    expect(mockCreate).not.toHaveBeenCalled()
  })

  it.each([
    ['curta1', 'curta1', 'A senha precisa ter 8 caracteres ou mais.'],
    ['somenteletras', 'somenteletras', 'A senha precisa ter letra e número.'],
    ['senha fake 1', 'senha fake 1', 'A senha não pode ter espaços.'],
    [PASSWORD, 'senhaFake124', 'As senhas não conferem.']
  ])('SI37 "%s" and "%s" show "%s", without a call', async (a, b, message) => {
    show()
    await fill(a, b)

    expect(await screen.findByText(message)).toBeInTheDocument()
    expect(mockCreate).not.toHaveBeenCalled()
  })

  it.each([
    ['expired', 'Convite expirado'],
    ['used', 'Convite já usado'],
    ['cancelled', 'Convite cancelado'],
    ['invalid', 'Convite inválido']
  ] as const)(
    'SI35 an invite %s meanwhile takes the screen',
    async (problem, title) => {
      mockCreate.mockResolvedValue({ kind: 'problem', problem })
      show()
      await fill()

      expect(
        await screen.findByRole('heading', { name: title })
      ).toBeInTheDocument()
      expect(screen.queryByLabelText('Senha')).toBeNull()
    }
  )

  it('SI36 an active account shows the backend message, fields kept', async () => {
    mockCreate.mockResolvedValue({
      kind: 'refused',
      message: 'Esta conta já foi ativada'
    })
    show()
    await fill()

    expect(await screen.findByText('Esta conta já foi ativada')).toBeVisible()
    expect(password()).toHaveValue(PASSWORD)
  })

  it('SI38 the refusal of the password goes to its field', async () => {
    mockCreate.mockResolvedValue({ kind: 'password', message: 'Senha fraca.' })
    show()
    await fill()

    expect(await screen.findByText('Senha fraca.')).toBeInTheDocument()
    expect(password()).toBeInvalid()
  })

  it('SI39 waits with "Criando acesso…" and the fields locked', async () => {
    mockCreate.mockReturnValue(new Promise(() => undefined))
    show()
    await fill()

    expect(
      await screen.findByRole('button', { name: 'Criando acesso…' })
    ).toBeDisabled()
    expect(name()).toBeDisabled()
  })

  it.each([
    [
      new TypeError('Failed to fetch'),
      'Não foi possível conectar. Verifique sua internet.'
    ],
    [new Error('x'), 'Algo deu errado. Tente novamente em instantes.']
  ])('SI40 %p keeps the fields filled', async (error, message) => {
    mockCreate.mockRejectedValue(error)
    show()
    await fill()

    expect(await screen.findByText(message)).toBeInTheDocument()
    expect(name()).toHaveValue('Pessoa Exemplo')
    expect(password()).toHaveValue(PASSWORD)
  })
})
