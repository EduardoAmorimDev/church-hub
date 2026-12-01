import { render, screen } from '@testing-library/react'
import { Icon } from '../Icon'
import { Button } from './Button'

describe('Button', () => {
  it('renders filled by default', () => {
    render(<Button>Salvar</Button>)

    expect(screen.getByRole('button', { name: 'Salvar' })).toHaveClass(
      'bg-action-primary'
    )
  })

  // invariant: criteria 41 and 42 of `.tasks/figma-audit-foundations.md`
  // (Figma Temas): the neutral colour binds to the platform tokens.
  it('High Neutral uses the platform tokens F41', () => {
    render(<Button>Salvar</Button>)

    expect(screen.getByRole('button', { name: 'Salvar' })).toHaveClass(
      'bg-action-primary',
      'text-on-primary',
      'not-disabled:hover:bg-action-primary-hover',
      'not-disabled:active:bg-action-primary-pressed'
    )
  })

  it.each([
    ['ghost', 'not-disabled:hover:bg-subtle-hover'],
    ['transparent', 'not-disabled:hover:bg-action-subtle']
  ] as const)(
    'Low and Flat Neutral use text-action F42: %s',
    (variant, hoverBackground) => {
      render(<Button variant={variant}>Salvar</Button>)

      expect(screen.getByRole('button', { name: 'Salvar' })).toHaveClass(
        'text-action',
        'not-disabled:hover:text-action-hover',
        'not-disabled:active:text-action-hover',
        hoverBackground
      )
    }
  )

  it.each([
    ['ghost', 'bg-subtle'],
    ['transparent', 'bg-transparent']
  ] as const)('applies the %s variant', (variant, expected) => {
    render(<Button variant={variant}>Salvar</Button>)
    const button = screen.getByRole('button', { name: 'Salvar' })

    expect(button).toHaveClass(expected)
    expect(button).not.toHaveClass('bg-action-primary')
  })

  it('keeps variant and size off the DOM', () => {
    render(
      <Button size="small" variant="ghost">
        Salvar
      </Button>
    )
    const button = screen.getByRole('button', { name: 'Salvar' })

    expect(button).not.toHaveAttribute('variant')
    expect(button).not.toHaveAttribute('size')
    expect(button).toHaveClass('px-3', 'py-2', 'rounded-lg')
  })

  it('resizes its icons to the button size', () => {
    render(
      <Button size="small" startIcon={<Icon name="add" />}>
        Adicionar
      </Button>
    )

    expect(screen.getByText('add')).toHaveClass('text-icon-16!')
  })
})

// invariant: criteria 1-8 of `.tasks/figma-audit-atoms.md` (Figma Button
// 6:151); the tags A01-A08 are the proofs named in the checklist.
describe('Button (Figma 6:151)', () => {
  it.each([
    ['small', ['h-10', 'px-3', 'py-2', 'rounded-lg'], 'text-size-50'],
    ['medium', ['h-12', 'px-4', 'py-3', 'rounded-xl'], 'text-size-75'],
    ['large', ['h-14', 'px-5', 'py-3.5', 'rounded-2xl'], 'text-size-100']
  ] as const)(
    'A01 sizes: %s has its fixed height, padding, radius and type',
    (size, boxClasses, textClass) => {
      render(<Button size={size}>Salvar</Button>)

      expect(screen.getByRole('button', { name: 'Salvar' })).toHaveClass(
        ...boxClasses
      )
      expect(screen.getByText('Salvar')).toHaveClass('font-medium', textClass)
    }
  )

  it('A01 small hit area extends 2px above and below to reach 44px', () => {
    render(<Button size="small">Salvar</Button>)

    expect(screen.getByRole('button')).toHaveClass(
      'relative',
      'after:absolute',
      'after:inset-x-0',
      'after:-inset-y-0.5'
    )
  })

  it.each([
    ['large', 'gap-2'],
    ['medium', 'gap-1.5'],
    ['small', 'gap-1']
  ] as const)('A02 icon-to-label gap: %s uses %s', (size, gap) => {
    render(<Button size={size}>Salvar</Button>)

    expect(screen.getByRole('button')).toHaveClass(gap)
  })

  it.each([
    ['large', 'text-icon-28!'],
    ['medium', 'text-icon-24!'],
    ['small', 'text-icon-16!']
  ] as const)('A03 icons: %s renders %s', (size, iconClass) => {
    render(
      <Button size={size} startIcon={<Icon name="add" />}>
        Salvar
      </Button>
    )

    expect(screen.getByText('add')).toHaveClass(iconClass)
  })

  it.each([
    ['accent', 'accent-solid'],
    ['positive', 'positive-solid'],
    ['destructive', 'danger-solid']
  ] as const)(
    'A04 filled %s hovers and presses with the semantic tokens',
    (color, token) => {
      render(<Button color={color}>Salvar</Button>)
      const button = screen.getByRole('button')

      expect(button).toHaveClass(
        `bg-${token}`,
        `not-disabled:hover:bg-${token}-hover`,
        `not-disabled:active:bg-${token}-pressed`
      )
      expect(button.className).not.toMatch(/blue-83|green-100|red-83/)
    }
  )

  it.each([
    ['accent', 'text-accent'],
    ['neutral', 'text-action'],
    ['positive', 'text-positive'],
    ['destructive', 'text-danger']
  ] as const)(
    'A05 ghost %s keeps the grey subtle fill and its content colour',
    (color, text) => {
      render(
        <Button color={color} variant="ghost">
          Salvar
        </Button>
      )
      const button = screen.getByRole('button')

      expect(button).toHaveClass(
        'bg-subtle',
        'not-disabled:hover:bg-subtle-hover',
        text
      )
      expect(button).not.toHaveClass('disabled:bg-disabled')
      expect(button.className).not.toMatch(/-alpha\//)
    }
  )

  it('A05 ghost accent hovers to text-link and neutral to text-action-hover', () => {
    const { rerender } = render(
      <Button color="accent" variant="ghost">
        Salvar
      </Button>
    )

    expect(screen.getByRole('button')).toHaveClass(
      'not-disabled:hover:text-link'
    )

    rerender(<Button variant="ghost">Salvar</Button>)

    expect(screen.getByRole('button')).toHaveClass(
      'not-disabled:hover:text-action-hover',
      'not-disabled:active:text-action-hover'
    )
  })

  it('A05 disabled ghost keeps bg-subtle with disabled content', () => {
    render(
      <Button disabled variant="ghost">
        Salvar
      </Button>
    )

    expect(screen.getByRole('button')).toHaveClass(
      'bg-subtle',
      'disabled:text-disabled'
    )
  })

  it('A06 ghost gains a 1px border-strong inner outline while pressed', () => {
    render(<Button variant="ghost">Salvar</Button>)

    expect(screen.getByRole('button')).toHaveClass(
      'not-disabled:active:inset-ring',
      'not-disabled:active:inset-ring-border-strong'
    )
  })

  it.each([
    ['accent', 'not-disabled:hover:bg-accent-subtle', 'text-accent'],
    ['neutral', 'not-disabled:hover:bg-action-subtle', 'text-action'],
    ['positive', 'not-disabled:hover:bg-hover', 'text-positive'],
    ['destructive', 'not-disabled:hover:bg-hover', 'text-danger']
  ] as const)(
    'A07 transparent %s has no resting fill and hovers with its token',
    (color, hover, text) => {
      render(
        <Button color={color} variant="transparent">
          Salvar
        </Button>
      )
      const button = screen.getByRole('button')

      expect(button).toHaveClass('bg-transparent', hover, text)
      expect(button).not.toHaveClass('not-disabled:hover:text-link')
    }
  )

  it.each([
    ['accent', ['not-disabled:active:inset-ring-accent-solid']],
    ['neutral', ['not-disabled:active:inset-ring-action-primary']],
    [
      'positive',
      [
        'not-disabled:active:inset-ring-border-strong',
        'not-disabled:active:bg-subtle'
      ]
    ],
    [
      'destructive',
      [
        'not-disabled:active:inset-ring-border-strong',
        'not-disabled:active:bg-subtle'
      ]
    ]
  ] as const)(
    'A08 transparent %s gains its 1px outline while pressed',
    (color, classes) => {
      render(
        <Button color={color} variant="transparent">
          Salvar
        </Button>
      )

      expect(screen.getByRole('button')).toHaveClass(
        'not-disabled:active:inset-ring',
        ...classes
      )
    }
  )

  it('type defaults to button and can be overridden', () => {
    const { rerender } = render(<Button>Salvar</Button>)

    expect(screen.getByRole('button')).toHaveAttribute('type', 'button')

    rerender(<Button type="submit">Salvar</Button>)

    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit')
  })

  it.each([
    ['filled', ['disabled:bg-disabled', 'disabled:text-disabled']],
    ['transparent', ['bg-transparent', 'disabled:text-disabled']]
  ] as const)('disabled per variant: %s', (variant, expected) => {
    render(
      <Button disabled variant={variant}>
        Salvar
      </Button>
    )
    const button = screen.getByRole('button')

    expect(button).toBeDisabled()
    expect(button).toHaveClass(...expected)
  })
})
