import { render, screen } from '@testing-library/react'
import { Icon } from '../Icon'
import { CircularButton } from './CircularButton'

// invariant: criteria 70-72 of `.tasks/figma-audit-atoms.md` (Figma Circular
// button 14291:723); tags A70-A72 are the checklist proofs.
const circleOf = () => screen.getByText('call').parentElement

describe('CircularButton', () => {
  it('A70 is a column button: 56px circle, 24px icon and the label as name', () => {
    render(<CircularButton icon={<Icon name="call" />} label="Ligar" />)
    const button = screen.getByRole('button', { name: 'Ligar' })

    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveClass('flex-col', 'items-center', 'gap-2')
    expect(circleOf()).toHaveClass('size-14', 'rounded-full')
    expect(screen.getByText('call')).toHaveClass('text-icon-24!')
    expect(screen.getByText('Ligar')).toHaveClass('text-size-50', 'font-normal')
  })

  it.each([
    [
      'filled',
      'neutral',
      [
        'bg-action-primary',
        'text-on-primary',
        'group-hover:bg-action-primary-hover',
        'group-active:bg-action-primary-pressed'
      ],
      'text-primary'
    ],
    [
      'ghost',
      'neutral',
      [
        'bg-subtle',
        'text-primary',
        'group-hover:bg-subtle-hover',
        'group-active:bg-selected'
      ],
      'text-primary'
    ],
    [
      'filled',
      'destructive',
      [
        'bg-danger-solid',
        'text-on-danger',
        'group-hover:bg-danger-solid-hover',
        'group-active:bg-danger-solid-pressed'
      ],
      'text-danger'
    ],
    ['ghost', 'destructive', ['bg-danger-subtle', 'text-danger'], 'text-danger']
  ] as const)(
    'A71 %s %s paints its circle and label',
    (variant, color, circle, label) => {
      render(
        <CircularButton
          color={color}
          icon={<Icon name="call" />}
          label="Ligar"
          variant={variant}
        />
      )

      expect(circleOf()).toHaveClass(...circle)
      expect(screen.getByText('Ligar')).toHaveClass(label)
    }
  )

  it('A71 disabled greys the circle, icon and label', () => {
    render(
      <CircularButton disabled icon={<Icon name="call" />} label="Ligar" />
    )

    expect(screen.getByRole('button')).toBeDisabled()
    expect(circleOf()).toHaveClass('bg-disabled', 'text-disabled')
    expect(circleOf()).not.toHaveClass('group-hover:bg-action-primary-hover')
    expect(screen.getByText('Ligar')).toHaveClass('text-disabled')
  })

  it('A72 a hidden label becomes the aria-label', () => {
    render(
      <CircularButton hideLabel icon={<Icon name="call" />} label="Ligar" />
    )

    expect(screen.getByRole('button', { name: 'Ligar' })).toHaveAttribute(
      'aria-label',
      'Ligar'
    )
    expect(screen.queryByText('Ligar')).not.toBeInTheDocument()
  })
})
