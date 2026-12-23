import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm } from 'react-hook-form'
import { TextField } from './TextField'

const boxOf = (input: HTMLElement) => {
  const box = input.parentElement
  if (!box) throw new Error('TextField renders its input inside a box')
  return box
}

const helperOf = (text: string) => {
  const helper = screen.getByText(text).closest('p')
  if (!helper) throw new Error('helper text renders inside a <p>')
  return helper
}

describe('TextField', () => {
  it('M008 error: 2px danger-solid contour, text-danger label and an error_outline text-secondary glyph ending the box', () => {
    render(
      <TextField
        helperText="Informe um email válido"
        label="Email"
        state="error"
      />
    )
    const input = screen.getByRole('textbox', { name: 'Email' })
    const box = boxOf(input)
    const glyph = within(box).getByText('error')

    expect(box).toHaveClass(
      'border',
      'border-danger-solid',
      'ring-1',
      'ring-danger-solid'
    )
    expect(box).not.toHaveClass('border-red-67')
    expect(screen.getByText('Email')).toHaveClass('text-danger')
    expect(glyph).toHaveClass('text-secondary', 'text-icon-24!')
    expect(glyph.style.fontVariationSettings).toContain("'FILL' 0")
    expect(box.lastElementChild).toBe(glyph)
    expect(input).toHaveAttribute('aria-invalid', 'true')
  })

  it('M009 success: 2px positive-solid contour, text-positive label and a check_circle text-secondary glyph ending the box', () => {
    render(<TextField helperText="Tudo certo" label="Email" state="success" />)
    const input = screen.getByRole('textbox', { name: 'Email' })
    const box = boxOf(input)
    const glyph = within(box).getByText('check_circle')

    expect(box).toHaveClass(
      'border',
      'border-positive-solid',
      'ring-1',
      'ring-positive-solid'
    )
    expect(box).not.toHaveClass('border-green-83')
    expect(screen.getByText('Email')).toHaveClass('text-positive')
    expect(glyph).toHaveClass('text-secondary', 'text-icon-24!')
    expect(box.lastElementChild).toBe(glyph)
    expect(input).not.toHaveAttribute('aria-invalid')
  })

  it('M010 disabled: label and "Opcional" text-disabled, with no asterisk', () => {
    render(
      <>
        <TextField disabled label="Nome" />
        <TextField disabled label="Apelido" optional />
      </>
    )

    expect(screen.getByText('Nome')).toHaveClass('text-disabled')
    expect(screen.getByText('Apelido')).toHaveClass('text-disabled')
    expect(screen.getByText('Opcional')).toHaveClass('text-disabled')
    expect(screen.queryByText('*')).not.toBeInTheDocument()
    expect(boxOf(screen.getByRole('textbox', { name: 'Nome' }))).toHaveClass(
      'bg-subtle',
      'border-transparent'
    )
  })

  it.each([
    ['small', 'gap-1'],
    ['medium', 'gap-1.5'],
    ['large', 'gap-2']
  ] as const)('label: %s keeps its gap to the box', (size, gap) => {
    const { container } = render(<TextField label="Nome" size={size} />)

    expect(screen.getByText('Nome').tagName).toBe('LABEL')
    expect(container.firstElementChild).toHaveClass('flex', 'flex-col', gap)
  })

  it('C31 required by default: the label has no "*" and the input stays aria-required="true"', () => {
    const { container } = render(<TextField label="Nome" />)

    expect(screen.getByText('Nome')).toHaveTextContent(/^Nome$/)
    expect(screen.queryByText('*')).not.toBeInTheDocument()
    expect(container).not.toHaveTextContent('*')
    expect(screen.getByRole('textbox', { name: 'Nome' })).toHaveAttribute(
      'aria-required',
      'true'
    )
  })

  it('C31 optional={false} explicitly: no "*", aria-required="true"', () => {
    const { container } = render(<TextField label="Nome" optional={false} />)

    expect(container).not.toHaveTextContent('*')
    expect(screen.getByRole('textbox', { name: 'Nome' })).toHaveAttribute(
      'aria-required',
      'true'
    )
  })

  it('optional: no asterisk and no aria-required', () => {
    render(<TextField label="Apelido" optional />)

    expect(screen.queryByText('*')).not.toBeInTheDocument()
    expect(
      screen.getByRole('textbox', { name: 'Apelido' })
    ).not.toHaveAttribute('aria-required')
  })

  it.each(['small', 'medium', 'large'] as const)(
    'M018 helper text: %s renders a p2 text-secondary <p> with no icon, linked by aria-describedby',
    size => {
      render(<TextField helperText="Texto de apoio" label="Nome" size={size} />)
      const helper = helperOf('Texto de apoio')

      expect(helper).toHaveClass(
        'font-sans',
        'font-normal',
        'text-size-50',
        'text-secondary'
      )
      expect(helper).not.toHaveClass('leading-5')
      expect(helper.querySelector('[aria-hidden]')).toBeNull()
      expect(helper.id).not.toBe('')
      expect(screen.getByRole('textbox', { name: 'Nome' })).toHaveAttribute(
        'aria-describedby',
        helper.id
      )
      expect(screen.getByRole('textbox')).toHaveAccessibleDescription(
        'Texto de apoio'
      )
    }
  )

  it.each(['small', 'medium', 'large'] as const)(
    'M018 error text: %s renders p2 text-danger with no icon',
    size => {
      render(
        <TextField
          helperText="Informe um email válido"
          label="Email"
          size={size}
          state="error"
        />
      )
      const helper = helperOf('Informe um email válido')

      expect(helper).toHaveClass('text-size-50', 'text-danger')
      expect(helper).not.toHaveClass('text-size-25')
      expect(helper.querySelector('[aria-hidden]')).toBeNull()
    }
  )

  it('M019 error paints the label and help text-danger, but not "Opcional"', () => {
    render(
      <>
        <TextField helperText="Campo inválido" label="Nome" state="error" />
        <TextField label="Apelido" optional state="error" />
      </>
    )

    expect(screen.getByText('Nome')).toHaveClass('text-danger')
    expect(screen.queryByText('*')).not.toBeInTheDocument()
    expect(screen.getByText('Opcional')).toHaveClass('text-secondary')
    expect(screen.getByText('Opcional')).not.toHaveClass('text-danger')
    expect(helperOf('Campo inválido')).toHaveClass('text-danger')
  })

  it('M019 success paints the label text-positive and keeps the help text-secondary', () => {
    render(<TextField helperText="Tudo certo" label="Email" state="success" />)
    const helper = helperOf('Tudo certo')

    expect(screen.getByText('Email')).toHaveClass('text-positive')
    expect(helper).toHaveClass('text-secondary')
    expect(helper).not.toHaveClass('text-positive')
  })

  it('M019 a form error paints the label text-danger', async () => {
    const user = userEvent.setup()
    const Form = () => {
      const { control, trigger } = useForm({ defaultValues: { email: '' } })
      return (
        <>
          <TextField
            control={control}
            label="Email"
            name="email"
            rules={{ required: 'Informe o email' }}
          />
          <button onClick={() => void trigger('email')} type="button">
            Validar
          </button>
        </>
      )
    }
    render(<Form />)

    await user.click(screen.getByRole('button', { name: 'Validar' }))

    expect(await screen.findByText('Informe o email')).toHaveClass(
      'text-danger'
    )
    expect(screen.getByText('Email')).toHaveClass('text-danger')
  })

  it('password toggle: "Mostrar senha"/"Ocultar senha" with aria-pressed, visibility icons and no lock', async () => {
    const user = userEvent.setup()
    const { container } = render(<TextField label="Senha" type="password" />)
    const input = screen.getByLabelText('Senha')

    const show = screen.getByRole('button', { name: 'Mostrar senha' })
    expect(show).toHaveAttribute('aria-pressed', 'false')
    expect(within(show).getByText('visibility')).toBeInTheDocument()
    expect(input).toHaveAttribute('type', 'password')

    await user.click(show)

    const hide = screen.getByRole('button', { name: 'Ocultar senha' })
    expect(hide).toHaveAttribute('aria-pressed', 'true')
    expect(within(hide).getByText('visibility_off')).toBeInTheDocument()
    expect(input).toHaveAttribute('type', 'text')
    expect(container).not.toHaveTextContent('lock')
  })

  it('unique ids: two react-hook-form fields with the same name get different ids', () => {
    const Form = () => {
      const { control } = useForm({ defaultValues: { email: '' } })
      return <TextField control={control} label="Email" name="email" />
    }
    render(
      <>
        <Form />
        <Form />
      </>
    )
    const [first, second] = screen.getAllByRole('textbox', { name: 'Email' })

    expect(first?.id).toBeTruthy()
    expect(second?.id).toBeTruthy()
    expect(first?.id).not.toBe(second?.id)
  })

  it('unique ids: unbound fields get distinct ids from useId', () => {
    render(
      <>
        <TextField label="Cidade" />
        <TextField label="Cidade" />
      </>
    )
    const [first, second] = screen.getAllByRole('textbox', { name: 'Cidade' })

    expect(first?.id).toBeTruthy()
    expect(first?.id).not.toBe(second?.id)
  })

  it.each([
    ['small', 'h-10', 'rounded-lg'],
    ['medium', 'h-12', 'rounded-xl'],
    ['large', 'h-14', 'rounded-2xl']
  ] as const)(
    'M069 a %s loading field keeps label and help and pulses a %s %s bg-hover block',
    (size, height, radius) => {
      const { container } = render(
        <TextField
          helperText="Ajuda fictícia"
          label="Nome"
          loading
          size={size}
        />
      )
      const block = container.querySelector('[aria-busy="true"]')

      expect(screen.getByText('Nome')).toBeInTheDocument()
      expect(screen.getByText('Ajuda fictícia')).toBeInTheDocument()
      expect(block).toHaveClass(
        height,
        radius,
        'bg-hover',
        'motion-safe:animate-skeleton-pulse'
      )
      expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
      expect(container.querySelector('input, [tabindex]')).toBeNull()
    }
  )

  it('M070 when loading ends the field returns with its value at the same height', () => {
    const { container, rerender } = render(
      <TextField label="Nome" loading size="medium" value="Pessoa Exemplo" />
    )

    expect(container.querySelector('[aria-busy="true"]')).toHaveClass('h-12')

    rerender(
      <TextField
        label="Nome"
        loading={false}
        onChange={() => undefined}
        size="medium"
        value="Pessoa Exemplo"
      />
    )
    const input = screen.getByRole('textbox', { name: 'Nome' })

    expect(input).toHaveValue('Pessoa Exemplo')
    expect(boxOf(input)).toHaveClass('h-12')
    expect(container.querySelector('[aria-busy="true"]')).toBeNull()
  })

  it('M070 in react-hook-form mode the value survives the skeleton', () => {
    const Form = ({ loading }: { loading: boolean }) => {
      const { control } = useForm({ defaultValues: { nome: 'Pessoa Exemplo' } })
      return (
        <TextField
          control={control}
          label="Nome"
          loading={loading}
          name="nome"
        />
      )
    }
    const { rerender } = render(<Form loading />)

    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    rerender(<Form loading={false} />)
    expect(screen.getByRole('textbox', { name: 'Nome' })).toHaveValue(
      'Pessoa Exemplo'
    )
  })
})

describe('TextField — the caller of a form field', () => {
  it('hears the change and the blur, and the form keeps the value', async () => {
    const onChange = jest.fn()
    const onBlur = jest.fn()
    const Form = () => {
      const { control, watch } = useForm({ defaultValues: { nome: '' } })
      return (
        <>
          <TextField
            control={control}
            label="Nome"
            name="nome"
            onBlur={onBlur}
            onChange={onChange}
          />
          <output>{watch('nome')}</output>
        </>
      )
    }
    render(<Form />)

    await userEvent.type(screen.getByRole('textbox', { name: 'Nome' }), 'ok')
    await userEvent.tab()

    expect(screen.getByRole('status')).toHaveTextContent('ok')
    expect(onChange).toHaveBeenCalledTimes(2)
    expect(onBlur).toHaveBeenCalledTimes(1)
  })
})
