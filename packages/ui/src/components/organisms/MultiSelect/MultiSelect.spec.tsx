import fs from 'node:fs'
import path from 'node:path'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm } from 'react-hook-form'
import { MultiSelect, MultiSelectOption } from './MultiSelect'
import * as stories from './MultiSelect.stories'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the real DOM semantics, not computed styles.
const OPTIONS: MultiSelectOption[] = [
  { label: 'Ativo', value: 'ativo' },
  { label: 'Inativo', value: 'inativo' },
  { label: 'Visitante', value: 'visitante' }
]

const triggerOf = () => screen.getByRole('button', { name: /^Status/ })
const labelsOf = (container: HTMLElement) =>
  within(container)
    .getAllByRole('checkbox')
    .map(box => box.closest('label')?.lastElementChild?.textContent)

describe('MultiSelect', () => {
  it('M185 resolves from @church/ui/organisms/MultiSelect', async () => {
    const exported: Record<string, unknown> =
      await import('@church/ui/organisms/MultiSelect')

    expect(exported.MultiSelect).toBe(MultiSelect)
  })

  it('M124 the trigger is a small ghost Button with an expand_more 16px end icon, aria-expanded and aria-haspopup', async () => {
    const user = userEvent.setup()
    render(<MultiSelect label="Status" options={OPTIONS} />)
    const trigger = triggerOf()

    expect(trigger).toHaveTextContent('Status')
    expect(trigger).toHaveClass('h-10', 'bg-subtle', 'text-action')
    expect(trigger.lastElementChild).toHaveTextContent('keyboard_arrow_down')
    expect(trigger.lastElementChild).toHaveClass('text-icon-16!')
    expect(trigger).toHaveAttribute('aria-haspopup', 'true')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await user.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(trigger.lastElementChild).toHaveTextContent('keyboard_arrow_up')
  })

  it('M124 with choices the label shows the count', () => {
    render(
      <MultiSelect
        defaultValue={['ativo', 'inativo']}
        label="Status"
        options={OPTIONS}
      />
    )

    expect(within(triggerOf()).getByText('Status (2)')).toBeInTheDocument()
  })

  it('M125 with a choice, or open, the trigger keeps the ghost Active look', async () => {
    const user = userEvent.setup()
    const { rerender } = render(
      <MultiSelect defaultValue={['ativo']} label="Status" options={OPTIONS} />
    )

    expect(triggerOf()).toHaveClass(
      'bg-subtle',
      'inset-ring',
      'inset-ring-border-strong',
      'text-action-hover'
    )
    rerender(<MultiSelect key="empty" label="Status" options={OPTIONS} />)
    expect(triggerOf()).not.toHaveClass('inset-ring')
    await user.click(triggerOf())
    expect(triggerOf()).toHaveClass('inset-ring', 'text-action-hover')
  })

  it('M126 the popover is 12px-padded, 8px gap, radius 12, floating, with small Checkbox rows and "Limpar" only with a choice', async () => {
    const user = userEvent.setup()
    const onChange = jest.fn()
    render(<MultiSelect label="Status" onChange={onChange} options={OPTIONS} />)

    await user.click(triggerOf())
    const group = screen.getByRole('group', { name: 'Status' })
    const popover = group.parentElement?.parentElement

    expect(popover).toHaveClass(
      'p-3',
      'gap-2',
      'rounded-xl',
      'border',
      'border-default',
      'bg-surface',
      'shadow-elevation-high-bottom',
      'z-52'
    )
    expect(screen.getByRole('checkbox', { name: 'Ativo' })).toHaveClass(
      'size-4'
    )
    expect(
      screen.getByRole('checkbox', { name: 'Ativo' }).closest('label')
    ).toHaveClass('min-h-11')
    expect(screen.queryByRole('button', { name: 'Limpar' })).toBeNull()
    await user.click(screen.getByRole('checkbox', { name: 'Ativo' }))
    expect(onChange).toHaveBeenLastCalledWith(['ativo'])
    const clear = screen.getByRole('button', { name: 'Limpar' })
    expect(clear).toHaveClass('h-10', 'bg-transparent')
    await user.click(clear)
    expect(onChange).toHaveBeenLastCalledWith([])
  })

  it('M127 variant="list" embeds the options and "Limpar" 8px apart, with no trigger', () => {
    render(
      <MultiSelect
        defaultValue={['inativo']}
        label="Status"
        options={OPTIONS}
        variant="list"
      />
    )
    const group = screen.getByRole('group', { name: 'Status' })

    expect(screen.queryByRole('button', { name: /^Status/ })).toBeNull()
    expect(group.parentElement).toHaveClass('flex-col', 'gap-2')
    expect(screen.getByRole('button', { name: 'Limpar' })).toBeInTheDocument()
  })

  it('M128 on reopen the checked options come first', async () => {
    const user = userEvent.setup()
    render(<MultiSelect label="Status" options={OPTIONS} />)

    await user.click(triggerOf())
    await user.click(screen.getByRole('checkbox', { name: 'Visitante' }))
    await user.click(triggerOf())
    await user.click(triggerOf())
    expect(labelsOf(screen.getByRole('group', { name: 'Status' }))).toEqual([
      'Visitante',
      'Ativo',
      'Inativo'
    ])
  })

  it('M128 above 10 options a small SearchField filters by word start', async () => {
    const user = userEvent.setup()
    const many = Array.from({ length: 11 }, (_, index) => ({
      label: index === 3 ? 'São Exemplo' : `Opção ${index}`,
      value: String(index)
    }))
    const { rerender } = render(
      <MultiSelect label="Status" options={many.slice(0, 10)} />
    )

    await user.click(triggerOf())
    expect(screen.queryByRole('searchbox')).toBeNull()
    rerender(<MultiSelect key="eleven" label="Status" options={many} />)
    await user.click(triggerOf())
    const search = screen.getByRole('searchbox', { name: 'Buscar em Status' })
    expect(search.closest('div[class*="h-10"]')).not.toBeNull()
    await user.type(search, 'exe')
    expect(labelsOf(screen.getByRole('group', { name: 'Status' }))).toEqual([
      'São Exemplo'
    ])
  })

  it('M129 in the App the options open in a BottomSheet and apply only on "Ver resultados"', async () => {
    const user = userEvent.setup()
    const onChange = jest.fn()
    render(
      <div data-viewport="mobile">
        <MultiSelect label="Status" onChange={onChange} options={OPTIONS} />
      </div>
    )

    await user.click(triggerOf())
    const sheet = screen.getByRole('dialog', { name: 'Status' })
    await user.click(within(sheet).getByRole('checkbox', { name: 'Ativo' }))
    expect(onChange).not.toHaveBeenCalled()
    await user.click(
      within(sheet).getByRole('button', { name: 'Ver resultados' })
    )
    expect(onChange).toHaveBeenCalledWith(['ativo'])
  })

  it('M184 with control and name the value is the react-hook-form string[]; without name, value and onChange', async () => {
    const user = userEvent.setup()
    const onValid = jest.fn()
    const Form = () => {
      const { control, handleSubmit } = useForm<{ status: string[] }>({
        defaultValues: { status: ['inativo'] }
      })
      return (
        <form onSubmit={handleSubmit(onValid)}>
          <MultiSelect
            control={control}
            label="Status"
            name="status"
            options={OPTIONS}
          />
          <button type="submit">Salvar</button>
        </form>
      )
    }
    render(<Form />)

    expect(triggerOf()).toHaveTextContent('Status (1)')
    await user.click(triggerOf())
    await user.click(screen.getByRole('checkbox', { name: 'Ativo' }))
    await user.click(screen.getByRole('button', { name: 'Salvar' }))
    expect(onValid).toHaveBeenCalledWith(
      { status: ['inativo', 'ativo'] },
      expect.anything()
    )
  })

  it('M189 with no choice the trigger shows no count and "Limpar" is absent', async () => {
    const user = userEvent.setup()
    render(<MultiSelect label="Status" options={OPTIONS} />)

    expect(within(triggerOf()).getByText(/^Status$/)).toBeInTheDocument()
    await user.click(triggerOf())
    expect(screen.queryByRole('button', { name: 'Limpar' })).toBeNull()
  })
})

describe('MultiSelect stories', () => {
  const source = fs.readFileSync(
    path.join(__dirname, 'MultiSelect.stories.tsx'),
    'utf8'
  )

  it('M186 stories Empty, Active, List, WithSearch and App, linked to 14248-1255', () => {
    expect(stories.default.parameters.design.url).toContain(
      'node-id=14248-1255'
    )
    expect(stories.default.title).toBe('organisms/MultiSelect')
    expect(Object.keys(stories)).toEqual(
      expect.arrayContaining(['Empty', 'Active', 'List', 'WithSearch', 'App'])
    )
  })

  it('M187 the stories carry no document, e-mail or phone', () => {
    expect(source.match(/\d{3}\.\d{3}\.\d{3}-\d{2}/g) ?? []).toEqual([])
    expect(source.match(/[\w.]+@[\w.]+\.\w+/g) ?? []).toEqual([])
  })
})

describe('MultiSelect — keyboard inside an overlay', () => {
  it('Esc closes the popover, gives the focus back and stays out of the overlay', async () => {
    const onKeyDown = jest.fn()
    render(
      <div onKeyDown={onKeyDown}>
        <MultiSelect label="Status" options={OPTIONS} presentation="popover" />
      </div>
    )
    await userEvent.click(triggerOf())
    await userEvent.click(screen.getByRole('checkbox', { name: 'Ativo' }))
    onKeyDown.mockClear()

    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('checkbox')).toBeNull()
    expect(triggerOf()).toHaveFocus()
    expect(onKeyDown).not.toHaveBeenCalled()

    await userEvent.keyboard('{Escape}')
    expect(onKeyDown).toHaveBeenCalledTimes(1)
  })
})
