import { render, screen, within } from '@testing-library/react'
import { Icon } from '@church/ui/atoms/Icon'
import { Field, FieldProps } from './Field'

const renderField = (props: FieldProps = {}) => {
  render(
    <Field
      aria-label="Campo fictício"
      placeholder="Digite aqui"
      startAdornment={<Icon name="person" />}
      {...props}
    />
  )
  const input = screen.getByRole('textbox', { name: 'Campo fictício' })
  const box = input.parentElement

  if (!box) throw new Error('Field renders its input inside a box')

  return { box, icon: screen.getByText('person'), input }
}

const hasToken = (element: HTMLElement, token: string) =>
  element.className.split(' ').includes(token)

describe('Field', () => {
  it.each([
    ['small', ['h-10', 'px-3', 'py-1.5', 'rounded-lg']],
    ['medium', ['h-12', 'px-3.5', 'py-3', 'rounded-xl']],
    ['large', ['h-14', 'px-4.5', 'py-3.5', 'rounded-2xl']]
  ] as const)(
    'M005 the %s box has its height, padding and radius',
    (size, boxClasses) => {
      const { box } = renderField({ size })

      expect(box).toHaveClass(...boxClasses)
    }
  )

  it('M005 the small box is no longer 32px', () => {
    const { box } = renderField({ size: 'small' })

    expect(box).not.toHaveClass('h-8')
  })

  it('M006 the enabled box rests on a 1px border-emphasis over bg-surface', () => {
    const { box } = renderField()

    expect(box).toHaveClass('border', 'border-emphasis', 'bg-surface')
    expect(box).not.toHaveClass('border-control')
  })

  it('M006 a filled box keeps the border-emphasis border', () => {
    const { box } = renderField({ defaultValue: 'Valor fictício' })

    expect(box).toHaveClass('border-emphasis')
  })

  it('M007 hover without focus turns the border border-default', () => {
    const { box } = renderField()

    expect(hasToken(box, 'hover:not-focus-within:border-default')).toBe(true)
    expect(box.className).not.toContain('border-neutral-83')
  })

  it('M011 focus draws the focus-ring border and a 1px focus-ring ring, value text-primary', () => {
    const { box, input } = renderField()

    expect(box).toHaveClass(
      'focus-within:border-focus-ring',
      'focus-within:ring-1',
      'focus-within:ring-focus-ring',
      'transition-[border-color,box-shadow]',
      'duration-150'
    )
    expect(input).toHaveClass('text-primary')
  })

  it('M012 the placeholder uses text-placeholder', () => {
    const { input } = renderField()

    expect(input).toHaveClass('placeholder:text-placeholder')
    expect(input).not.toHaveClass('placeholder:text-secondary')
  })

  it.each([
    ['small', 'text-icon-20!'],
    ['medium', 'text-icon-24!'],
    ['large', 'text-icon-28!']
  ] as const)(
    'M013 the %s box draws its adornment at %s',
    (size, iconClass) => {
      const { icon } = renderField({ size })

      expect(icon).toHaveClass('text-secondary', iconClass)
    }
  )

  it.each([
    ['small', 'text-icon-20!'],
    ['medium', 'text-icon-24!'],
    ['large', 'text-icon-28!']
  ] as const)('M013 the %s password eye is %s', (size, iconClass) => {
    render(<Field aria-label="Senha fictícia" size={size} type="password" />)
    const button = screen.getByRole('button', { name: 'Mostrar senha' })

    expect(within(button).getByText('visibility')).toHaveClass(iconClass)
  })

  it.each([
    ['small', 'error', 'error', 'text-icon-20!'],
    ['medium', 'error', 'error', 'text-icon-24!'],
    ['large', 'success', 'check_circle', 'text-icon-28!']
  ] as const)(
    'M013 the %s %s box ends in its status glyph at the field icon size',
    (size, state, glyph, iconClass) => {
      const { box } = renderField({ size, state })

      expect(within(box).getByText(glyph)).toHaveClass(iconClass)
    }
  )

  it.each([
    ['small', 'text-size-50'],
    ['medium', 'text-size-75'],
    ['large', 'text-size-100']
  ] as const)(
    'M014 read-only %s shows the value at weight 500 in text-primary without border or padding',
    (size, typeClass) => {
      const { box, input } = renderField({ readOnly: true, size })

      expect(input).toHaveClass('font-medium', 'text-primary', typeClass)
      expect(box).toHaveClass('border-0', 'px-0', 'py-0')
    }
  )

  it('M014 a read-only box draws no status glyph', () => {
    const { box } = renderField({ readOnly: true, state: 'error' })

    expect(within(box).queryByText('error')).not.toBeInTheDocument()
  })

  it('M010 disabled: no visible border, bg-subtle box, text-disabled value, placeholder and adornment', () => {
    const { box, icon, input } = renderField({ disabled: true })

    expect(box).toHaveClass(
      'border-transparent',
      'bg-subtle',
      'cursor-not-allowed'
    )
    expect(box).not.toHaveClass('bg-hover')
    expect(box).not.toHaveClass('border-default')
    expect(box).not.toHaveClass('bg-surface')
    expect(
      box.className.split(' ').some(token => token.startsWith('hover:'))
    ).toBe(false)
    expect(input).toHaveClass(
      'text-disabled',
      'placeholder:text-disabled',
      'cursor-not-allowed'
    )
    expect(icon).toHaveAttribute('data-disabled', 'true')
    expect(icon).toHaveClass('data-[disabled=true]:text-disabled')
    expect(input).toBeDisabled()
  })

  it('M010 a disabled box in error draws no status glyph', () => {
    const { box } = renderField({ disabled: true, state: 'error' })

    expect(within(box).queryByText('error')).not.toBeInTheDocument()
  })

  it.each([
    ['small', 'gap-2'],
    ['medium', 'gap-3'],
    ['large', 'gap-3.5']
  ] as const)(
    'M092 in error the %s status glyph follows the end adornment %s apart',
    (size, gap) => {
      const { box } = renderField({
        endAdornment: <Icon name="badge" />,
        size,
        state: 'error'
      })
      const adornment = within(box).getByText('badge')
      const glyph = within(box).getByText('error')

      expect(adornment.parentElement).toBe(glyph.parentElement)
      expect(adornment.nextElementSibling).toBe(glyph)
      expect(glyph.parentElement).toHaveClass('inline-flex', gap)
      expect(box.lastElementChild).toBe(glyph.parentElement)
    }
  )

  it('M092 in success the status glyph also follows the end adornment', () => {
    const { box } = renderField({
      endAdornment: <Icon name="badge" />,
      size: 'medium',
      state: 'success'
    })
    const glyph = within(box).getByText('check_circle')

    expect(within(box).getByText('badge').nextElementSibling).toBe(glyph)
    expect(glyph.parentElement).toHaveClass('gap-3')
    expect(glyph.parentElement).not.toHaveClass('gap-2')
  })

  it('M092 without an end adornment the status glyph sits in the box itself', () => {
    const { box } = renderField({ size: 'large', state: 'error' })

    expect(within(box).getByText('error').parentElement).toBe(box)
  })
})
