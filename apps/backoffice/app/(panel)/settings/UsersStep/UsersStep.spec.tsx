import { screen } from '@testing-library/react'
import { renderStep } from '~/test/settingsStep'
import { UsersStep, type AccessState } from './UsersStep'

// why: `motion` reads the reduced-motion preference through matchMedia, which
// jsdom does not provide.
beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined
    })
  })
})

const setup = (state: AccessState, search = '') =>
  renderStep(
    <UsersStep
      onClose={jest.fn()}
      onDeactivate={jest.fn()}
      onEdit={jest.fn()}
      onInvite={jest.fn()}
      onResend={jest.fn()}
      onRetry={jest.fn()}
      onRevoke={jest.fn()}
      onSearch={jest.fn()}
      resending={new Set()}
      search={search}
      state={state}
    />
  )

describe('UsersStep', () => {
  it('ST28 loading keeps the search and shows the skeleton', () => {
    setup({ status: 'loading' })

    expect(screen.getByPlaceholderText('Nome ou e-mail')).toBeInTheDocument()
    expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true')
  })

  it('ST29 an error replaces the table', () => {
    const { step } = setup({ status: 'error' })

    expect(
      screen.getByText('Não foi possível carregar os usuários.')
    ).toBeInTheDocument()
    expect(screen.queryByRole('table')).toBeNull()
    expect(step().primary.label).toBe('Fechar')
    expect(step().secondary).toBeUndefined()
  })
})
