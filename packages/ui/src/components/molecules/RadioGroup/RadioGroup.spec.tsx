import fs from 'node:fs'
import path from 'node:path'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { RadioGroup, RadioGroupProps } from './RadioGroup'
import { Radio } from '@church/ui/atoms/Radio'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the real DOM/accessibility tree; the density cascade is
// compiled in styles.spec (C42).
type GroupProps = Omit<RadioGroupProps, 'children'>

const Visitors = (props: GroupProps) => (
  <RadioGroup legend="Tipo de visitante" {...props}>
    <Radio
      description="Nunca participou de um GC ou culto"
      label="Primeira vez"
      value="primeira"
    />
    <Radio label="Voltou" value="retorno" />
    <Radio label="Convidado de membro" value="convidado" />
  </RadioGroup>
)

const groupOf = () => screen.getByRole('radiogroup')
const optionsOf = () => screen.getAllByRole('radio')
const rowOf = (radio: HTMLElement) => radio.closest('label')
const optionsBoxOf = () => rowOf(optionsOf()[0])?.parentElement

describe('RadioGroup', () => {
  it('fieldset and legend (C28)', () => {
    const { rerender } = render(<Visitors />)
    const group = screen.getByRole('radiogroup', { name: 'Tipo de visitante' })
    const legend = group.querySelector('legend')

    expect(group.tagName).toBe('FIELDSET')
    expect(legend).not.toBeNull()
    expect(group).toHaveAttribute('aria-labelledby', legend?.id)
    expect(legend).toHaveClass(
      'text-size-75',
      'font-medium',
      'text-primary',
      'mb-1'
    )
    expect(legend).not.toHaveClass('sr-only')

    rerender(<Visitors legendHidden />)
    expect(
      screen.getByRole('radiogroup', { name: 'Tipo de visitante' })
    ).toBeInTheDocument()
    expect(groupOf().querySelector('legend')).toHaveClass('sr-only')
  })

  it('options inherit from the group (C29)', () => {
    const { rerender } = render(
      <Visitors disabled name="tipo" size="large" value="retorno" />
    )

    optionsOf().forEach(radio => {
      expect(radio).toHaveAttribute('name', 'tipo')
      expect(radio).toBeDisabled()
      expect(radio).toHaveClass('size-9')
    })
    expect(screen.getByRole('radio', { name: 'Voltou' })).toBeChecked()
    expect(
      screen.getByRole('radio', { name: /^Primeira vez/ })
    ).not.toBeChecked()

    rerender(<Visitors size="small" value="primeira" />)
    const names = optionsOf().map(radio => radio.getAttribute('name'))

    expect(names[0]).toBeTruthy()
    expect(new Set(names).size).toBe(1)
    optionsOf().forEach(radio => {
      expect(radio).toBeEnabled()
      expect(radio).toHaveClass('size-4')
    })
    expect(screen.getByRole('radio', { name: /^Primeira vez/ })).toBeChecked()
  })

  it('uncontrolled and controlled (C30)', async () => {
    const user = userEvent.setup()
    const onChange = jest.fn()
    const { unmount } = render(
      <Visitors defaultValue="retorno" onChange={onChange} />
    )

    expect(screen.getByRole('radio', { name: 'Voltou' })).toBeChecked()
    await user.click(screen.getByText('Primeira vez'))
    expect(screen.getByRole('radio', { name: /^Primeira vez/ })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Voltou' })).not.toBeChecked()
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(
      'primeira',
      expect.objectContaining({ target: expect.anything() })
    )
    unmount()

    const onControlledChange = jest.fn()
    const Controlled = () => {
      const [value, setValue] = useState('retorno')
      return (
        <>
          <Visitors onChange={onControlledChange} value={value} />
          <button onClick={() => setValue('convidado')} type="button">
            Pai muda
          </button>
        </>
      )
    }
    render(<Controlled />)

    await user.click(screen.getByText('Primeira vez'))
    expect(onControlledChange).toHaveBeenCalledWith(
      'primeira',
      expect.anything()
    )
    expect(screen.getByRole('radio', { name: 'Voltou' })).toBeChecked()
    expect(
      screen.getByRole('radio', { name: /^Primeira vez/ })
    ).not.toBeChecked()

    await user.click(screen.getByRole('button', { name: 'Pai muda' }))
    expect(
      screen.getByRole('radio', { name: 'Convidado de membro' })
    ).toBeChecked()
  })

  it('arrow keys select (C31)', async () => {
    const user = userEvent.setup()
    render(
      <RadioGroup defaultValue="primeira" legend="Tipo de visitante">
        <Radio label="Primeira vez" value="primeira" />
        <Radio disabled label="Voltou" value="retorno" />
        <Radio label="Convidado de membro" value="convidado" />
      </RadioGroup>
    )
    const first = screen.getByRole('radio', { name: /^Primeira vez/ })
    const third = screen.getByRole('radio', { name: 'Convidado de membro' })

    await user.tab()
    expect(first).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(third).toHaveFocus()
    expect(third).toBeChecked()
    expect(first).not.toBeChecked()
  })

  it('M002 helper text (C32) comes from the HelperText atom', () => {
    render(<Visitors helperText="Escolha a opção que melhor descreve." />)
    const helper = screen.getByText('Escolha a opção que melhor descreve.')
    const paragraph = helper.closest('p')

    expect(paragraph).toHaveClass(
      'text-size-50',
      'font-normal',
      'text-secondary'
    )
    expect(groupOf()).toHaveAttribute('aria-describedby', paragraph?.id)
    expect(groupOf()).toHaveAccessibleDescription(
      'Escolha a opção que melhor descreve.'
    )
    expect(groupOf().querySelector('legend')?.nextElementSibling).toBe(
      paragraph
    )
  })

  it('M018 error state (C33): p2 text-danger message with no icon', () => {
    render(
      <Visitors
        error="Responda para enviar o relatório."
        helperText="Escolha uma opção."
      />
    )
    const message = screen
      .getByText('Responda para enviar o relatório.')
      .closest('p')
    const options = optionsBoxOf()

    expect(message).toHaveClass('text-size-50', 'text-danger')
    expect(message?.querySelector('.material-symbols-outlined')).toBeNull()
    expect(options?.nextElementSibling).toBe(message)
    expect(groupOf()).toHaveAttribute('aria-invalid', 'true')
    expect(groupOf().getAttribute('aria-describedby')?.split(' ')).toContain(
      message?.id
    )
    expect(groupOf()).toHaveAccessibleDescription(
      'Escolha uma opção. Responda para enviar o relatório.'
    )
    optionsOf().forEach(radio => expect(radio).toHaveClass('border-red-67'))
  })

  it('required by default (C34)', () => {
    const { rerender } = render(<Visitors />)
    const legend = groupOf().querySelector('legend')

    expect(groupOf()).toHaveAttribute('aria-required', 'true')
    expect(legend).not.toHaveTextContent('*')
    expect(legend?.children).toHaveLength(0)
    expect(screen.queryByText('Opcional')).not.toBeInTheDocument()

    rerender(<Visitors optional />)
    expect(groupOf()).not.toHaveAttribute('aria-required')
    expect(groupOf().querySelector('legend')).not.toHaveTextContent('*')
    expect(screen.getByText('Opcional')).toBeInTheDocument()
  })

  it('C31 a required legend renders no "*" and the group stays aria-required', () => {
    render(<Visitors />)
    const group = screen.getByRole('radiogroup', { name: 'Tipo de visitante' })
    const legend = group.querySelector('legend')

    expect(legend).toHaveTextContent(/^Tipo de visitante$/)
    expect(legend).not.toHaveTextContent('*')
    expect(screen.queryByText('*')).not.toBeInTheDocument()
    expect(group).toHaveAttribute('aria-required', 'true')
  })

  it('horizontal (C35)', () => {
    render(<Visitors orientation="horizontal" />)

    expect(optionsBoxOf()).toHaveClass(
      'flex',
      'flex-row',
      'flex-wrap',
      'gap-x-6'
    )
    expect(optionsBoxOf()).not.toHaveClass('flex-col')
  })

  it('card options (C36)', () => {
    render(<Visitors variant="card" />)

    optionsOf().forEach(radio =>
      expect(rowOf(radio)).toHaveClass(
        'p-4',
        'border',
        'border-default',
        'rounded-xl',
        'bg-surface'
      )
    )
    expect(optionsBoxOf()).toHaveClass('gap-2')
    expect(screen.getByText('Nunca participou de um GC ou culto')).toHaveClass(
      'leading-5'
    )
  })

  // invariant: criterion 16 of `.tasks/figma-audit-atoms.md` moves the
  // checked card to action/primary (Figma Radio card, 167:1944).
  it('A16 platform tokens F44: the checked card follows action/primary', () => {
    render(<Visitors value="primeira" variant="card" />)
    const radio = screen.getByRole('radio', { name: /^Primeira vez/ })
    const card = rowOf(radio)

    expect(radio).toHaveClass('checked:border-action-primary')
    expect(card).toHaveClass(
      'border-action-primary',
      'inset-ring',
      'inset-ring-action-primary'
    )
    expect(card).not.toHaveClass('border-neutral-999')
    expect(card).not.toHaveClass('inset-ring-neutral-999')
  })

  it('card states (C37)', () => {
    render(<Visitors value="primeira" variant="card" />)
    const checkedRow = rowOf(
      screen.getByRole('radio', { name: /^Primeira vez/ })
    )
    const idleRow = rowOf(screen.getByRole('radio', { name: 'Voltou' }))

    expect(checkedRow).toHaveClass(
      'border-action-primary',
      'inset-ring',
      'inset-ring-action-primary'
    )
    expect(checkedRow).not.toHaveClass('border-default')
    expect(idleRow).not.toHaveClass('inset-ring')
    expect(idleRow).not.toHaveClass('border-action-primary')
    ;[checkedRow, idleRow].forEach(row =>
      expect(row).toHaveClass('hover:bg-hover', 'active:bg-selected')
    )
    expect(idleRow).toHaveClass('hover:border-neutral-33')
    expect(checkedRow).not.toHaveClass('hover:border-neutral-33')
  })

  // invariant: criterion 92 - a pressed unchecked card is bg/selected with a
  // border/default outline, not the hover neutral-33 (Figma Radio 167:1944).
  it('A92 a pressed unchecked card turns bg-selected with border-default', () => {
    render(<Visitors value="primeira" variant="card" />)
    const idleRow = rowOf(screen.getByRole('radio', { name: 'Voltou' }))
    const checkedRow = rowOf(
      screen.getByRole('radio', { name: /^Primeira vez/ })
    )

    expect(idleRow).toHaveClass('active:bg-selected', 'active:border-default')
    expect(checkedRow).not.toHaveClass('active:border-default')
  })

  it('A92 invalid and disabled cards do not take the pressed outline', () => {
    const { unmount } = render(<Visitors error="Responda." variant="card" />)

    optionsOf().forEach(radio =>
      expect(rowOf(radio)).not.toHaveClass('active:border-default')
    )
    unmount()

    render(<Visitors disabled variant="card" />)
    optionsOf().forEach(radio => {
      expect(rowOf(radio)).not.toHaveClass('active:border-default')
      expect(rowOf(radio)).not.toHaveClass('active:bg-selected')
    })
  })

  it('card focus ring (C38)', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<Visitors variant="card" />)
    const first = optionsOf()[0]

    await user.tab()
    expect(first).toHaveFocus()
    expect(rowOf(first)).toHaveClass(
      'has-focus-visible:outline-2',
      'has-focus-visible:outline-offset-2',
      'has-focus-visible:outline-focus-ring'
    )
    expect(first).toHaveClass('focus-visible:outline-none')
    unmount()

    render(<Visitors />)
    expect(optionsOf()[0].className).not.toMatch(/outline-(none|0|hidden)/)
    expect(rowOf(optionsOf()[0])?.className).not.toMatch(/has-focus-visible/)
  })

  it('A17 card error and disabled (C39)', () => {
    const { unmount } = render(
      <Visitors error="Responda." value="primeira" variant="card" />
    )

    optionsOf().forEach(radio =>
      expect(rowOf(radio)).toHaveClass('border-danger-solid')
    )
    // invariant: criterion 17 - the checked invalid card is 2px danger.
    expect(
      rowOf(screen.getByRole('radio', { name: /^Primeira vez/ }))
    ).toHaveClass('inset-ring', 'inset-ring-danger-solid')
    expect(
      rowOf(screen.getByRole('radio', { name: 'Voltou' }))
    ).not.toHaveClass('inset-ring-danger-solid')
    expect(
      rowOf(screen.getByRole('radio', { name: 'Voltou' }))
    ).not.toHaveClass('inset-ring-action-primary')
    unmount()

    render(
      <RadioGroup legend="Tipo de visitante" value="retorno" variant="card">
        <Radio label="Primeira vez" value="primeira" />
        <Radio disabled label="Voltou" value="retorno" />
      </RadioGroup>
    )
    const disabledRow = rowOf(screen.getByRole('radio', { name: 'Voltou' }))

    expect(disabledRow).toHaveClass('bg-hover', 'border-default')
    expect(disabledRow).not.toHaveClass('bg-surface')
    expect(disabledRow).not.toHaveClass('inset-ring')
    expect(disabledRow).not.toHaveClass('border-neutral-999')
    expect(disabledRow).not.toHaveClass('hover:bg-hover')
  })

  it('card grid (C40)', () => {
    render(<Visitors orientation="horizontal" variant="card" />)
    const theme = fs.readFileSync(
      path.resolve(__dirname, '../../../styles.css'),
      'utf8'
    )

    expect(optionsBoxOf()).toHaveClass('grid', 'grid-cols-fill-50', 'gap-2')
    // invariant: 50 spacing units of 4px = the 200px minimum column.
    expect(theme.replace(/\s+/g, ' ')).toContain(
      '--grid-template-columns-fill-50: repeat( auto-fit, minmax(calc(var(--spacing) * 50), 1fr) );'
    )
  })

  it('disabled group (C41)', async () => {
    const user = userEvent.setup()
    const onChange = jest.fn()
    render(<Visitors disabled onChange={onChange} />)

    optionsOf().forEach(radio => expect(radio).toBeDisabled())
    await user.click(screen.getByText('Voltou'))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('A18 density classes (C42)', () => {
    const { unmount } = render(
      <RadioGroup legend="Tipo de visitante">
        <Radio label="Primeira vez" value="primeira" />
        <Radio label="Voltou" size="large" value="retorno" />
      </RadioGroup>
    )
    const [medium, large] = optionsOf()

    expect(optionsBoxOf()).toHaveClass('gap-y-3')
    expect(rowOf(medium)).toHaveClass('min-h-11', 'py-2.5')
    expect(rowOf(large)).toHaveClass('min-h-13', 'py-1.5')
    expect(rowOf(large)).not.toHaveClass('py-2.5')
    unmount()

    render(<Visitors variant="card" />)
    expect(optionsBoxOf()).toHaveClass('gap-2')
    expect(optionsBoxOf()?.className).not.toMatch(/panel:|data-\[viewport/)
    optionsOf().forEach(radio => {
      expect(rowOf(radio)).not.toHaveClass('min-h-11')
      expect(rowOf(radio)).not.toHaveClass('py-2.5')
      expect(rowOf(radio)?.className).not.toMatch(/panel:|data-\[viewport/)
    })
    expect(within(groupOf()).getAllByRole('radio')).toHaveLength(3)
  })
})

describe('RadioGroup (figma-audit-molecules)', () => {
  it('M050 vertical default options sit 12px apart in every mode', () => {
    const { rerender } = render(<Visitors />)

    expect(optionsBoxOf()).toHaveClass('flex-col', 'gap-y-3')
    expect(optionsBoxOf()).not.toHaveClass('gap-y-0')
    expect(optionsBoxOf()?.className).not.toMatch(/panel:|data-\[viewport/)

    rerender(<Visitors orientation="horizontal" />)
    expect(optionsBoxOf()).toHaveClass('gap-x-6')

    rerender(<Visitors variant="card" />)
    expect(optionsBoxOf()).toHaveClass('gap-2')
  })

  it('M051 a disabled group greys its legend', () => {
    const { rerender } = render(<Visitors />)
    const legend = () => groupOf().querySelector('legend')

    expect(legend()).toHaveClass('text-primary')

    rerender(<Visitors disabled />)
    expect(legend()).toHaveClass('text-disabled')
    expect(legend()).not.toHaveClass('text-primary')
  })

  it('M087 in error the p2 text-danger message follows the options, which turn invalid; the legend stays f2', () => {
    render(<Visitors error="Responda para enviar o relatório." />)
    const message = screen
      .getByText('Responda para enviar o relatório.')
      .closest('p')

    expect(message).toHaveClass('text-size-50', 'font-normal', 'text-danger')
    expect(optionsBoxOf()?.nextElementSibling).toBe(message)
    expect(groupOf()).toHaveAttribute('aria-invalid', 'true')
    optionsOf().forEach(radio => expect(radio).toHaveClass('border-red-67'))
    expect(groupOf().querySelector('legend')).toHaveClass(
      'text-size-75',
      'font-medium'
    )
  })
})

describe('RadioGroup defaults (Figma 167:1944)', () => {
  it('A88 options default to the medium size since the stage-3 re-audit', () => {
    render(
      <RadioGroup legend="Frequência">
        <Radio label="Semanal" value="semanal" />
      </RadioGroup>
    )

    expect(screen.getByRole('radio', { name: 'Semanal' })).toHaveClass('size-5')
  })
})

describe('RadioGroup (figma re-audit)', () => {
  it('R005 without size the options are Radio medium (Figma 14175:210); a lone Radio stays small', () => {
    const { unmount } = render(<Visitors />)

    optionsOf().forEach(radio => {
      expect(radio).toHaveClass('size-5')
      expect(radio).not.toHaveClass('size-4')
    })
    expect(screen.getByText('Voltou')).toHaveClass('text-size-75')
    unmount()

    render(<Radio label="Avulso" value="avulso" />)
    expect(screen.getByRole('radio', { name: 'Avulso' })).toHaveClass('size-4')
  })

  it('R006 optional shows "Opcional" without parentheses, text-secondary, as the Label atom', () => {
    render(<Visitors optional />)
    const note = screen.getByText('Opcional')

    expect(note).toHaveTextContent(/^Opcional$/)
    expect(screen.queryByText('(Opcional)')).not.toBeInTheDocument()
    expect(groupOf().querySelector('legend')).toContainElement(note)
    expect(note).toHaveClass('text-secondary', 'font-normal', 'text-size-50')
  })
})
