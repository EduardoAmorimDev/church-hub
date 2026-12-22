import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { login } from '~/app/actions/auth'
import { inDocumentOrder } from '~/test/order'
import LoginRoute from './page'

// why: full replacement — the Server Action runs on the server; its own spec covers it.
jest.mock('~/app/actions/auth', () => ({ login: jest.fn() }))

jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  useRouter: () => ({ push: jest.fn() })
}))

async function renderRoute(
  query: Record<string, string | string[] | undefined>
) {
  render(await LoginRoute({ searchParams: Promise.resolve(query) }))
}

const expectNoticeInPlace = () =>
  expect(
    inDocumentOrder([
      screen.getByRole('heading'),
      screen.getByRole('status'),
      screen.getByLabelText('E-mail')
    ])
  ).toBe(true)

describe('login route', () => {
  it('SI24 ?session=expired shows the notice', async () => {
    await renderRoute({ session: 'expired' })

    expect(screen.getByRole('status')).toHaveTextContent(
      'Sua sessão expirou. Entre de novo para continuar.'
    )
    expectNoticeInPlace()
  })

  it('SI21 ?password=changed shows the notice', async () => {
    await renderRoute({ password: 'changed' })

    expect(screen.getByRole('status')).toHaveTextContent(
      'Senha alterada. Entre com a nova senha.'
    )
    expectNoticeInPlace()
  })

  it.each([
    {},
    { from: '/members' },
    { session: 'expirada' },
    { session: ['expired', 'expired'] }
  ])('SI24 %o shows no notice', async query => {
    await renderRoute(query)

    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('SI23 ?from reaches the login', async () => {
    jest.mocked(login).mockResolvedValue({ kind: 'unavailable' })
    await renderRoute({ from: '/members' })

    await userEvent.type(screen.getByLabelText('E-mail'), 'a@example.test')
    await userEvent.type(screen.getByLabelText('Senha'), 'SenhaFake123')
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(login).toHaveBeenCalledWith(
      expect.objectContaining({ from: '/members' })
    )
  })
})
