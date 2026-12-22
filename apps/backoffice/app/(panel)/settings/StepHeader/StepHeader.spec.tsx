import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StepHeader } from './StepHeader'

describe('StepHeader', () => {
  it('ST16 shows the title and goes back', async () => {
    const onBack = jest.fn()
    render(<StepHeader onBack={onBack} title="Alterar senha" />)

    expect(
      screen.getByRole('heading', { level: 3, name: 'Alterar senha' })
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /Voltar/ }))
    expect(onBack).toHaveBeenCalledTimes(1)
  })

  it('ST59 disabled, Voltar does nothing', async () => {
    const onBack = jest.fn()
    render(<StepHeader disabled onBack={onBack} title="Alterar senha" />)

    await userEvent.click(screen.getByRole('button', { name: /Voltar/ }))
    expect(onBack).not.toHaveBeenCalled()
  })
})
