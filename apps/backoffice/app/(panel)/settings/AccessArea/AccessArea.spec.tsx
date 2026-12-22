import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { toast } from '@church/ui/molecules/Toast'
import type { SettingsStep } from '~/lib/settingsUrl'
import { settingsService } from '~/services/settings'
import { renderStep } from '~/test/settingsStep'
import type { PanelAccess } from '~/types/settings'
import { AccessArea } from './AccessArea'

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

const ACCESS: PanelAccess = {
  users: [
    {
      id: 'usuario-1',
      name: 'Pessoa Exemplo 1',
      email: 'pessoa1@example.test',
      roles: ['secretaria'],
      groupIds: [],
      isSelf: false
    }
  ],
  invites: [
    {
      id: 'convite-1',
      email: 'convite1@example.test',
      roles: ['mentor'],
      status: 'pending'
    }
  ]
}
const NOBODY: PanelAccess = { users: [], invites: [] }

type AreaStep = Exclude<SettingsStep, 'profile' | 'password'>
const isAreaStep = (step: SettingsStep | null): step is AreaStep =>
  step !== null && step !== 'profile' && step !== 'password'

/** why: the real address changes some time after `go`; the step stays mounted
 * over the reread list meanwhile, which a synchronous fake would hide. */
function Host({ step: first, id: firstId }: { step: AreaStep; id?: string }) {
  const [at, setAt] = useState({ step: first, id: firstId ?? null })
  return (
    <AccessArea
      go={(step, id = null) => {
        if (isAreaStep(step)) setTimeout(() => setAt({ step, id }), 30)
      }}
      id={at.id}
      onClose={jest.fn()}
      step={at.step}
    />
  )
}

const listShown = () => screen.findByPlaceholderText('Nome ou e-mail')

beforeEach(() => {
  jest.spyOn(toast, 'success').mockReturnValue('id')
  jest.spyOn(toast, 'error').mockReturnValue('id')
  jest.spyOn(settingsService, 'getAccess').mockResolvedValue(ACCESS)
})
afterEach(() => jest.restoreAllMocks())

describe('AccessArea', () => {
  const CASES = [
    ['deactivate', 'usuario-1', 'Acesso desativado.', 'deactivate'],
    ['revoke', 'convite-1', 'Convite revogado.', 'revokeInvite']
  ] as const

  it.each(CASES)(
    'ST54 / ST56 %s toasts once, though the address changes later',
    async (step, id, done, method) => {
      jest.spyOn(settingsService, method).mockResolvedValue({})
      const { press } = renderStep(<Host id={id} step={step} />)
      await screen.findByRole('heading', { name: /\?$/ })
      jest.mocked(settingsService.getAccess).mockResolvedValue(NOBODY)
      await press()

      await listShown()
      expect(jest.mocked(toast.success).mock.calls).toEqual([[{ title: done }]])
      expect(toast.error).not.toHaveBeenCalled()
    }
  )

  it.each(CASES)(
    'ST58 %s of something gone toasts the error once',
    async (step, id, _done, method) => {
      jest.spyOn(settingsService, method).mockResolvedValue(null)
      const { press } = renderStep(<Host id={id} step={step} />)
      await screen.findByRole('heading', { name: /\?$/ })
      jest.mocked(settingsService.getAccess).mockResolvedValue(NOBODY)
      await press()

      await listShown()
      expect(toast.error).toHaveBeenCalledTimes(1)
      expect(toast.success).not.toHaveBeenCalled()
    }
  )

  it('ST29 / ST31 a reread that fails over a first load offers the retry', async () => {
    jest
      .mocked(settingsService.getAccess)
      .mockReturnValueOnce(new Promise(() => undefined))
      .mockRejectedValueOnce(new Error('falhou'))
    const [invite] = ACCESS.invites
    if (!invite) throw new Error('no invite')
    jest.spyOn(settingsService, 'invite').mockResolvedValue(invite)
    const { press } = renderStep(<Host step="invite" />)
    await userEvent.type(screen.getByLabelText('E-mail'), 'novo@example.test')
    await userEvent.click(screen.getByRole('checkbox', { name: 'Mentor' }))
    await press()

    await userEvent.click(
      await screen.findByRole('button', { name: 'Tentar de novo' })
    )
    await waitFor(() =>
      expect(screen.getAllByText('Pessoa Exemplo 1')[0]).toBeInTheDocument()
    )
    await act(async () => undefined)
  })
})
