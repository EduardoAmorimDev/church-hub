import fs from 'node:fs'
import path from 'node:path'
import { render, screen } from '@testing-library/react'
import { Label } from './Label'

const rowOf = (text: string) => {
  const row = screen.getByText(text).parentElement
  if (!row) throw new Error('the label renders inside a row')
  return row
}

describe('Label', () => {
  it.each([
    ['small', 'text-size-25'],
    ['medium', 'text-size-75'],
    ['large', 'text-size-75']
  ] as const)(
    'M015 %s renders a Body 400 text-primary <label> (%s)',
    (size, typeClass) => {
      render(<Label size={size}>Nome fictício</Label>)
      const label = screen.getByText('Nome fictício')

      expect(label.tagName).toBe('LABEL')
      expect(label).toHaveClass(
        'font-sans',
        'font-normal',
        'text-primary',
        typeClass
      )
    }
  )

  it('M015 the small label is p3, not the medium size', () => {
    render(<Label size="small">Nome fictício</Label>)

    expect(screen.getByText('Nome fictício')).not.toHaveClass('text-size-75')
  })

  it('C31 optional={false} renders the bare label, with no "*"', () => {
    const { container } = render(
      <Label htmlFor="campo" optional={false} size="small">
        Nome fictício
      </Label>
    )

    expect(container).not.toHaveTextContent('*')
    expect(screen.queryByText('*')).not.toBeInTheDocument()
    expect(container.firstElementChild?.tagName).toBe('LABEL')
    expect(container.firstElementChild).toHaveTextContent(/^Nome fictício$/)
    expect(container.firstElementChild).toHaveAttribute('for', 'campo')
  })

  it('C31 a required label with a tooltip keeps the row without "*"', () => {
    const { container } = render(
      <Label optional={false} tooltip="Ajuda fictícia">
        Nome fictício
      </Label>
    )

    expect(rowOf('Nome fictício')).toHaveClass('flex', 'gap-1')
    expect(container).not.toHaveTextContent('*')
  })

  it.each([
    ['small', 'text-size-25'],
    ['medium', 'text-size-75'],
    ['large', 'text-size-75']
  ] as const)(
    'M016 %s shows "Opcional" without parentheses in the label style, text-secondary, right-aligned',
    (size, typeClass) => {
      render(
        <Label optional size={size}>
          Apelido fictício
        </Label>
      )
      const note = screen.getByText('Opcional')

      expect(note).toHaveTextContent(/^Opcional$/)
      expect(note).toHaveClass('ml-auto', 'text-secondary', typeClass)
      expect(screen.queryByText('(Opcional)')).not.toBeInTheDocument()
    }
  )

  it('M016 the help icon comes after "Opcional", at the end of the row', () => {
    render(
      <Label optional tooltip="Ajuda fictícia">
        Apelido fictício
      </Label>
    )
    const row = rowOf('Apelido fictício')
    const note = screen.getByText('Opcional')
    const icon = screen.getByText('info')

    expect(
      note.compareDocumentPosition(icon) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
    expect(row.lastElementChild).toContainElement(icon)
    expect(row.lastElementChild).not.toContainElement(note)
  })

  it.each([
    ['small', 'text-icon-16!'],
    ['medium', 'text-icon-20!'],
    ['large', 'text-icon-18!']
  ] as const)(
    'M017 %s draws the filled info help icon in text-secondary at %s',
    (size, iconClass) => {
      render(
        <Label size={size} tooltip="Ajuda fictícia">
          Nome fictício
        </Label>
      )
      const icon = screen.getByText('info')

      expect(icon).toHaveClass('text-secondary', iconClass)
      expect(icon.style.fontVariationSettings).toContain("'FILL' 1")
    }
  )

  it('M017 the large help icon drops the 20px glyph', () => {
    render(
      <Label size="large" tooltip="Ajuda fictícia">
        Nome fictício
      </Label>
    )

    expect(screen.getByText('info')).not.toHaveClass('text-icon-20!')
  })

  it.each([
    ['error', 'text-danger'],
    ['success', 'text-positive'],
    ['disabled', 'text-disabled']
  ] as const)('M019 state %s colours only the label text', (state, colour) => {
    render(
      <Label optional={false} state={state}>
        Nome fictício
      </Label>
    )

    expect(screen.getByText('Nome fictício')).toHaveClass(colour)
    expect(screen.queryByText('*')).not.toBeInTheDocument()
  })

  it('M010 disabled dims "Opcional" and the help icon', () => {
    render(
      <Label optional state="disabled" tooltip="Ajuda fictícia">
        Apelido fictício
      </Label>
    )

    expect(screen.getByText('Opcional')).toHaveClass('text-disabled')
    expect(screen.getByText('info')).toHaveAttribute('data-disabled', 'true')
  })

  it('M002 without optional or tooltip renders a bare <label>', () => {
    const { container } = render(<Label htmlFor="campo">Nome fictício</Label>)

    expect(container.firstElementChild?.tagName).toBe('LABEL')
    expect(container.firstElementChild).toHaveAttribute('for', 'campo')
  })

  it.each([
    ['default', 'text-primary', 'text-secondary'],
    ['error', 'text-danger', 'text-secondary'],
    ['success', 'text-positive', 'text-secondary'],
    ['disabled', 'text-disabled', 'text-disabled']
  ] as const)(
    'M091 state %s only colours the text (%s); the optional mark stays %s',
    (state, textColor, optionalColor) => {
      render(
        <Label optional size="small" state={state} tooltip="Ajuda fictícia">
          Nome
        </Label>
      )

      expect(screen.getByText('Nome')).toHaveClass(textColor, 'text-size-25')
      expect(screen.getByText('Opcional')).toHaveClass(optionalColor)
      expect(screen.getByText('info')).toHaveClass('text-secondary')
    }
  )

  it('M091 the Label atom imports no molecule', () => {
    const source = fs.readFileSync(path.join(__dirname, 'Label.tsx'), 'utf8')

    expect(source).not.toMatch(/molecules|organisms/)
  })
})
