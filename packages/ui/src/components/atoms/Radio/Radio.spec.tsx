import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Radio } from './Radio'
import { RadioGroupContext, RadioGroupContextValue } from './Radio.context'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the real DOM state, not computed styles.
const circleOf = () => screen.getByRole('radio')
const dotOf = (radio: HTMLElement) => radio.nextElementSibling
const boxOf = (radio: HTMLElement) => radio.parentElement
const rowOf = (radio: HTMLElement) => radio.closest('label')

describe('Radio', () => {
  it('platform tokens F44: checked circle and dot are action/primary', () => {
    render(
      <Radio
        checked
        label="Primeira vez"
        onChange={() => {}}
        value="primeira"
      />
    )
    const radio = screen.getByRole('radio', { name: 'Primeira vez' })
    const dot = radio.nextElementSibling

    expect(radio).toHaveClass('checked:border-action-primary')
    expect(radio).not.toHaveClass('checked:border-neutral-999')
    expect(dot).toHaveClass('bg-current', 'text-action-primary')
  })

  it('A18 native radio in a label (C23)', async () => {
    const user = userEvent.setup()
    render(<Radio label="Primeira vez" name="tipo" value="primeira" />)
    const radio = screen.getByRole('radio', { name: 'Primeira vez' })

    expect(radio).toHaveAttribute('type', 'radio')
    expect(radio).toHaveAttribute('value', 'primeira')
    // invariant: criterion 18 of `.tasks/figma-audit-atoms.md` keeps the
    // 44px row on both platforms (Figma Radio 167:1944).
    expect(rowOf(radio)).toHaveClass('min-h-11', 'py-2.5')
    expect(rowOf(radio)?.className).not.toMatch(/panel:|in-data-\[viewport/)

    await user.click(screen.getByText('Primeira vez'))
    expect(radio).toBeChecked()
  })

  it('medium size (C24)', () => {
    render(<Radio label="Primeira vez" size="medium" value="primeira" />)
    const radio = circleOf()

    expect(boxOf(radio)).toHaveClass('size-6')
    expect(radio).toHaveClass(
      'size-5',
      'rounded-full',
      'border-2',
      'border-control',
      'bg-surface'
    )
    expect(screen.getByText('Primeira vez')).toHaveClass(
      'text-size-75',
      'font-medium'
    )
    expect(rowOf(radio)).toHaveClass('gap-2')
  })

  it.each([
    ['small', 'size-4', 'size-4', ['text-size-50']],
    ['large', 'size-10', 'size-9', ['text-size-100']]
  ] as const)(
    'A15 small and large sizes (C25): %s',
    (size, box, circle, labelClasses) => {
      render(<Radio label="Voltou" size={size} value="retorno" />)
      const radio = circleOf()

      expect(boxOf(radio)).toHaveClass(box)
      expect(radio).toHaveClass(circle)
      expect(screen.getByText('Voltou')).toHaveClass(...labelClasses)
    }
  )

  it.each([
    ['small', 'size-2'],
    ['medium', 'size-2.5'],
    ['large', 'size-4.5']
  ] as const)('A15 checked dot (C26): %s', (size, dot) => {
    const { rerender } = render(
      <Radio
        checked={false}
        label="Voltou"
        onChange={jest.fn()}
        size={size}
        value="retorno"
      />
    )
    const radio = circleOf()

    expect(radio).not.toBeChecked()
    expect(dotOf(radio)).toHaveClass(dot, 'scale-0', 'peer-checked:scale-100')
    expect(dotOf(radio)).toHaveClass(
      'rounded-full',
      'bg-current',
      'text-action-primary'
    )
    expect(radio).toHaveClass('checked:border-action-primary')

    rerender(
      <Radio
        checked
        label="Voltou"
        onChange={jest.fn()}
        size={size}
        value="retorno"
      />
    )
    expect(circleOf()).toBeChecked()
  })

  it('description (C27)', () => {
    render(
      <Radio
        description="Nunca participou de um GC ou culto"
        label="Primeira vez"
        value="primeira"
      />
    )
    const description = screen.getByText('Nunca participou de um GC ou culto')

    expect(description).toHaveClass(
      'text-size-50',
      'font-normal',
      'text-secondary'
    )
    expect(description.parentElement).toHaveClass('gap-0.5')
    expect(circleOf()).toHaveAccessibleDescription(
      'Nunca participou de um GC ou culto'
    )
  })

  it('hover and pressed (C28)', () => {
    render(<Radio label="Voltou" value="retorno" />)
    const radio = circleOf()

    expect(radio).toHaveClass(
      'not-disabled:not-checked:group-hover:border-neutral-83',
      'not-disabled:group-hover:bg-hover',
      'not-disabled:group-active:bg-selected',
      'duration-150',
      'ease-out'
    )
    expect(dotOf(radio)).toHaveClass('duration-150', 'ease-out')
  })

  // invariant: criterion 91 of `.tasks/figma-audit-atoms.md` - pressing an
  // unchecked radio turns its circle border/control (Figma Radio 167:1944).
  it('A91 an unchecked valid radio turns border-control while pressed', () => {
    render(<Radio label="Voltou" value="retorno" />)

    expect(circleOf()).toHaveClass(
      'not-disabled:not-checked:group-active:border-control'
    )
  })

  it('A91 an invalid radio keeps its red border while pressed', () => {
    const invalidGroup: RadioGroupContextValue = {
      disabled: false,
      invalid: true,
      name: 'grupo-ficticio',
      select: jest.fn(),
      size: 'small',
      value: null,
      variant: 'default'
    }
    render(
      <RadioGroupContext.Provider value={invalidGroup}>
        <Radio label="Voltou" value="retorno" />
      </RadioGroupContext.Provider>
    )

    expect(circleOf()).toHaveClass(
      'border-red-67',
      'not-disabled:not-checked:group-hover:border-red-67'
    )
    expect(circleOf()).not.toHaveClass(
      'not-disabled:not-checked:group-active:border-control'
    )
  })

  it('focus ring on the circle (C29)', async () => {
    const user = userEvent.setup()
    render(<Radio label="Voltou" value="retorno" />)
    const radio = circleOf()

    await user.tab()

    // why: the ring is the global `:focus-visible` outline (styles.spec);
    // the focused element must be the circle and must not suppress it.
    expect(radio).toHaveFocus()
    expect(radio).toHaveClass('appearance-none', 'rounded-full')
    expect(radio.className).not.toMatch(/outline-(none|0|hidden)/)
  })

  it('single choice by name (C30)', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Radio label="Primeira vez" name="tipo" value="primeira" />
        <Radio label="Voltou" name="tipo" value="retorno" />
      </>
    )
    const [first, second] = screen.getAllByRole('radio')

    await user.tab()
    expect(first).toHaveFocus()
    await user.keyboard(' ')
    expect(first).toBeChecked()

    await user.click(second)
    expect(second).toBeChecked()
    expect(first).not.toBeChecked()
  })

  it('disabled (C31)', async () => {
    const user = userEvent.setup()
    render(
      <Radio
        description="Nunca participou"
        disabled
        label="Primeira vez"
        value="primeira"
      />
    )
    const radio = circleOf()

    expect(radio).toBeDisabled()
    expect(radio).toHaveClass(
      'disabled:border-neutral-33',
      'disabled:bg-disabled',
      'disabled:cursor-not-allowed'
    )
    expect(dotOf(radio)).toHaveClass('peer-disabled:text-disabled')
    expect(rowOf(radio)).toHaveClass('text-disabled', 'cursor-not-allowed')
    expect(screen.getByText('Nunca participou')).toHaveClass('text-disabled')

    await user.tab()
    expect(radio).not.toHaveFocus()
    await user.click(screen.getByText('Primeira vez'))
    expect(radio).not.toBeChecked()
  })

  // invariant: criterion 102 - the large label is Figma Functional/Large
  // 18/28 (`f1`, node 14168:378), not the 18/32 of the old artifact.
  it('A102 the large label uses the f1 text style', () => {
    render(<Radio label="Voltou" size="large" value="retorno" />)

    expect(screen.getByText('Voltou')).toHaveClass(
      'font-sans',
      'font-medium',
      'text-size-100'
    )
    expect(screen.getByText('Voltou')).not.toHaveClass('leading-8')
  })
})
