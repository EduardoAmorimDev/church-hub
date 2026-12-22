import { act, render, screen } from '@testing-library/react'
import { inDocumentOrder } from '~/test/order'
import { LinkSent } from './LinkSent'

jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  useRouter: () => ({ push: jest.fn() })
}))

beforeEach(() => jest.useFakeTimers({ now: 1_800_000_000_000 }))
afterEach(() => jest.useRealTimers())

describe('LinkSent', () => {
  it('SI16 SI18 says what to expect and counts down to "Reenviar link"', () => {
    render(
      <LinkSent
        alert={null}
        busy={false}
        onResend={jest.fn()}
        resendAt={Date.now() + 60_000}
      />
    )

    expect(
      screen.getByRole('heading', { name: 'Link enviado' })
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        'Se o e-mail estiver cadastrado, você vai receber um link em instantes.'
      )
    ).toBeInTheDocument()
    expect(screen.getByText('O link vale por 1 hora.')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Reenviar em 60 s' })
    ).toBeDisabled()
    expect(
      inDocumentOrder([
        screen.getByText('O link vale por 1 hora.'),
        screen.getByRole('button', { name: 'Reenviar em 60 s' }),
        screen.getByRole('button', { name: 'Voltar ao login' })
      ])
    ).toBe(true)
    act(() => jest.advanceTimersByTime(59_000))
    expect(
      screen.getByRole('button', { name: 'Reenviar em 1 s' })
    ).toBeDisabled()
    act(() => jest.advanceTimersByTime(1000))
    expect(screen.getByRole('button', { name: 'Reenviar link' })).toBeEnabled()
  })
})
