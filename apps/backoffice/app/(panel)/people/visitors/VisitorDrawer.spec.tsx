import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { VisitorDrawer } from './VisitorDrawer'

describe('VisitorDrawer shell', () => {
  it('reads "Detalhes do visitante" in view mode', () => {
    render(<VisitorDrawer mode="view" onClose={jest.fn()} visitorId="vis-07" />)

    expect(
      screen.getByRole('dialog', { name: 'Detalhes do visitante' })
    ).toBeInTheDocument()
  })

  it('reads "Editar visitante" in edit mode', () => {
    render(<VisitorDrawer mode="edit" onClose={jest.fn()} visitorId="vis-07" />)

    expect(
      screen.getByRole('dialog', { name: 'Editar visitante' })
    ).toBeInTheDocument()
  })

  it('stays closed without a visitor', () => {
    render(<VisitorDrawer mode="view" onClose={jest.fn()} visitorId={null} />)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('asks to close on Fechar', async () => {
    const onClose = jest.fn()
    render(<VisitorDrawer mode="view" onClose={onClose} visitorId="vis-07" />)

    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }))

    expect(onClose).toHaveBeenCalled()
  })
})
