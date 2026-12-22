import { render, screen } from '@testing-library/react'
import ForgotPasswordRoute from './page'

// why: full replacement — the Server Actions run on the server; their own spec covers them.
jest.mock('~/app/actions/access', () => ({ requestPasswordReset: jest.fn() }))

jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  useRouter: () => ({ push: jest.fn() })
}))

it('SI15 opens the form', () => {
  render(<ForgotPasswordRoute />)

  expect(
    screen.getByRole('heading', { name: 'Esqueci minha senha' })
  ).toBeInTheDocument()
})
