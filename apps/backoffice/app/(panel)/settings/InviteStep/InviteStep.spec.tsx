import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpError } from '~/lib/http'
import { settingsService } from '~/services/settings'
import { renderStep } from '~/test/settingsStep'
import { InviteStep } from './InviteStep'

afterEach(() => jest.restoreAllMocks())

const setup = async () => {
  const onDone = jest.fn(async () => undefined)
  const view = renderStep(<InviteStep onBack={jest.fn()} onDone={onDone} />)
  await userEvent.type(screen.getByLabelText('E-mail'), 'novo@example.test')
  await userEvent.click(screen.getByRole('checkbox', { name: 'Mentor' }))
  return { ...view, onDone }
}

describe('InviteStep', () => {
  it('ST35 sends the e-mail and the roles', async () => {
    const invite = jest.spyOn(settingsService, 'invite').mockResolvedValue({
      id: 'convite-1',
      email: 'novo@example.test',
      roles: ['mentor'],
      status: 'pending'
    })
    const { press, onDone } = await setup()
    await press()

    await waitFor(() => expect(onDone).toHaveBeenCalledWith('Convite enviado.'))
    expect(invite).toHaveBeenCalledWith({
      email: 'novo@example.test',
      roles: ['mentor']
    })
  })

  it('ST39 a 403, already toasted, adds no message of its own', async () => {
    jest
      .spyOn(settingsService, 'invite')
      .mockRejectedValue(new HttpError(403, {}))
    const { press, onDone } = await setup()
    await press()

    expect(screen.queryByText(/Não foi possível enviar/)).toBeNull()
    expect(onDone).not.toHaveBeenCalled()
  })
})
