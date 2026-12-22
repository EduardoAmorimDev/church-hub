import { screen } from '@testing-library/react'
import { toast } from '@church/ui/molecules/Toast'
import { HttpError } from '~/lib/http'
import { renderStep } from '~/test/settingsStep'
import { ConfirmStep } from './ConfirmStep'

function setup(action: () => Promise<object | null>) {
  const onDone = jest.fn(async () => undefined)
  const onRefused = jest.fn(async () => undefined)
  const view = renderStep(
    <ConfirmStep
      action={action}
      actionLabel="Revogar convite"
      description="O link deixa de funcionar."
      messages={{ done: 'Feito.', gone: 'Sumiu.', failed: 'Falhou.' }}
      onBack={jest.fn()}
      onDone={onDone}
      onRefused={onRefused}
      title="Revogar?"
    />
  )
  return { ...view, onDone, onRefused }
}

afterEach(() => jest.restoreAllMocks())

describe('ConfirmStep', () => {
  it('ST53 / ST56 asks, with the action in accent', () => {
    const { step } = setup(async () => ({}))

    expect(
      screen.getByRole('heading', { name: 'Revogar?' })
    ).toBeInTheDocument()
    expect(screen.getByText('O link deixa de funcionar.')).toBeInTheDocument()
    expect(step().primary).toMatchObject({
      color: 'accent',
      label: 'Revogar convite'
    })
  })

  it('ST54 done', async () => {
    const { press, onDone, onRefused } = setup(async () => ({}))
    await press()

    expect(onDone).toHaveBeenCalledWith('Feito.')
    expect(onRefused).not.toHaveBeenCalled()
  })

  it.each([
    ['null', async () => null, 'Sumiu.'],
    [
      'a 409',
      async () => {
        throw new HttpError(409, { error: 'X', message: 'Já mudou.' })
      },
      'Já mudou.'
    ]
  ])('ST58 %s is refused with its message', async (_case, action, message) => {
    const { press, onDone, onRefused } = setup(action)
    await press()

    expect(onRefused).toHaveBeenCalledWith(message)
    expect(onDone).not.toHaveBeenCalled()
  })

  it.each([
    [500, 1],
    [403, 0]
  ])('ST57 a %i toasts its failure %i times', async (status, times) => {
    const error = jest.spyOn(toast, 'error').mockReturnValue('id')
    const { press, onDone, onRefused } = setup(async () => {
      throw new HttpError(status, {})
    })
    await press()

    expect(error).toHaveBeenCalledTimes(times)
    expect(onDone).not.toHaveBeenCalled()
    expect(onRefused).not.toHaveBeenCalled()
  })
})
