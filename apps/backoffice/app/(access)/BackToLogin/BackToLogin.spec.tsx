import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BackToLogin } from './BackToLogin'

const mockPush = jest.fn()
jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  useRouter: () => ({ push: mockPush })
}))

describe('BackToLogin', () => {
  it('SI15 goes to the login', async () => {
    render(<BackToLogin />)

    await userEvent.click(
      screen.getByRole('button', { name: 'Voltar ao login' })
    )
    expect(mockPush).toHaveBeenCalledWith('/login')
  })
})
