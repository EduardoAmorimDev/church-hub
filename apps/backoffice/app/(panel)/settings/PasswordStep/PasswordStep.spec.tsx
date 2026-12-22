import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpError } from '~/lib/http'
import { settingsService } from '~/services/settings'
import { renderStep } from '~/test/settingsStep'
import { PasswordStep } from './PasswordStep'

afterEach(() => jest.restoreAllMocks())

describe('PasswordStep', () => {
  it('ST17 a password the backend finds weak shows in its field', async () => {
    jest.spyOn(settingsService, 'changePassword').mockRejectedValue(
      new HttpError(422, {
        error: 'SenhaFracaException',
        message: 'A senha deve conter letras e números'
      })
    )
    const onBack = jest.fn()
    const { press } = renderStep(<PasswordStep onBack={onBack} />)
    await userEvent.type(screen.getByLabelText('Senha atual'), 'atual-fake-1')
    for (const label of ['Nova senha', 'Confirmar nova senha'])
      await userEvent.type(screen.getByLabelText(label), 'nova-fake-2')
    await press()

    await waitFor(() =>
      expect(screen.getByLabelText('Nova senha')).toHaveAccessibleDescription(
        'A senha deve conter letras e números'
      )
    )
    expect(onBack).not.toHaveBeenCalled()
  })
})
