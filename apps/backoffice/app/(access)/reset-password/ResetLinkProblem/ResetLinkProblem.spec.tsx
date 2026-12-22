import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ResetLinkProblem } from './ResetLinkProblem'

const mockPush = jest.fn()
jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  useRouter: () => ({ push: mockPush })
}))

describe('ResetLinkProblem', () => {
  it.each([
    ['expired', 'Este link expirou. Peça um novo.'],
    ['used', 'Este link já foi usado. Peça um novo.'],
    ['invalid', 'Este link não é válido. Peça um novo.']
  ] as const)('SI22 %s says "%s"', async (problem, description) => {
    render(<ResetLinkProblem problem={problem} />)

    expect(
      screen.getByRole('heading', { name: 'Link expirado' })
    ).toBeInTheDocument()
    expect(screen.getByText(description)).toBeInTheDocument()
    expect(screen.getAllByRole('button').map(b => b.textContent)).toEqual([
      'Enviar novo link',
      expect.stringContaining('Voltar ao login')
    ])
    await userEvent.click(
      screen.getByRole('button', { name: 'Enviar novo link' })
    )
    expect(mockPush).toHaveBeenLastCalledWith('/forgot-password')
  })
})
