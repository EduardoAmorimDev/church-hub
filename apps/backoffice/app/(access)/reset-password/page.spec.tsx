import { render, screen } from '@testing-library/react'
import { readResetLink } from '~/lib/server/accessLink'
import ResetPasswordRoute from './page'

// why: full replacements — both run on the server; their own specs cover them.
jest.mock('~/app/actions/access', () => ({ resetPassword: jest.fn() }))
jest.mock('~/lib/server/accessLink', () => ({ readResetLink: jest.fn() }))

jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  useRouter: () => ({ push: jest.fn(), refresh: jest.fn() })
}))

const mockRead = jest.mocked(readResetLink)

async function open(token?: string) {
  render(await ResetPasswordRoute({ searchParams: Promise.resolve({ token }) }))
}
const heading = () => screen.getByRole('heading').textContent

describe('reset password route', () => {
  it('SI20 a valid link opens the form', async () => {
    mockRead.mockResolvedValue({ kind: 'valid' })
    await open('token-fake')

    expect(mockRead).toHaveBeenCalledWith('token-fake')
    expect(heading()).toBe('Nova senha')
  })

  it('SI22 a link that is over says so', async () => {
    mockRead.mockResolvedValue({ kind: 'problem', problem: 'used' })
    await open('token-fake')

    expect(heading()).toBe('Link expirado')
    expect(
      screen.getByText('Este link já foi usado. Peça um novo.')
    ).toBeInTheDocument()
  })

  it('SI41 SI44 a link that could not be checked says so', async () => {
    mockRead.mockResolvedValue({ kind: 'unavailable' })
    await open('token-fake')

    expect(heading()).toBe('Não foi possível abrir este link.')
  })
})
