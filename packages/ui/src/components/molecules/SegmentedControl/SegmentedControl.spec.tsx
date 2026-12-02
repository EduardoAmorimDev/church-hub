import fs from 'node:fs'
import path from 'node:path'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm } from 'react-hook-form'
import { SegmentedControl, SegmentedControlOption } from './SegmentedControl'
import * as stories from './SegmentedControl.stories'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the real DOM semantics, not computed styles.
const OPTIONS: SegmentedControlOption[] = [
  { label: 'Dia', value: 'dia' },
  { label: 'Semana', value: 'semana' },
  { label: 'Mês', value: 'mes' }
]

const groupOf = () => screen.getByRole('radiogroup', { name: 'Período' })

describe('SegmentedControl', () => {
  it('M185 resolves from @church/ui/molecules/SegmentedControl', async () => {
    const exported: Record<string, unknown> =
      await import('@church/ui/molecules/SegmentedControl')

    expect(exported.SegmentedControl).toBe(SegmentedControl)
  })

  it('M130 a bg-subtle rail with 4px padding and gap, radius 12; options share the width', () => {
    render(<SegmentedControl aria-label="Período" options={OPTIONS} />)

    expect(groupOf()).toHaveClass(
      'w-full',
      'bg-subtle',
      'p-1',
      'gap-1',
      'rounded-xl'
    )
    screen.getAllByRole('radio').forEach(option => {
      expect(option).toHaveClass('flex-1', 'basis-0')
    })
  })

  it.each([
    [undefined, 'h-9', 'h-11'],
    ['large', 'h-11', 'h-9']
  ] as const)(
    'M131 size %s: options are %s, 0/12, 8px gap, radius 10, f3, no wrap',
    (size, height, other) => {
      render(
        <SegmentedControl aria-label="Período" options={OPTIONS} size={size} />
      )
      const [option] = screen.getAllByRole('radio')

      expect(option).toHaveClass(
        height,
        'px-3',
        'gap-2',
        'rounded-10',
        'text-size-50',
        'font-medium',
        'whitespace-nowrap'
      )
      expect(option).not.toHaveClass(other)
    }
  )

  it('M132 the chosen option is a raised surface in text-primary; the others are text-secondary with no fill', () => {
    render(
      <SegmentedControl
        aria-label="Período"
        defaultValue="semana"
        options={OPTIONS}
      />
    )
    const chosen = screen.getByRole('radio', { name: 'Semana' })
    const other = screen.getByRole('radio', { name: 'Dia' })

    expect(chosen).toHaveClass(
      'bg-surface',
      'shadow-elevation-low-bottom-24',
      'text-primary'
    )
    expect(other).toHaveClass('text-secondary', 'bg-transparent')
    expect(other).not.toHaveClass('bg-surface')
  })

  it('M133 a radiogroup of radios with aria-checked; arrows move focus and choose with a roving tabindex', async () => {
    const user = userEvent.setup()
    const onChange = jest.fn()
    render(
      <SegmentedControl
        aria-label="Período"
        onChange={onChange}
        options={OPTIONS}
      />
    )
    const [dia, semana, mes] = screen.getAllByRole('radio')

    expect(dia).toHaveAttribute('aria-checked', 'true')
    expect(dia).toHaveAttribute('tabindex', '0')
    expect(semana).toHaveAttribute('tabindex', '-1')
    await user.tab()
    expect(dia).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(semana).toHaveFocus()
    expect(semana).toHaveAttribute('aria-checked', 'true')
    expect(semana).toHaveAttribute('tabindex', '0')
    expect(onChange).toHaveBeenLastCalledWith('semana')
    await user.keyboard('{ArrowLeft}{ArrowLeft}')
    expect(mes).toHaveFocus()
    expect(onChange).toHaveBeenLastCalledWith('mes')
  })

  it('M134 a count above 0 shows the CountBadge after the label; 0 shows nothing', () => {
    render(
      <SegmentedControl
        aria-label="Período"
        options={[
          { count: 3, label: 'Abertos', value: 'abertos' },
          { count: 0, label: 'Fechados', value: 'fechados' }
        ]}
      />
    )
    const open = screen.getByRole('radio', { name: /Abertos/ })

    expect(open.lastElementChild).toHaveClass('bg-danger-solid')
    expect(open.lastElementChild).toHaveTextContent('3')
    expect(
      screen.getByRole('radio', { name: 'Fechados' }).children
    ).toHaveLength(0)
  })

  it('M184 with control and name the value is the react-hook-form string', async () => {
    const user = userEvent.setup()
    const onValid = jest.fn()
    const Form = () => {
      const { control, handleSubmit } = useForm<{ periodo: string }>({
        defaultValues: { periodo: 'mes' }
      })
      return (
        <form onSubmit={handleSubmit(onValid)}>
          <SegmentedControl
            aria-label="Período"
            control={control}
            name="periodo"
            options={OPTIONS}
          />
          <button type="submit">Salvar</button>
        </form>
      )
    }
    render(<Form />)

    expect(screen.getByRole('radio', { name: 'Mês' })).toHaveAttribute(
      'aria-checked',
      'true'
    )
    await user.click(screen.getByRole('radio', { name: 'Dia' }))
    await user.click(screen.getByRole('button', { name: 'Salvar' }))
    expect(onValid).toHaveBeenCalledWith({ periodo: 'dia' }, expect.anything())
  })

  it('M184 without name it is controlled by value and onChange', async () => {
    const user = userEvent.setup()
    const onChange = jest.fn()
    render(
      <SegmentedControl
        aria-label="Período"
        onChange={onChange}
        options={OPTIONS}
        value="mes"
      />
    )

    await user.click(screen.getByRole('radio', { name: 'Dia' }))
    expect(onChange).toHaveBeenCalledWith('dia')
    expect(screen.getByRole('radio', { name: 'Mês' })).toHaveAttribute(
      'aria-checked',
      'true'
    )
  })

  it.each([1, 5])(
    'M194 with %s options it renders the ones it received',
    count => {
      render(
        <SegmentedControl
          aria-label="Período"
          options={Array.from({ length: count }, (_, index) => ({
            label: `Opção ${index}`,
            value: String(index)
          }))}
        />
      )

      expect(screen.getAllByRole('radio')).toHaveLength(count)
    }
  )
})

describe('SegmentedControl stories', () => {
  const source = fs.readFileSync(
    path.join(__dirname, 'SegmentedControl.stories.tsx'),
    'utf8'
  )

  it('M186 M194 stories for both sizes, 2 and 4 options and count, documenting the 2 to 4 limit, linked to 14239-205', () => {
    expect(stories.default.parameters.design.url).toContain('node-id=14239-205')
    expect(stories.default.title).toBe('molecules/SegmentedControl')
    expect(stories.default.parameters.docs.description.component).toContain(
      '2 to 4'
    )
    expect(Object.keys(stories)).toEqual(
      expect.arrayContaining([
        'Medium',
        'Large',
        'TwoOptions',
        'FourOptions',
        'WithCount'
      ])
    )
  })

  it('M187 the stories carry no document, e-mail or phone', () => {
    expect(source.match(/\d{3}\.\d{3}\.\d{3}-\d{2}/g) ?? []).toEqual([])
    expect(source.match(/[\w.]+@[\w.]+\.\w+/g) ?? []).toEqual([])
  })
})
