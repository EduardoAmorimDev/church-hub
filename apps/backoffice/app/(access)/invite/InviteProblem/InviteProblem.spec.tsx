import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { InviteProblem } from './InviteProblem'

const mockPush = jest.fn()
jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  useRouter: () => ({ push: mockPush })
}))

describe('InviteProblem', () => {
  it.each([
    [
      'SI31',
      'expired',
      'Convite expirado',
      'Este convite expirou. Peça um novo convite a quem convidou você.',
      'Ir para o login'
    ],
    [
      'SI32',
      'used',
      'Convite já usado',
      'Este convite já foi usado. Entre com seu e-mail e senha.',
      'Entrar'
    ],
    [
      'SI33',
      'cancelled',
      'Convite cancelado',
      'Este convite foi cancelado.',
      'Ir para o login'
    ],
    [
      'SI34',
      'invalid',
      'Convite inválido',
      'Este link não é válido. Peça um novo convite a quem convidou você.',
      'Ir para o login'
    ]
  ] as const)(
    '%s %s has its title, its sentence and one button',
    async (_id, problem, title, description, button) => {
      render(<InviteProblem problem={problem} />)

      expect(screen.getByRole('heading', { name: title })).toBeInTheDocument()
      expect(screen.getByText(description)).toBeInTheDocument()
      expect(screen.getAllByRole('button')).toHaveLength(1)
      await userEvent.click(screen.getByRole('button', { name: button }))
      expect(mockPush).toHaveBeenLastCalledWith('/login')
    }
  )
})
