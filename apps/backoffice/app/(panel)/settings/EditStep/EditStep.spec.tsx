import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpError } from '~/lib/http'
import { groupsService } from '~/services/groups'
import { settingsService } from '~/services/settings'
import { renderStep } from '~/test/settingsStep'
import type { PanelUser } from '~/types/settings'
import { EditStep } from './EditStep'

const USER: PanelUser = {
  id: 'usuario-1',
  name: 'Pessoa Exemplo 1',
  email: 'pessoa1@example.test',
  roles: ['mentor'],
  groupIds: ['gc-1'],
  isSelf: false
}

beforeEach(() => {
  jest
    .spyOn(groupsService, 'list')
    .mockResolvedValue([{ id: 'gc-1', nome: 'GC Alfa', rede: null }])
})
afterEach(() => jest.restoreAllMocks())

const setup = async () => {
  const onDone = jest.fn(async () => undefined)
  const onRefused = jest.fn(async () => undefined)
  const view = renderStep(
    <EditStep
      onBack={jest.fn()}
      onDone={onDone}
      onRefused={onRefused}
      user={USER}
    />
  )
  await screen.findByRole('checkbox', { name: 'GC Alfa' })
  return { ...view, onDone, onRefused }
}

describe('EditStep', () => {
  it('ST15 is dirty only while the marks differ', async () => {
    const { step } = await setup()
    expect(step().dirty).toBe(false)

    const box = screen.getByRole('checkbox', { name: 'GC Alfa' })
    await userEvent.click(box)
    expect(step().dirty).toBe(true)
    await userEvent.click(box)
    expect(step().dirty).toBe(false)
  })

  it('ST50 asks for the GCs without a toast of their own', async () => {
    await setup()

    expect(groupsService.list).toHaveBeenCalledWith({ toastErrors: false })
  })

  it.each([
    ['nobody (204)', null, 'Este acesso não existe mais.'],
    [
      'a 409',
      new HttpError(409, { error: 'X', message: 'Último administrador.' }),
      'Último administrador.'
    ]
  ])('ST58 %s is refused', async (_case, outcome, message) => {
    const update = jest.spyOn(settingsService, 'updateAccess')
    if (outcome) update.mockRejectedValue(outcome)
    else update.mockResolvedValue(null)
    const { press, onDone, onRefused } = await setup()
    await press()

    expect(onRefused).toHaveBeenCalledWith(message)
    expect(onDone).not.toHaveBeenCalled()
  })
})
