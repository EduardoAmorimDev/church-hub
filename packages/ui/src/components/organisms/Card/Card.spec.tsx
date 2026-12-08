import { render, screen } from '@testing-library/react'
import { Card, CardProps } from '.'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested; computed px live in styles.spec.ts (O057, O058).
const renderCard = (props: Partial<CardProps> = {}) => {
  render(
    <Card {...props}>
      <p>Grupo Exemplo</p>
      <p>Resumo da semana</p>
    </Card>
  )
  const root = screen.getByText('Grupo Exemplo').parentElement
  if (!root) throw new Error('the card has no root')
  return root
}

describe('Card', () => {
  it('O057 the root is a rounded-2xl column of stretched children with a 16px gap', () => {
    const root = renderCard()

    expect(root.tagName).toBe('DIV')
    expect(root).toHaveClass(
      'flex',
      'flex-col',
      'items-stretch',
      'gap-4',
      'rounded-2xl'
    )
    expect(root.children).toHaveLength(2)
  })

  it('O057 outlined is the default: bg-surface with a 1px border-default', () => {
    const root = renderCard()

    expect(root).toHaveClass('bg-surface', 'border', 'border-default')
    expect(root).not.toHaveClass('bg-subtle')
  })

  it('O057 filled is bg-subtle without a border', () => {
    const root = renderCard({ variant: 'filled' })

    expect(root).toHaveClass('bg-subtle')
    expect(root).not.toHaveClass('border')
    expect(root).not.toHaveClass('border-default')
    expect(root).not.toHaveClass('bg-surface')
  })

  it.each([
    ['compact', 'p-3'],
    ['default', 'p-4'],
    ['comfortable', 'p-6']
  ] as const)('O058 padding %s applies %s', (padding, expected) => {
    expect(renderCard({ padding })).toHaveClass(expected)
  })

  it('O058 without padding the card uses default (p-4)', () => {
    const root = renderCard()

    expect(root).toHaveClass('p-4')
    expect(root).not.toHaveClass('p-3')
  })

  it('O057 className is merged onto the root', () => {
    expect(renderCard({ className: 'w-full' })).toHaveClass('w-full', 'gap-4')
  })
})
