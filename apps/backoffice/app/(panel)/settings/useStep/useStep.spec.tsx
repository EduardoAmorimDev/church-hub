import { renderStep } from '~/test/settingsStep'
import { useStep } from './useStep'

function Example({ label }: { label: string }) {
  useStep({ primary: { label }, dirty: true })
  return null
}

describe('useStep', () => {
  it('ST15 publishes its footer and that it is dirty', () => {
    const { step } = renderStep(<Example label="Salvar" />)

    expect(step()).toEqual({ primary: { label: 'Salvar' }, dirty: true })
  })
})
