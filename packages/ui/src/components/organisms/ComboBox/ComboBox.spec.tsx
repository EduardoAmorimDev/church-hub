import fs from 'node:fs'
import path from 'node:path'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm } from 'react-hook-form'
import { ComboBox, ComboBoxOption } from './ComboBox'
import * as stories from './ComboBox.stories'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the real DOM semantics, not computed styles.
const OPTIONS: ComboBoxOption[] = [
  { label: 'Ação Social', value: 'acao' },
  { label: 'Acolhimento', value: 'acolhimento' },
  { label: 'Louvor', value: 'louvor' }
]

const inputOf = () => screen.getByRole('combobox', { name: 'Ministérios' })
const boxOf = () => {
  const box = inputOf().parentElement
  if (!box) throw new Error('no box')
  return box
}
const chipOf = (label: string) => {
  const chip = screen.getByRole('button', {
    name: `Remover ${label}`
  }).parentElement
  if (!chip) throw new Error(`no chip for ${label}`)
  return chip
}

describe('ComboBox', () => {
  it('M185 resolves from @church/ui/organisms/ComboBox', async () => {
    const exported: Record<string, unknown> =
      await import('@church/ui/organisms/ComboBox')

    expect(exported.ComboBox).toBe(ComboBox)
  })

  it('M104 label f3 4px above a 48px box (8/12, radius 12, 4px gap, surface, border-control) with chips before the search and an expand_more chevron', () => {
    render(
      <ComboBox
        defaultValue={['louvor']}
        label="Ministérios"
        options={OPTIONS}
      />
    )
    const label = screen.getByText('Ministérios')
    const box = boxOf()
    const chevron = box.lastElementChild

    expect(label).toHaveClass('text-size-50', 'font-medium', 'text-primary')
    expect(label.parentElement).toHaveClass('flex-col', 'gap-1')
    expect(box).toHaveClass(
      'min-h-12',
      'py-2',
      'px-3',
      'rounded-xl',
      'gap-1',
      'flex-wrap',
      'bg-surface',
      'border',
      'border-control'
    )
    expect(box).not.toHaveClass('border-emphasis')
    expect(box.firstElementChild).toBe(chipOf('Louvor'))
    expect(chevron).toHaveTextContent('keyboard_arrow_down')
    expect(chevron).toHaveClass('text-icon-24!')
  })

  it('M104 open, the box is border-emphasis and the chevron turns to expand_less', async () => {
    const user = userEvent.setup()
    render(<ComboBox label="Ministérios" options={OPTIONS} />)

    await user.click(inputOf())
    expect(inputOf()).toHaveAttribute('aria-expanded', 'true')
    expect(boxOf()).toHaveClass('border-emphasis')
    expect(boxOf()).not.toHaveClass('border-control')
    expect(boxOf().lastElementChild).toHaveTextContent('keyboard_arrow_up')
  })

  it('M105 chips are 24px, 0/4/0/8, radius 6, bg-selected, p2, with a 20px remove button (close 16) named after the label, in choice order and never truncated', async () => {
    const user = userEvent.setup()
    const onChange = jest.fn()
    render(
      <ComboBox
        defaultValue={['louvor', 'acao']}
        label="Ministérios"
        onChange={onChange}
        options={OPTIONS}
      />
    )
    const chip = chipOf('Louvor')
    const remove = screen.getByRole('button', { name: 'Remover Louvor' })

    expect(chip).toHaveClass(
      'h-6',
      'pl-2',
      'pr-1',
      'gap-1',
      'rounded-md',
      'bg-selected',
      'text-size-50',
      'font-normal',
      'text-primary',
      'whitespace-nowrap'
    )
    expect(chip).not.toHaveClass('truncate')
    expect(remove).toHaveClass('size-5', 'rounded-md')
    expect(remove.firstElementChild).toHaveClass('text-icon-16!')
    expect(remove.firstElementChild).toHaveTextContent('close')
    expect(
      Array.from(boxOf().querySelectorAll('button')).map(button =>
        button.getAttribute('aria-label')
      )
    ).toEqual(['Remover Louvor', 'Remover Ação Social'])
    await user.click(remove)
    expect(onChange).toHaveBeenCalledWith(['acao'])
  })

  it('M106 the search is p2 with the "Buscar e adicionar" placeholder in text-placeholder', () => {
    render(<ComboBox label="Ministérios" options={OPTIONS} />)

    expect(inputOf()).toHaveAttribute('placeholder', 'Buscar e adicionar')
    expect(inputOf()).toHaveClass(
      'text-size-50',
      'font-normal',
      'placeholder:text-placeholder'
    )
  })

  it('M106 typing filters by word start, ignoring accents and case; no match shows "Nenhum item encontrado"', async () => {
    const user = userEvent.setup()
    render(<ComboBox label="Ministérios" options={OPTIONS} />)

    await user.type(inputOf(), 'ACA')
    expect(
      screen.getAllByRole('option').map(option => option.textContent)
    ).toEqual(['Ação Social'])
    await user.clear(inputOf())
    await user.type(inputOf(), 'soc')
    expect(
      screen.getAllByRole('option').map(option => option.textContent)
    ).toEqual(['Ação Social'])
    await user.clear(inputOf())
    await user.type(inputOf(), 'cial')
    expect(screen.queryAllByRole('option')).toHaveLength(0)
    expect(screen.getByText('Nenhum item encontrado')).toBeInTheDocument()
  })

  it('M107 the open list is a floating 4px-padded radius-12 surface; options are 40px, 0/12, radius 8, p2; chosen ones show a 20px check; the active one is bg-hover', async () => {
    const user = userEvent.setup()
    render(
      <ComboBox defaultValue={['acao']} label="Ministérios" options={OPTIONS} />
    )

    await user.click(inputOf())
    const listbox = screen.getByRole('listbox')
    const [first, second] = screen.getAllByRole('option')

    expect(listbox.parentElement).toHaveClass(
      'p-1',
      'rounded-xl',
      'border',
      'border-default',
      'bg-surface',
      'shadow-elevation-high-bottom',
      'z-52'
    )
    expect(first).toHaveClass(
      'h-10',
      'px-3',
      'gap-2',
      'rounded-lg',
      'text-size-50',
      'font-normal',
      'text-primary',
      'bg-hover'
    )
    expect(second).not.toHaveClass('bg-hover')
    expect(first).toHaveAttribute('aria-selected', 'true')
    expect(first?.lastElementChild).toHaveTextContent('check')
    expect(first?.lastElementChild).toHaveClass('text-icon-20!', 'text-primary')
    expect(within(second as HTMLElement).queryByText('check')).toBeNull()
  })

  it('M108 roles: combobox input and a multiselectable listbox; Enter toggles the active option', async () => {
    const user = userEvent.setup()
    const onChange = jest.fn()
    render(
      <ComboBox label="Ministérios" onChange={onChange} options={OPTIONS} />
    )

    await user.click(inputOf())
    expect(screen.getByRole('listbox')).toHaveAttribute(
      'aria-multiselectable',
      'true'
    )
    await user.keyboard('{ArrowDown}{Enter}')
    expect(onChange).toHaveBeenLastCalledWith(['acolhimento'])
    await user.keyboard('{Enter}')
    expect(onChange).toHaveBeenLastCalledWith([])
  })

  it('M108 Backspace on an empty search removes the last chip and Esc closes the list', async () => {
    const user = userEvent.setup()
    const onChange = jest.fn()
    render(
      <ComboBox
        defaultValue={['acao', 'louvor']}
        label="Ministérios"
        onChange={onChange}
        options={OPTIONS}
      />
    )

    await user.click(inputOf())
    await user.keyboard('{Backspace}')
    expect(onChange).toHaveBeenLastCalledWith(['acao'])
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(inputOf()).toHaveAttribute('aria-expanded', 'false')
  })

  it('M109 in the App the list opens in a BottomSheet instead of the popover', async () => {
    const user = userEvent.setup()
    render(
      <div data-viewport="mobile">
        <ComboBox label="Ministérios" options={OPTIONS} />
      </div>
    )

    await user.click(inputOf())
    const sheet = screen.getByRole('dialog', { name: 'Ministérios' })

    expect(within(sheet).getByRole('listbox')).toBeInTheDocument()
    expect(within(sheet).getAllByRole('option')).toHaveLength(3)
  })

  it('M110 loading keeps the label and pulses a 48px radius-12 bg-hover block with nothing focusable', () => {
    render(<ComboBox label="Ministérios" loading options={OPTIONS} />)
    const block = screen
      .getByText('Ministérios')
      .parentElement?.querySelector('[aria-busy="true"]')

    expect(block).toHaveClass(
      'h-12',
      'rounded-xl',
      'bg-hover',
      'motion-safe:animate-skeleton-pulse'
    )
    expect(screen.queryByRole('combobox')).toBeNull()
  })

  it('M111 with control and name the value is the react-hook-form string[]', async () => {
    const user = userEvent.setup()
    const onValid = jest.fn()
    const Form = () => {
      const { control, handleSubmit } = useForm<{ ministerios: string[] }>({
        defaultValues: { ministerios: ['louvor'] }
      })
      return (
        <form onSubmit={handleSubmit(onValid)}>
          <ComboBox
            control={control}
            label="Ministérios"
            name="ministerios"
            options={OPTIONS}
          />
          <button type="submit">Salvar</button>
        </form>
      )
    }
    render(<Form />)

    expect(chipOf('Louvor')).toBeInTheDocument()
    await user.click(inputOf())
    await user.click(screen.getByRole('option', { name: 'Ação Social' }))
    await user.click(screen.getByRole('button', { name: 'Salvar' }))
    expect(onValid).toHaveBeenCalledWith(
      { ministerios: ['louvor', 'acao'] },
      expect.anything()
    )
  })

  it('M188 with no choice there are no chips, only the placeholder', () => {
    render(<ComboBox label="Ministérios" options={OPTIONS} />)

    expect(boxOf().querySelectorAll('button')).toHaveLength(0)
    expect(inputOf()).toHaveAttribute('placeholder', 'Buscar e adicionar')
  })
})

describe('ComboBox stories', () => {
  const source = fs.readFileSync(
    path.join(__dirname, 'ComboBox.stories.tsx'),
    'utf8'
  )

  it('M186 one story per state of the Figma set (Empty, Filled, Open, Skeleton, App), linked to 14253-205', () => {
    expect(stories.default.parameters.design.url).toContain('node-id=14253-205')
    expect(stories.default.title).toBe('organisms/ComboBox')
    expect(Object.keys(stories)).toEqual(
      expect.arrayContaining(['Empty', 'Filled', 'Open', 'Skeleton', 'App'])
    )
  })

  it('M187 the stories carry no document, e-mail or phone that is not obviously fake', () => {
    const documents = source.match(/\d{3}\.\d{3}\.\d{3}-\d{2}/g) ?? []
    const emails = source.match(/[\w.]+@[\w.]+\.\w+/g) ?? []

    expect(documents.filter(value => value !== '000.000.000-00')).toEqual([])
    expect(emails.filter(value => !value.endsWith('@exemplo.com'))).toEqual([])
  })
})

describe('ComboBox — keyboard inside an overlay', () => {
  it('Esc closes the list first and only then reaches the overlay', async () => {
    const onKeyDown = jest.fn()
    render(
      <div onKeyDown={onKeyDown}>
        <ComboBox
          label="Ministérios"
          options={OPTIONS}
          presentation="popover"
        />
      </div>
    )
    await userEvent.click(inputOf())
    onKeyDown.mockClear()

    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(onKeyDown).not.toHaveBeenCalled()

    await userEvent.keyboard('{Escape}')
    expect(onKeyDown).toHaveBeenCalledTimes(1)
  })

  it('the active option scrolls into view', async () => {
    const scrolled: string[] = []
    const original = Element.prototype.scrollIntoView
    Element.prototype.scrollIntoView = function (this: Element) {
      scrolled.push(this.textContent ?? '')
    }
    render(
      <ComboBox label="Ministérios" options={OPTIONS} presentation="popover" />
    )
    await userEvent.click(inputOf())
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    Element.prototype.scrollIntoView = original

    expect(scrolled.at(-1)).toBe('Louvor')
  })
})
