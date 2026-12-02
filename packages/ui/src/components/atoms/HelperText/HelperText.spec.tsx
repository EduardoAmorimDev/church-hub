import { render, screen } from '@testing-library/react'
import { HelperText } from './HelperText'

describe('HelperText', () => {
  it.each([
    ['default', 'text-secondary'],
    ['error', 'text-danger'],
    ['success', 'text-positive']
  ] as const)(
    'M002 state %s renders a p2 <p> in %s with no icon',
    (state, colour) => {
      render(<HelperText state={state}>Texto fictício</HelperText>)
      const helper = screen.getByText('Texto fictício')

      expect(helper.tagName).toBe('P')
      expect(helper).toHaveClass(
        'font-sans',
        'font-normal',
        'text-size-50',
        colour
      )
      expect(helper.children).toHaveLength(0)
    }
  )

  it('M002 the default state is text-secondary', () => {
    render(<HelperText>Texto fictício</HelperText>)

    expect(screen.getByText('Texto fictício')).toHaveClass('text-secondary')
  })

  it.each(['text-neutral-67', 'text-red-67', 'text-green-67'])(
    'M018 no state uses the raw ramp %s',
    ramp => {
      render(
        <>
          <HelperText>Padrão fictício</HelperText>
          <HelperText state="error">Erro fictício</HelperText>
          <HelperText state="success">Sucesso fictício</HelperText>
        </>
      )
      ;['Padrão fictício', 'Erro fictício', 'Sucesso fictício'].forEach(text =>
        expect(screen.getByText(text)).not.toHaveClass(ramp)
      )
    }
  )

  it('M002 passes the id and props through for aria-describedby', () => {
    render(<HelperText id="ajuda-ficticia">Texto fictício</HelperText>)

    expect(screen.getByText('Texto fictício')).toHaveAttribute(
      'id',
      'ajuda-ficticia'
    )
  })
})
