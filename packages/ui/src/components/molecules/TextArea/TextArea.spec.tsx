import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm } from 'react-hook-form'
import { TextArea } from './TextArea'

const counterOf = (textarea: HTMLElement) => {
  const id = textarea
    .getAttribute('aria-describedby')
    ?.split(' ')
    .find(candidate =>
      document.getElementById(candidate)?.hasAttribute('aria-live')
    )
  const counter = id ? document.getElementById(id) : null
  if (!counter) throw new Error('the counter is part of aria-describedby')
  return counter
}

const boxOf = (textarea: HTMLElement) => {
  const box = textarea.parentElement
  if (!box) throw new Error('TextArea renders inside a box')
  return box
}

describe('TextArea', () => {
  it('counter: sits below the field, right-aligned in 12/16 text-secondary, polite and read as "N caracteres"', async () => {
    const user = userEvent.setup()
    render(<TextArea label="Observação" maxLength={10} />)
    const textarea = screen.getByRole('textbox', { name: 'Observação' })

    await user.type(textarea, 'abc')
    const counter = counterOf(textarea)

    expect(counter).toHaveAttribute('aria-live', 'polite')
    expect(counter).toHaveClass('self-end', 'text-size-25', 'text-secondary')
    expect(counter).not.toHaveClass('absolute')
    expect(counter).toHaveTextContent('3/10 caracteres')
    expect(
      textarea.compareDocumentPosition(counter) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
    expect(counter.parentElement).toHaveClass('flex-col')
  })

  it('counter: joins an existing helper text in aria-describedby and follows react-hook-form values', async () => {
    const user = userEvent.setup()
    const Form = () => {
      const { control } = useForm({ defaultValues: { note: 'ab' } })
      return (
        <TextArea
          control={control}
          helperText="Texto de apoio"
          label="Nota"
          maxLength={20}
          name="note"
        />
      )
    }
    render(<Form />)
    const textarea = screen.getByRole('textbox', { name: 'Nota' })
    const helper = screen.getByText('Texto de apoio').closest('p')

    expect(counterOf(textarea)).toHaveTextContent('2/20 caracteres')
    expect(textarea.getAttribute('aria-describedby')).toContain(
      helper?.id ?? 'missing-helper'
    )

    await user.type(textarea, 'c')

    expect(counterOf(textarea)).toHaveTextContent('3/20 caracteres')
  })

  it('textarea: 4 rows, vertical resize only and 18/28 type', () => {
    render(<TextArea label="Observação" />)
    const textarea = screen.getByRole('textbox', { name: 'Observação' })

    expect(textarea).toHaveAttribute('rows', '4')
    expect(textarea).toHaveClass('resize-y', 'text-size-100')
    expect(textarea).not.toHaveClass('resize')
  })

  it('textarea: has no counter without maxLength', () => {
    render(<TextArea label="Observação" />)
    const textarea = screen.getByRole('textbox', { name: 'Observação' })

    expect(textarea.parentElement).toHaveClass(
      'rounded-2xl',
      'px-4.5',
      'py-3.5'
    )
    expect(textarea).not.toHaveAttribute('aria-describedby')
  })

  it('M020 rest: 1px border-default box on bg-surface, empty or filled', () => {
    render(
      <>
        <TextArea label="Vazio" />
        <TextArea defaultValue="Texto fictício" label="Preenchido" />
      </>
    )
    ;['Vazio', 'Preenchido'].forEach(name => {
      const box = boxOf(screen.getByRole('textbox', { name }))
      expect(box).toHaveClass('border', 'border-default', 'bg-surface')
      expect(box).not.toHaveClass('border-control')
      expect(box).not.toHaveClass('border-emphasis')
    })
  })

  it('M021 hover: bg-hover fill while the border stays border-default', () => {
    render(<TextArea label="Observação" />)
    const box = boxOf(screen.getByRole('textbox', { name: 'Observação' }))
    const tokens = box.className.split(' ')

    expect(tokens).toContain('hover:not-focus-within:bg-hover')
    expect(box).toHaveClass('border-default')
    expect(tokens.some(token => /^hover:.*border-/.test(token))).toBe(false)
  })

  it('M022 focus: bg-subtle fill and the 2px focus-ring contour', () => {
    render(<TextArea label="Observação" />)
    const box = boxOf(screen.getByRole('textbox', { name: 'Observação' }))

    expect(box).toHaveClass(
      'focus-within:bg-subtle',
      'focus-within:border-focus-ring',
      'focus-within:ring-1',
      'focus-within:ring-focus-ring'
    )
  })

  it('M022 error: bg-subtle fill and the 2px danger-solid contour', () => {
    render(<TextArea label="Observação" state="error" />)
    const box = boxOf(screen.getByRole('textbox', { name: 'Observação' }))

    expect(box).toHaveClass(
      'bg-subtle',
      'border-danger-solid',
      'ring-1',
      'ring-danger-solid'
    )
    expect(box).not.toHaveClass('bg-surface')
  })

  it('M022 disabled: bg-subtle fill with a 1px border-default and no hover', () => {
    render(<TextArea disabled label="Observação" />)
    const box = boxOf(screen.getByRole('textbox', { name: 'Observação' }))

    expect(box).toHaveClass('bg-subtle', 'border-default')
    expect(box).not.toHaveClass('bg-hover')
    expect(
      box.className.split(' ').some(token => token.startsWith('hover:'))
    ).toBe(false)
    expect(screen.getByText('Observação')).toHaveClass('text-disabled')
  })

  it('M023 label p1, typed text p0, placeholder text-placeholder and counter p3 text-secondary', () => {
    render(
      <TextArea label="Observação" maxLength={10} placeholder="Escreva aqui" />
    )
    const textarea = screen.getByRole('textbox', { name: 'Observação' })

    expect(screen.getByText('Observação')).toHaveClass(
      'font-normal',
      'text-size-75',
      'text-primary'
    )
    expect(textarea).toHaveClass(
      'font-sans',
      'font-normal',
      'text-size-100',
      'placeholder:text-placeholder'
    )
    expect(textarea).not.toHaveClass('placeholder:text-secondary')
    expect(counterOf(textarea)).toHaveClass(
      'font-normal',
      'text-size-25',
      'text-secondary'
    )
  })

  it('M069 a loading TextArea keeps label and help and pulses a 100px radius-16 block', () => {
    const { container } = render(
      <TextArea helperText="Ajuda fictícia" label="Observações" loading />
    )
    const block = container.querySelector('[aria-busy="true"]')

    expect(screen.getByText('Observações')).toBeInTheDocument()
    expect(screen.getByText('Ajuda fictícia')).toBeInTheDocument()
    expect(block).toHaveClass(
      'h-25',
      'rounded-2xl',
      'bg-hover',
      'motion-safe:animate-skeleton-pulse'
    )
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })
})

describe('TextArea — text and handlers from outside', () => {
  it('the counter follows a controlled value nobody typed', () => {
    const { rerender } = render(
      <TextArea
        label="Observação"
        maxLength={50}
        onChange={() => {}}
        value="abc"
      />
    )
    rerender(
      <TextArea
        label="Observação"
        maxLength={50}
        onChange={() => {}}
        value="abc{lider}"
      />
    )

    expect(
      counterOf(screen.getByRole('textbox', { name: 'Observação' }))
    ).toHaveTextContent('10/50')
  })

  it('in a form the caller hears the change and the blur too', async () => {
    const onChange = jest.fn()
    const onBlur = jest.fn()
    const Form = () => {
      const { control, watch } = useForm({ defaultValues: { nota: '' } })
      return (
        <>
          <TextArea
            control={control}
            label="Observação"
            name="nota"
            onBlur={onBlur}
            onChange={onChange}
          />
          <output>{watch('nota')}</output>
        </>
      )
    }
    render(<Form />)

    await userEvent.type(
      screen.getByRole('textbox', { name: 'Observação' }),
      'ok'
    )
    await userEvent.tab()

    expect(screen.getByRole('status')).toHaveTextContent('ok')
    expect(onChange).toHaveBeenCalledTimes(2)
    expect(onBlur).toHaveBeenCalledTimes(1)
  })
})
