import { render, screen } from '@testing-library/react'
import { Icon } from '../Icon'
import { Tag } from './Tag'

describe('Tag', () => {
  it.each([
    ['large', ['text-size-75', 'rounded-10']],
    ['medium', ['text-size-50', 'rounded-lg']],
    ['small', ['text-size-25', 'rounded-md']]
  ] as const)('size %s uses its type and radius tokens', (size, expected) => {
    render(<Tag size={size}>Ativa</Tag>)

    expect(screen.getByText('Ativa')).toHaveClass(...expected)
  })

  it('A26 neutral is the outlined surface tag', () => {
    render(<Tag color="neutral">Ativa</Tag>)

    expect(screen.getByText('Ativa')).toHaveClass(
      'border',
      'border-default',
      'bg-surface',
      'text-secondary'
    )
  })

  it('renders its icons around the label', () => {
    render(
      <Tag endIcon={<Icon name="close" />} startIcon={<Icon name="check" />}>
        Ativa
      </Tag>
    )

    expect(screen.getByText('Ativa')).toHaveTextContent('checkAtivaclose')
  })

  // invariant: criterion 27 of `.tasks/figma-audit-atoms.md` (Figma Tag
  // 13354:6094, read 19/11/2026): fill and label per hue.
  it.each([
    ['red', 'bg-red-alpha/20', 'text-red-67'],
    ['orange', 'bg-orange-alpha/20', 'text-orange-50'],
    ['yellow', 'bg-yellow-alpha/20', 'text-yellow-50'],
    ['lime', 'bg-lime-alpha/20', 'text-lime-50'],
    ['green', 'bg-green-alpha/20', 'text-green-67'],
    ['cyan', 'bg-cyan-alpha/20', 'text-cyan-50'],
    ['blue', 'bg-blue-alpha/10', 'text-blue-67'],
    ['indigo', 'bg-indigo-alpha/10', 'text-indigo-83'],
    ['purple', 'bg-purple-alpha/10', 'text-purple-67'],
    ['pink', 'bg-pink-alpha/10', 'text-pink-67']
  ] as const)('A27 %s uses %s and %s', (color, fill, label) => {
    render(<Tag color={color}>Ativa</Tag>)

    expect(screen.getByText('Ativa')).toHaveClass(fill, label)
  })

  it.each([
    ['small', ['h-5', 'py-0.5', 'px-1', 'rounded-md'], 'text-icon-14!'],
    ['medium', ['h-6', 'py-1', 'px-1.5', 'rounded-lg'], 'text-icon-16!'],
    ['large', ['h-8', 'py-1', 'px-1.5', 'rounded-10'], 'text-icon-20!']
  ] as const)(
    'sizes: %s has its height, padding, radius and icon size',
    (size, boxClasses, iconClass) => {
      render(
        <Tag size={size} startIcon={<Icon name="check" />}>
          Ativa
        </Tag>
      )

      expect(screen.getByText('Ativa')).toHaveClass('gap-1', ...boxClasses)
      expect(screen.getByText('check')).toHaveClass(iconClass, 'text-current')
    }
  )

  it('A88 defaults to a small neutral inline span that does not wrap', () => {
    render(<Tag>Louvor</Tag>)
    const tag = screen.getByText('Louvor')

    expect(tag.tagName).toBe('SPAN')
    expect(tag).toHaveClass(
      'inline-flex',
      'whitespace-nowrap',
      'h-5',
      'text-size-25',
      'bg-surface',
      'border-default',
      'text-secondary'
    )
  })
})
