import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LinkUnavailable } from './LinkUnavailable'

// why: never settles, so the test sees the wait and not only its end.
const mockRefresh = jest.fn(() => new Promise<void>(() => undefined))
jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  useRouter: () => ({ refresh: mockRefresh })
}))

describe('LinkUnavailable', () => {
  it('SI41 says so and asks the server again', async () => {
    render(<LinkUnavailable />)

    expect(
      screen.getByRole('heading', { name: 'Não foi possível abrir este link.' })
    ).toBeInTheDocument()
    expect(
      screen.getByText('Algo deu errado. Tente novamente em instantes.')
    ).toBeInTheDocument()
    await userEvent.click(
      screen.getByRole('button', { name: 'Tentar de novo' })
    )
    const button = screen.getByRole('button')
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(button).toBeEnabled()
    expect(button).toHaveFocus()
    await userEvent.click(button)
    expect(mockRefresh).toHaveBeenCalledTimes(1)
  })
})
