import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { toast } from '@church/ui/molecules/Toast'
import { onProfileSaved } from '~/lib/profileEvents'
import { settingsService } from '~/services/settings'
import { renderStep } from '~/test/settingsStep'
import { ProfileStep } from './ProfileStep'

const PROFILE = {
  name: 'Pessoa Exemplo 1',
  phone: '11900000001',
  email: 'pessoa1@example.test'
}

beforeEach(() => {
  jest.spyOn(settingsService, 'getProfile').mockResolvedValue(PROFILE)
  jest.spyOn(toast, 'success').mockReturnValue('id')
})
afterEach(() => jest.restoreAllMocks())

const setup = async () => {
  const onSaved = jest.fn()
  const view = renderStep(
    <ProfileStep
      onChangePassword={jest.fn()}
      onClose={jest.fn()}
      onSaved={onSaved}
    />
  )
  await userEvent.type(await screen.findByLabelText('Nome'), ' B')
  return { ...view, onSaved }
}

describe('ProfileStep', () => {
  it('ST12 a saved profile tells the menu and the home its name', async () => {
    jest
      .spyOn(settingsService, 'updateProfile')
      .mockImplementation(async input => input)
    const listener = jest.fn()
    const leave = onProfileSaved(listener)
    const { step, press, onSaved } = await setup()
    expect(step().dirty).toBe(true)
    await press()
    leave()

    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1))
    expect(listener.mock.calls).toEqual([['Pessoa Exemplo 1 B']])
  })

  it('ST14 a failed save tells nobody', async () => {
    jest
      .spyOn(settingsService, 'updateProfile')
      .mockRejectedValue(new Error('falhou'))
    const listener = jest.fn()
    const leave = onProfileSaved(listener)
    const { press, onSaved } = await setup()
    await press()
    leave()

    expect(
      await screen.findByText('Não foi possível salvar. Tente de novo.')
    ).toBeInTheDocument()
    expect(listener).not.toHaveBeenCalled()
    expect(onSaved).not.toHaveBeenCalled()
  })
})
