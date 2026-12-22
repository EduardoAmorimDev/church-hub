import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Indicator } from './Indicator'

describe('Indicator — C20: the default state', () => {
  it('C20 shows the value and label as one button that calls onOpen once', async () => {
    const onOpen = jest.fn()
    render(<Indicator label="Membros sem GC" onOpen={onOpen} value={37} />)

    const button = screen.getByRole('button')
    expect(button).toHaveTextContent('37')
    expect(button).toHaveTextContent('Membros sem GC')

    await userEvent.click(button)

    expect(onOpen).toHaveBeenCalledTimes(1)
  })
})

describe('Indicator — C21: collecting data', () => {
  it('C21 shows "—", the label and the meta, with no button', () => {
    render(
      <Indicator
        label="Presença média"
        meta="Coletando dados · 3 de 8 semanas"
        onOpen={jest.fn()}
        onRetry={jest.fn()}
        state="collecting"
        value={86}
      />
    )

    expect(screen.getByText('—')).toBeInTheDocument()
    expect(screen.getByText('Presença média')).toBeInTheDocument()
    expect(
      screen.getByText('Coletando dados · 3 de 8 semanas')
    ).toBeInTheDocument()
    expect(screen.queryByText('86')).toBeNull()
    expect(screen.queryByText('Tentar novamente')).toBeNull()
    expect(screen.queryByRole('button')).toBeNull()
  })
})

describe('Indicator — C22: the error state', () => {
  it('C22 shows "Indisponível" and "Tentar novamente", which calls onRetry', async () => {
    const onRetry = jest.fn()
    render(
      <Indicator
        label="Muitas faltas"
        onRetry={onRetry}
        state="error"
        value={131}
      />
    )

    expect(screen.getByText('Indisponível')).toBeInTheDocument()
    expect(screen.queryByText('131')).toBeNull()

    await userEvent.click(
      screen.getByRole('button', { name: 'Tentar novamente' })
    )

    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})
