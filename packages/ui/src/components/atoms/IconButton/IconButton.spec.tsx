import { render, screen } from '@testing-library/react'
import { Icon } from '../Icon'
import { IconButton } from './IconButton'

describe('IconButton', () => {
  it.each([
    ['small', ['size-10', 'p-2', 'rounded-lg'], 'text-icon-16!'],
    ['medium', ['size-12', 'p-3', 'rounded-xl'], 'text-icon-24!'],
    ['large', ['size-14', 'p-3.5', 'rounded-2xl'], 'text-icon-28!']
  ] as const)(
    'A03 square sizes: %s is a fixed square with its icon size',
    (size, boxClasses, iconClass) => {
      render(
        <IconButton aria-label="Editar" size={size}>
          <Icon name="edit" />
        </IconButton>
      )

      expect(screen.getByRole('button', { name: 'Editar' })).toHaveClass(
        ...boxClasses
      )
      expect(screen.getByText('edit')).toHaveClass(iconClass)
    }
  )

  it('High Neutral uses the platform tokens F41', () => {
    render(
      <IconButton aria-label="Editar">
        <Icon name="edit" />
      </IconButton>
    )

    expect(screen.getByRole('button', { name: 'Editar' })).toHaveClass(
      'bg-action-primary',
      'text-on-primary',
      'not-disabled:hover:bg-action-primary-hover',
      'not-disabled:active:bg-action-primary-pressed'
    )
  })

  // invariant: criterion 3 of `.tasks/figma-audit-atoms.md` moves the medium
  // icon from 20 to 24px (Figma Icon only 48px, 6:151); F51 keeps its tag.
  it('without size the icon follows the medium button F51', () => {
    render(
      <IconButton aria-label="Editar">
        <Icon name="edit" />
      </IconButton>
    )

    expect(screen.getByRole('button', { name: 'Editar' })).toHaveClass(
      'size-12'
    )
    expect(screen.getByText('edit')).toHaveClass('text-icon-24!')
  })

  it.each([
    [
      'filled',
      'accent',
      ['bg-accent-solid', 'not-disabled:hover:bg-accent-solid-hover']
    ],
    [
      'filled',
      'destructive',
      ['bg-danger-solid', 'not-disabled:active:bg-danger-solid-pressed']
    ],
    ['ghost', 'accent', ['bg-subtle', 'text-accent']],
    ['ghost', 'neutral', ['bg-subtle', 'text-action']],
    [
      'transparent',
      'positive',
      ['bg-transparent', 'not-disabled:hover:bg-hover']
    ]
  ] as const)(
    'shares the button matrix: %s + %s',
    (variant, color, classes) => {
      const { rerender } = render(
        <IconButton aria-label="Editar" color={color} variant={variant}>
          <Icon name="edit" />
        </IconButton>
      )
      const button = screen.getByRole('button', { name: 'Editar' })

      expect(button).toHaveClass(...classes)
      expect(screen.getByText('edit')).toHaveClass('text-current')

      rerender(
        <IconButton
          aria-label="Editar"
          color={color}
          disabled
          variant={variant}
        >
          <Icon name="edit" />
        </IconButton>
      )

      expect(button).toHaveClass('disabled:text-disabled')
      if (variant === 'filled')
        expect(button).toHaveClass('disabled:bg-disabled')
      else expect(button).not.toHaveClass('disabled:bg-disabled')
    }
  )

  it('A01 small hit area extends 2px above and below to reach 44px', () => {
    render(
      <IconButton aria-label="Editar" size="small">
        <Icon name="edit" />
      </IconButton>
    )

    expect(screen.getByRole('button', { name: 'Editar' })).toHaveClass(
      'relative',
      'after:absolute',
      'after:inset-x-0',
      'after:-inset-y-0.5'
    )
  })

  it('defaults to type="button"', () => {
    render(
      <IconButton aria-label="Editar">
        <Icon name="edit" />
      </IconButton>
    )

    expect(screen.getByRole('button', { name: 'Editar' })).toHaveAttribute(
      'type',
      'button'
    )
  })
})
