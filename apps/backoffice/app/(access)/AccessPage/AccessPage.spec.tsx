import { render, screen } from '@testing-library/react'
import { AccessPage } from './AccessPage'

describe('AccessPage', () => {
  it('SI2 is a 354px column in the centre from 768px, the width below it', () => {
    render(
      <AccessPage description={['Frase um.', 'Frase dois.']} title="Título">
        <p>conteúdo</p>
      </AccessPage>
    )

    const main = screen.getByRole('main')
    expect(main).toHaveClass('px-4', 'pt-14', 'md:justify-center')
    expect(main.firstElementChild).toHaveClass('w-full', 'md:w-88.5')
    expect(
      screen.getByRole('img', { name: 'Igreja Batista Filadélfia de Canoas' })
    ).toHaveClass('h-10')
    expect(main).toHaveTextContent('TítuloFrase um.Frase dois.conteúdo')
  })

  it('moves the focus to the title only when asked to', () => {
    const { rerender } = render(
      <AccessPage description="Frase." title="Um">
        {null}
      </AccessPage>
    )
    expect(document.body).toHaveFocus()

    rerender(
      <AccessPage description="Frase." focusTitle title="Dois">
        {null}
      </AccessPage>
    )
    expect(
      screen.getByRole('heading', { name: 'Dois' }).parentElement
    ).toHaveFocus()
  })
})
