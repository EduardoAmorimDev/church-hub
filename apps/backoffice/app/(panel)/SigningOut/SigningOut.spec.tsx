import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SigningOut } from './SigningOut'

describe('SigningOut', () => {
  it('keeps the focus, ignores Esc and sits above the toasts', async () => {
    const onKeyDown = jest.fn()
    render(
      <div onKeyDown={onKeyDown}>
        <button type="button">Painel atrás</button>
        <SigningOut />
        <button type="button">Aviso atrás</button>
      </div>
    )
    const cover = screen.getByRole('dialog', { name: 'Saindo…' })
    expect(screen.getByRole('status')).toHaveTextContent('Saindo…')
    expect(cover).toHaveClass('fixed', 'inset-0', 'z-70')
    await waitFor(() => expect(cover).toHaveFocus())

    await userEvent.tab()
    expect(cover).toHaveFocus()
    await userEvent.tab({ shift: true })
    expect(cover).toHaveFocus()

    onKeyDown.mockClear()
    await userEvent.keyboard('{Escape}')
    expect(onKeyDown).not.toHaveBeenCalled()
    expect(cover).toBeInTheDocument()
  })
})
