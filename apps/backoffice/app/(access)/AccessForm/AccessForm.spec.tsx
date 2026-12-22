import { fireEvent, render, screen } from '@testing-library/react'
import { inDocumentOrder } from '~/test/order'
import { AccessForm } from './AccessForm'

type Props = Partial<Parameters<typeof AccessForm>[0]>

const form = (props: Props = {}) => (
  <AccessForm
    busy={false}
    busyLabel="Enviando…"
    label="Formulário"
    onSubmit={jest.fn()}
    submitLabel="Enviar"
    {...props}
  >
    <input aria-label="Campo" name="campo" />
  </AccessForm>
)

describe('AccessForm', () => {
  it('SI39 locks the fields and names the wait while busy', () => {
    const onSubmit = jest.fn()
    render(form({ busy: true, onSubmit }))

    expect(screen.getByRole('button', { name: 'Enviando…' })).toBeDisabled()
    expect(screen.getByRole('textbox')).toBeDisabled()
    fireEvent.submit(screen.getByRole('form'))
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('SI10 blocked stops the send and leaves the fields editable', () => {
    const onSubmit = jest.fn()
    render(form({ blocked: true, onSubmit }))

    expect(screen.getByRole('button', { name: 'Enviar' })).toBeDisabled()
    expect(screen.getByRole('textbox')).toBeEnabled()
    fireEvent.submit(screen.getByRole('form'))
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('SI43 never sends the fields in the URL, not even before React', () => {
    render(form())

    expect(screen.getByRole('form')).toHaveAttribute('method', 'post')
  })

  it('SI7 SI8 SI9 SI12 the alert comes before the fields', () => {
    render(form({ alert: <p role="alert">Erro</p> }))

    expect(
      inDocumentOrder([
        screen.getByRole('alert'),
        screen.getByRole('textbox'),
        screen.getByRole('button')
      ])
    ).toBe(true)
  })

  it('gives the focus back to the field named, or to the button', () => {
    const { rerender } = render(form({ busy: true }))
    rerender(form({ focusName: 'campo' }))
    expect(screen.getByRole('textbox')).toHaveFocus()

    rerender(form({ busy: true }))
    rerender(form())
    expect(screen.getByRole('button')).toHaveFocus()
  })
})
