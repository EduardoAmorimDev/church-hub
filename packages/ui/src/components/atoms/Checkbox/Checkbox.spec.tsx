import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { Checkbox } from './Checkbox'

// why: jsdom loads no Tailwind CSS and has no cascade, so these specs assert
// the utility classes requested and real DOM state, not computed colours.

// A tiny controlled wrapper so click/keyboard interaction tests can assert
// the resulting `checked` value actually round-trips through `onCheckedChange`.
function ControlledCheckbox(
  props: Omit<Parameters<typeof Checkbox>[0], 'checked' | 'onCheckedChange'> & {
    defaultCheckedValue?: boolean
  }
) {
  const { defaultCheckedValue = false, ...rest } = props
  const [checked, setChecked] = useState(defaultCheckedValue)
  return <Checkbox {...rest} checked={checked} onCheckedChange={setChecked} />
}

describe('Checkbox', () => {
  it('platform tokens F43: checked and indeterminate boxes are action/primary, the glyph on/primary', () => {
    const { rerender } = render(<Checkbox checked label="Termos" />)

    expect(screen.getByRole('checkbox')).toHaveClass(
      'not-disabled:data-[state=checked]:border-action-primary',
      'not-disabled:data-[state=checked]:bg-action-primary',
      'not-disabled:data-[state=indeterminate]:border-action-primary',
      'not-disabled:data-[state=indeterminate]:bg-action-primary'
    )
    expect(screen.getByText('check')).toHaveClass('text-on-primary')

    rerender(<Checkbox checked label="Termos" state="error" />)
    expect(screen.getByRole('checkbox')).not.toHaveClass(
      'not-disabled:data-[state=checked]:bg-action-primary'
    )
    expect(screen.getByText('check')).not.toHaveClass('text-on-primary')

    rerender(<Checkbox checked label="Termos" state="success" />)
    expect(screen.getByRole('checkbox')).toHaveClass(
      'not-disabled:data-[state=checked]:border-green-83',
      'not-disabled:data-[state=checked]:bg-positive-solid'
    )
    expect(screen.getByRole('checkbox')).not.toHaveClass(
      'not-disabled:data-[state=checked]:bg-action-primary'
    )
    expect(screen.getByText('check')).not.toHaveClass('text-on-primary')
  })

  // --- User Story 1: sizes, optional label/helperText, toggling ---------

  describe('sizes (FR-001, FR-004)', () => {
    it.each([
      ['small', 'size-4', 'rounded-sm', 'text-size-50'],
      ['medium', 'size-5', 'rounded-md', 'text-size-75'],
      ['large', 'size-9', 'rounded-md', 'text-size-100']
    ] as const)(
      'A09 size=%s renders a %s box with %s corners and %s label text',
      (size, boxClass, radiusClass, labelTextClass) => {
        render(<Checkbox label="Aceito os termos" size={size} />)
        const control = screen.getByRole('checkbox')
        expect(control.className).toContain(boxClass)
        expect(control.className).toContain(radiusClass)
        expect(screen.getByText('Aceito os termos').className).toContain(
          labelTextClass
        )
      }
    )
  })

  describe('optional label/helperText (FR-002, FR-003)', () => {
    it('renders only the checkbox control when neither label nor helperText is given', () => {
      render(<Checkbox />)
      expect(screen.getByRole('checkbox')).toBeInTheDocument()
      expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
      // No other text nodes besides the (empty) control itself.
      expect(document.body.querySelectorAll('label').length).toBe(0)
    })

    it('renders the label when given', () => {
      render(<Checkbox label="Receber novidades" />)
      expect(screen.getByText('Receber novidades')).toBeInTheDocument()
    })

    it('renders the helper text when given', () => {
      render(<Checkbox helperText="Você pode alterar isso depois" />)
      expect(
        screen.getByText('Você pode alterar isso depois')
      ).toBeInTheDocument()
    })

    it('renders neither label nor helper text when omitted, even together', () => {
      render(<Checkbox />)
      expect(screen.queryByText(/./)).not.toBeInTheDocument()
    })
  })

  describe('toggling (FR-010, FR-012, FR-013)', () => {
    it('toggles via clicking the control itself', async () => {
      const user = userEvent.setup()
      render(<ControlledCheckbox label="Aceito" />)
      const control = screen.getByRole('checkbox')
      expect(control).not.toBeChecked()

      await user.click(control)

      expect(control).toBeChecked()
      expect(control).toHaveAttribute('data-state', 'checked')
    })

    it('toggles via clicking the associated label', async () => {
      const user = userEvent.setup()
      render(<ControlledCheckbox label="Aceito os termos" />)
      const control = screen.getByRole('checkbox')

      await user.click(screen.getByText('Aceito os termos'))

      expect(control).toBeChecked()
    })

    it('is reachable by keyboard and toggles on Space', async () => {
      const user = userEvent.setup()
      render(<ControlledCheckbox label="Aceito" />)
      const control = screen.getByRole('checkbox')

      await user.tab()
      expect(control).toHaveFocus()

      await user.keyboard(' ')

      expect(control).toBeChecked()
    })

    it('requests a visible focus-visible ring, checked or not (FR-012)', () => {
      // why: criterion 4 moved the ring to the global `:focus-visible`
      // outline in styles.css, so the control must never suppress it.
      const { rerender } = render(<Checkbox checked={false} />)
      let control = screen.getByRole('checkbox')
      expect(control.className).not.toMatch(/outline-(none|0|hidden)/)

      rerender(<Checkbox checked />)
      control = screen.getByRole('checkbox')
      expect(control.className).not.toMatch(/outline-(none|0|hidden)/)
    })
  })

  // --- User Story 2: state-driven colors ---------------------------------

  describe('state colors (FR-007, FR-008)', () => {
    it('default state: unchecked shows the control border, checked shows action/primary F43', () => {
      const { rerender } = render(<Checkbox checked={false} />)
      let control = screen.getByRole('checkbox')
      expect(control.className).toContain(
        'not-disabled:data-[state=unchecked]:border-control'
      )

      rerender(<Checkbox checked />)
      control = screen.getByRole('checkbox')
      expect(control.className).toContain(
        'not-disabled:data-[state=checked]:bg-action-primary'
      )
    })

    it('error state: unchecked border danger-solid (red-67), checked background danger-solid', () => {
      render(<Checkbox state="error" />)
      const control = screen.getByRole('checkbox')
      expect(control.className).toContain(
        'not-disabled:data-[state=unchecked]:border-red-67'
      )
      expect(control.className).toContain(
        'not-disabled:data-[state=checked]:bg-danger-solid'
      )
    })

    it('success state: unchecked border positive-solid (green-83), checked background positive-solid', () => {
      render(<Checkbox state="success" />)
      const control = screen.getByRole('checkbox')
      expect(control.className).toContain(
        'not-disabled:data-[state=unchecked]:border-green-83'
      )
      expect(control.className).toContain(
        'not-disabled:data-[state=checked]:bg-positive-solid'
      )
    })

    it('M018 helper text is text-danger for error and text-positive for success, but label stays text-primary regardless of state', () => {
      const { rerender } = render(
        <Checkbox helperText="Campo obrigatório" label="Termos" state="error" />
      )
      expect(screen.getByText('Campo obrigatório')).toHaveClass('text-danger')
      expect(screen.getByText('Campo obrigatório')).not.toHaveClass(
        'text-red-67'
      )
      expect(screen.getByText('Termos').className).toContain('text-primary')

      rerender(
        <Checkbox helperText="Tudo certo" label="Termos" state="success" />
      )
      expect(screen.getByText('Tudo certo')).toHaveClass('text-positive')
      expect(screen.getByText('Tudo certo')).not.toHaveClass('text-green-67')
      expect(screen.getByText('Termos').className).toContain('text-primary')
    })
  })

  // --- User Story 3: indeterminate ---------------------------------------

  describe('indeterminate (FR-005)', () => {
    it('renders the dash glyph instead of the checkmark', () => {
      render(<Checkbox indeterminate />)
      const control = screen.getByRole('checkbox')
      expect(control).toBePartiallyChecked()
      expect(control).toHaveAttribute('data-state', 'indeterminate')
      expect(screen.getByText('remove')).toBeInTheDocument()
      expect(screen.queryByText('check')).not.toBeInTheDocument()
    })

    it('takes precedence over checked=true', () => {
      render(<Checkbox checked indeterminate />)
      const control = screen.getByRole('checkbox')
      expect(control).toHaveAttribute('data-state', 'indeterminate')
      expect(screen.getByText('remove')).toBeInTheDocument()
      expect(screen.queryByText('check')).not.toBeInTheDocument()
    })

    it('shows the checkmark (not the dash) when checked and not indeterminate', () => {
      render(<Checkbox checked />)
      expect(screen.getByText('check')).toBeInTheDocument()
      expect(screen.queryByText('remove')).not.toBeInTheDocument()
    })
  })

  // --- User Story 4: disabled ---------------------------------------------

  describe('disabled (FR-009, FR-011, Clarifications Q1)', () => {
    it('checked + disabled shows the bg-disabled background and text-disabled glyph', () => {
      render(<Checkbox checked disabled />)
      const control = screen.getByRole('checkbox')
      expect(control.className).toContain('bg-disabled')
      expect(screen.getByText('check').className).toContain('text-disabled')
    })

    it('unchecked + disabled shows the bg-disabled background with no glyph', () => {
      render(<Checkbox checked={false} disabled />)
      const control = screen.getByRole('checkbox')
      expect(control.className).toContain('bg-disabled')
      expect(screen.queryByText('check')).not.toBeInTheDocument()
      expect(screen.queryByText('remove')).not.toBeInTheDocument()
    })

    it('indeterminate + disabled shows the bg-disabled background and the dash glyph', () => {
      render(<Checkbox disabled indeterminate />)
      const control = screen.getByRole('checkbox')
      expect(control.className).toContain('bg-disabled')
      expect(screen.getByText('remove')).toBeInTheDocument()
    })

    it('disabled + state="error" gates the error ring behind not-disabled: so it never visually applies', () => {
      // hazard: tv() keeps the error border class; only the `not-disabled:`
      // scope stops it painting red on a disabled control (research.md R3b).
      render(<Checkbox disabled state="error" />)
      const control = screen.getByRole('checkbox')
      const classTokens = control.className.split(/\s+/)
      const ringTokens = classTokens.filter(token =>
        token.includes('border-red-67')
      )
      expect(ringTokens.length).toBeGreaterThan(0)
      expect(ringTokens.every(token => token.startsWith('not-disabled:'))).toBe(
        true
      )
      expect(control.className).toContain('bg-disabled')
    })

    it('M018 dims the label to text-disabled and keeps the helper text-secondary while disabled, for any state', () => {
      render(
        <Checkbox
          disabled
          helperText="Indisponível"
          label="Aceito"
          state="success"
        />
      )
      expect(screen.getByText('Aceito').className).toContain('text-disabled')
      expect(screen.getByText('Indisponível')).toHaveClass('text-secondary')
      expect(screen.getByText('Indisponível')).not.toHaveClass(
        'text-neutral-67'
      )
    })

    it('does not toggle when clicked', async () => {
      const user = userEvent.setup()
      const onCheckedChange = jest.fn()
      render(
        <Checkbox
          checked={false}
          disabled
          label="Aceito"
          onCheckedChange={onCheckedChange}
        />
      )

      await user.click(screen.getByRole('checkbox'))
      await user.click(screen.getByText('Aceito'))

      expect(onCheckedChange).not.toHaveBeenCalled()
    })

    it('is not reachable by Tab while disabled', async () => {
      const user = userEvent.setup()
      render(<Checkbox disabled label="Aceito" />)

      await user.tab()

      expect(screen.getByRole('checkbox')).not.toHaveFocus()
    })
  })

  describe('Lamb alignment (criteria 19 and 20)', () => {
    it('native input inside a label, keeping the current props', async () => {
      const user = userEvent.setup()
      const onCheckedChange = jest.fn()
      const { rerender } = render(
        <Checkbox
          checked={false}
          helperText="Opcional"
          label="Receber avisos"
          onCheckedChange={onCheckedChange}
          size="large"
          state="success"
        />
      )
      const control = screen.getByRole('checkbox', { name: 'Receber avisos' })

      expect(control.tagName).toBe('INPUT')
      expect(control).toHaveAttribute('type', 'checkbox')
      expect(control.closest('label')).toHaveTextContent('Receber avisos')

      await user.click(control)

      expect(onCheckedChange).toHaveBeenCalledWith(true)

      rerender(<Checkbox indeterminate label="Receber avisos" />)

      expect(screen.getByRole('checkbox')).toBePartiallyChecked()
    })

    it.each([
      ['small', ['size-4', 'rounded-sm'], 'text-icon-14!', ['text-size-50']],
      ['medium', ['size-5', 'rounded-md'], 'text-icon-16!', ['text-size-75']],
      ['large', ['size-9', 'rounded-md'], 'text-icon-28!', ['text-size-100']]
    ] as const)(
      'A10 states: %s box, radius, glyph and label',
      (size, boxClasses, glyphClass, labelClasses) => {
        render(<Checkbox checked label="Termos" size={size} />)

        expect(screen.getByRole('checkbox')).toHaveClass(
          ...boxClasses,
          'border-2',
          'duration-250'
        )
        expect(screen.getByText('check')).toHaveClass(
          glyphClass,
          'text-on-primary'
        )
        expect(screen.getByText('Termos')).toHaveClass(
          'font-medium',
          'text-primary',
          ...labelClasses
        )
      }
    )

    it('states: empty, hover, checked, error, success and disabled colours', () => {
      const { rerender } = render(<Checkbox label="Termos" />)
      const control = () => screen.getByRole('checkbox')

      expect(control()).toHaveClass(
        'not-disabled:data-[state=unchecked]:border-control',
        'not-disabled:data-[state=unchecked]:bg-surface',
        'not-disabled:data-[state=unchecked]:group-hover:border-neutral-83',
        'not-disabled:data-[state=unchecked]:group-hover:bg-hover',
        'not-disabled:data-[state=checked]:bg-action-primary',
        'not-disabled:data-[state=checked]:border-action-primary',
        'not-disabled:data-[state=indeterminate]:bg-action-primary',
        'not-disabled:data-[state=indeterminate]:border-action-primary'
      )
      expect(control().closest('label')).toHaveClass('group')

      rerender(<Checkbox label="Termos" state="error" />)
      expect(control()).toHaveClass(
        'not-disabled:data-[state=unchecked]:border-red-67',
        'not-disabled:data-[state=checked]:bg-danger-solid'
      )

      rerender(<Checkbox label="Termos" state="success" />)
      expect(control()).toHaveClass(
        'not-disabled:data-[state=unchecked]:border-green-83',
        'not-disabled:data-[state=checked]:bg-positive-solid'
      )

      rerender(<Checkbox checked disabled label="Termos" />)
      expect(control()).toHaveClass('border-neutral-33', 'bg-disabled')
      expect(screen.getByText('check')).toHaveClass('text-disabled')
      expect(screen.getByText('Termos')).toHaveClass('text-disabled')
    })

    it('helperText is linked by aria-describedby, keeping existing ids', () => {
      render(
        <Checkbox
          aria-describedby="extra"
          helperText="Você pode mudar depois"
          label="Termos"
        />
      )
      const control = screen.getByRole('checkbox')
      const helper = screen.getByText('Você pode mudar depois')

      expect(helper.id).not.toBe('')
      expect(control).toHaveAttribute('aria-describedby', `extra ${helper.id}`)
    })

    it('helperText alone is the accessible description', () => {
      render(<Checkbox helperText="Você pode mudar depois" label="Termos" />)

      expect(screen.getByRole('checkbox')).toHaveAccessibleDescription(
        'Você pode mudar depois'
      )
    })

    it('state="error" marks aria-invalid="true", other states do not', () => {
      const { rerender } = render(
        <Checkbox helperText="Obrigatório" label="Termos" state="error" />
      )

      expect(screen.getByRole('checkbox')).toHaveAttribute(
        'aria-invalid',
        'true'
      )

      rerender(
        <Checkbox helperText="Tudo certo" label="Termos" state="success" />
      )

      expect(screen.getByRole('checkbox')).not.toHaveAttribute('aria-invalid')
    })

    it('label click toggles from any point of the label, uncontrolled too', async () => {
      const user = userEvent.setup()
      render(<Checkbox helperText="Detalhe" label="Termos" />)
      const control = screen.getByRole('checkbox')
      const label = control.closest('label')

      expect(label).not.toBeNull()
      if (label) await user.click(label)

      expect(control).toBeChecked()

      await user.click(screen.getByText('Termos'))

      expect(control).not.toBeChecked()
    })
  })
})

// invariant: criteria 9-14, 50-52 and 88 of `.tasks/figma-audit-atoms.md`
// (Figma Checkbox 167:1943); the tags A09-A88 are the checklist proofs.
describe('Checkbox (Figma 167:1943)', () => {
  it('A11 an unchecked box turns bg-selected while pressed', () => {
    render(<Checkbox label="Termos" />)

    expect(screen.getByRole('checkbox')).toHaveClass(
      'not-disabled:data-[state=unchecked]:group-active:bg-selected',
      'not-disabled:data-[state=unchecked]:group-active:border-control'
    )
  })

  it.each(['checked', 'indeterminate'] as const)(
    'A12 a disabled %s box drops its border and keeps the disabled glyph',
    form => {
      render(
        <Checkbox
          checked={form === 'checked'}
          disabled
          indeterminate={form === 'indeterminate'}
          label="Termos"
        />
      )

      expect(screen.getByRole('checkbox')).toHaveClass(
        'bg-disabled',
        `data-[state=${form}]:border-transparent`
      )
      expect(
        screen.getByText(form === 'checked' ? 'check' : 'remove')
      ).toHaveClass('text-disabled')
    }
  )

  it.each(['checked', 'indeterminate'] as const)(
    'A13 an invalid %s box paints its glyph text-on-danger',
    form => {
      render(
        <Checkbox
          checked={form === 'checked'}
          indeterminate={form === 'indeterminate'}
          label="Termos"
          state="error"
        />
      )

      expect(
        screen.getByText(form === 'checked' ? 'check' : 'remove')
      ).toHaveClass('text-on-danger')
    }
  )

  it.each([
    ['small', 'min-h-11'],
    ['medium', 'min-h-11'],
    ['large', 'min-h-13']
  ] as const)('A14 the %s row is at least %s tall', (size, height) => {
    render(<Checkbox label="Termos" size={size} />)

    expect(screen.getByText('Termos').closest('label')).toHaveClass(
      height,
      'gap-2'
    )
  })

  it('A50 the rounded variant draws a circle', () => {
    render(<Checkbox label="Pessoa Fictícia" variant="rounded" />)

    expect(screen.getByRole('checkbox')).toHaveClass('rounded-full', 'size-4')
  })

  it('A51 the card variant wraps the option in a medium card', () => {
    const { rerender } = render(
      <Checkbox label="Participa do louvor" variant="card" />
    )
    const card = () => screen.getByText('Participa do louvor').closest('label')

    expect(card()).toHaveClass(
      'p-4',
      'rounded-xl',
      'border',
      'border-default',
      'bg-surface',
      'hover:bg-hover',
      'hover:border-neutral-33'
    )
    expect(screen.getByRole('checkbox')).toHaveClass('size-5')

    rerender(<Checkbox checked label="Participa do louvor" variant="card" />)
    expect(card()).toHaveClass(
      'border-action-primary',
      'inset-ring',
      'inset-ring-action-primary',
      'hover:bg-hover'
    )
    // invariant: hovering a checked card keeps its action/primary outline.
    expect(card()?.className).not.toMatch(/hover:border-|hover:inset-ring/)

    rerender(<Checkbox disabled label="Participa do louvor" variant="card" />)
    expect(card()).toHaveClass('bg-hover', 'border-default')

    rerender(
      <Checkbox
        checked
        label="Participa do louvor"
        state="error"
        variant="card"
      />
    )
    expect(card()).toHaveClass('border-danger-solid', 'inset-ring-danger-solid')

    rerender(
      <Checkbox label="Participa do louvor" state="error" variant="card" />
    )
    expect(card()).toHaveClass('border-danger-solid')
    expect(card()).not.toHaveClass('inset-ring-danger-solid')
  })

  // invariant: criterion 92 - a pressed unchecked card is bg/selected with a
  // border/default outline, not the hover neutral-33 (Figma 167:1943).
  it.each(['default', 'success'] as const)(
    'A92 a pressed unchecked %s card turns bg-selected with border-default',
    state => {
      render(<Checkbox label="Opção fictícia" state={state} variant="card" />)

      expect(screen.getByText('Opção fictícia').closest('label')).toHaveClass(
        'active:bg-selected',
        'active:border-default'
      )
    }
  )

  it('A92 checked, error and disabled cards do not take the pressed outline', () => {
    const card = () => screen.getByText('Opção fictícia').closest('label')
    const { rerender } = render(
      <Checkbox checked label="Opção fictícia" variant="card" />
    )

    expect(card()).not.toHaveClass('active:border-default')

    rerender(<Checkbox label="Opção fictícia" state="error" variant="card" />)
    expect(card()).not.toHaveClass('active:border-default')

    rerender(<Checkbox disabled label="Opção fictícia" variant="card" />)
    expect(card()).not.toHaveClass('active:border-default')
    expect(card()).not.toHaveClass('active:bg-selected')
  })

  it('A51 clicking anywhere on the card toggles it', async () => {
    const user = userEvent.setup()
    render(<ControlledCheckbox label="Participa do louvor" variant="card" />)

    await user.click(screen.getByText('Participa do louvor'))

    expect(screen.getByRole('checkbox')).toBeChecked()
  })

  it('A52 the description sits under the label and describes the input', () => {
    const { rerender } = render(
      <Checkbox description="Texto de apoio da opção" label="Opção" />
    )
    const description = screen.getByText('Texto de apoio da opção')

    expect(description).toHaveClass('text-secondary')
    expect(description.parentElement).toHaveClass('flex-col', 'gap-0.5')
    expect(screen.getByRole('checkbox')).toHaveAccessibleDescription(
      'Texto de apoio da opção'
    )

    rerender(
      <Checkbox description="Texto de apoio da opção" disabled label="Opção" />
    )
    expect(screen.getByText('Texto de apoio da opção')).toHaveClass(
      'text-disabled'
    )
  })

  it('A88 defaults to the small size', () => {
    render(<Checkbox label="Termos" />)

    expect(screen.getByRole('checkbox')).toHaveClass('size-4', 'rounded-sm')
  })

  // invariant: criterion 98 - with a description and no label the row is
  // still a <label>, so a click anywhere on the row or card toggles.
  it.each(['default', 'card'] as const)(
    'A98 a %s checkbox with only a description toggles from its text',
    async variant => {
      const user = userEvent.setup()
      render(
        <Checkbox
          aria-label="Opção fictícia"
          description="Descrição fictícia"
          variant={variant}
        />
      )
      const row = screen.getByText('Descrição fictícia').closest('label')

      expect(row).not.toBeNull()
      expect(row).toContainElement(screen.getByRole('checkbox'))
      expect(screen.getByRole('checkbox')).toHaveAccessibleDescription(
        'Descrição fictícia'
      )

      await user.click(screen.getByText('Descrição fictícia'))
      expect(screen.getByRole('checkbox')).toBeChecked()
    }
  )

  it('A98 clicking the card itself toggles a description-only card', async () => {
    const user = userEvent.setup()
    render(
      <Checkbox
        aria-label="Opção fictícia"
        description="Descrição fictícia"
        variant="card"
      />
    )
    const card = screen.getByText('Descrição fictícia').closest('label')

    expect(card).toHaveClass('p-4', 'rounded-xl')
    if (!card) throw new Error('the card is not a label')
    await user.click(card)
    expect(screen.getByRole('checkbox')).toBeChecked()
    await user.click(card)
    expect(screen.getByRole('checkbox')).not.toBeChecked()
  })

  // invariant: criterion 102 - the large label is Figma Functional/Large
  // 18/28 (`f1`, node 14289:825), not the 18/32 of the old artifact.
  it('A102 the large label uses the f1 text style', () => {
    render(<Checkbox label="Termos" size="large" />)

    expect(screen.getByText('Termos')).toHaveClass(
      'font-sans',
      'font-medium',
      'text-size-100'
    )
    expect(screen.getByText('Termos')).not.toHaveClass('leading-8')
  })

  // invariant: criterion 104 - the card description is Body/Small Long
  // 14/20 (node 14289:1066), as the Radio card; the default row keeps 14/16.
  it('A104 a card description is 14/20 and a default one is not', () => {
    const { rerender } = render(
      <Checkbox
        description="Descrição fictícia"
        label="Opção fictícia"
        variant="card"
      />
    )

    expect(screen.getByText('Descrição fictícia')).toHaveClass(
      'text-size-50',
      'font-normal',
      'leading-5'
    )

    rerender(
      <Checkbox description="Descrição fictícia" label="Opção fictícia" />
    )
    expect(screen.getByText('Descrição fictícia')).not.toHaveClass('leading-5')
  })

  // invariant: criterion 105 - the visible box sits centred in a larger
  // area (Figma 20 in 24, 36 in 40); small keeps its 16px area.
  it.each([
    ['medium', 'default', 'size-6', 'size-5'],
    ['small', 'card', 'size-6', 'size-5'],
    ['large', 'default', 'size-10', 'size-9']
  ] as const)(
    'A105 a %s %s box is a centred %s area around a %s box',
    (size, variant, area, box) => {
      render(
        <Checkbox
          checked
          label="Opção fictícia"
          size={size}
          variant={variant}
        />
      )
      const control = screen.getByRole('checkbox')
      const glyph = screen.getByText('check')

      expect(control).toHaveClass(box)
      expect(control.parentElement).toHaveClass(
        area,
        'items-center',
        'justify-center'
      )
      expect(glyph).toHaveClass('left-1/2', '-translate-1/2')
      expect(glyph).not.toHaveClass('left-0')
    }
  )

  it('A105 a small box keeps its 16px area', () => {
    render(<Checkbox checked label="Opção fictícia" size="small" />)
    const area = screen.getByRole('checkbox').parentElement

    expect(area).not.toHaveClass('size-6')
    expect(area).not.toHaveClass('size-10')
    expect(screen.getByRole('checkbox')).toHaveClass('size-4')
  })
})
