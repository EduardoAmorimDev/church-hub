import { render, screen } from '@testing-library/react'
import { readInviteLink } from '~/lib/server/accessLink'
import InviteRoute from './page'

// why: full replacements — both run on the server; their own specs cover them.
jest.mock('~/app/actions/access', () => ({ createAccess: jest.fn() }))
jest.mock('~/lib/server/accessLink', () => ({ readInviteLink: jest.fn() }))

jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  useRouter: () => ({ push: jest.fn(), refresh: jest.fn() })
}))

const mockRead = jest.mocked(readInviteLink)

async function open(token?: string) {
  render(await InviteRoute({ searchParams: Promise.resolve({ token }) }))
}

describe('invite route', () => {
  it('SI26 a valid invite opens the form of its e-mail', async () => {
    mockRead.mockResolvedValue({
      kind: 'valid',
      email: 'convite@example.test',
      name: '',
      roles: ['secretaria']
    })
    await open('token-fake')

    expect(mockRead).toHaveBeenCalledWith('token-fake')
    expect(
      screen.getByRole('heading', { name: 'Criar acesso' })
    ).toBeInTheDocument()
    expect(screen.getByLabelText('E-mail')).toHaveValue('convite@example.test')
  })

  it('SI31 SI34 an invite that is over says so', async () => {
    mockRead.mockResolvedValue({ kind: 'problem', problem: 'expired' })
    await open('token-fake')

    expect(
      screen.getByRole('heading', { name: 'Convite expirado' })
    ).toBeInTheDocument()
  })

  it('SI41 SI44 an invite that could not be checked says so', async () => {
    mockRead.mockResolvedValue({ kind: 'unavailable' })
    await open('token-fake')

    expect(
      screen.getByRole('heading', { name: 'Não foi possível abrir este link.' })
    ).toBeInTheDocument()
  })
})
