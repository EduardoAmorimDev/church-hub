import { render, screen } from '@testing-library/react'
import { ConflictAlert } from './ConflictAlert'
import { FAKE_CHANGES } from '~/test/requests'

describe('ConflictAlert', () => {
  it('CR95 says what changed in the Painel, in the full width of its place', () => {
    const { container } = render(
      <ConflictAlert
        change={{
          ...FAKE_CHANGES.telefone,
          alteradoNoPainelEm: '2026-12-09T13:00:00.000Z'
        }}
      />
    )

    expect(
      screen.getByText(
        /O telefone foi alterado no Painel em 09\/12, depois do pedido\. Aprovar substitui o valor atual\./
      )
    ).toBeInTheDocument()
    expect(container.firstElementChild).toHaveClass('max-w-none')
  })

  it('CR95 is nothing without a change in the Painel', () => {
    const { container } = render(
      <ConflictAlert change={FAKE_CHANGES.telefone} />
    )
    expect(container).toBeEmptyDOMElement()
  })
})
