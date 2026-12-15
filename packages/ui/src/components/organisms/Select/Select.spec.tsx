import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { FormProvider, useForm } from 'react-hook-form'
import { resolveIconName } from '@church/ui/atoms/Icon'
import { Dialog } from '@church/ui/organisms/Dialog'
import { APP_MEDIA_QUERY, LAYER } from '@church/ui/utils'
import { layer } from '@church/tokens'
import { Select, SelectOption, SelectProps } from '.'

// why: jsdom loads no Tailwind CSS and has no layout, so these specs assert
// the utility classes requested and the real DOM semantics.
let narrow = false

const mediaQueryList = (query: string): MediaQueryList => ({
  get matches() {
    return narrow && query === APP_MEDIA_QUERY
  },
  media: query,
  onchange: null,
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  addListener: jest.fn(),
  removeListener: jest.fn(),
  dispatchEvent: jest.fn(() => false)
})

const matchMedia = jest.fn(mediaQueryList)
const scrollIntoView = jest.fn()

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: matchMedia,
    writable: true
  })
  Object.defineProperty(Element.prototype, 'scrollIntoView', {
    configurable: true,
    value: scrollIntoView,
    writable: true
  })
})

beforeEach(() => {
  narrow = false
  matchMedia.mockClear()
  scrollIntoView.mockClear()
})

afterEach(() => {
  document.body.style.overflow = ''
})

// invariant: synthetic data only (constitution, Principle V).
const GROUPS: SelectOption[] = [
  { value: 'gc-1', label: 'GC Exemplo Norte', iconName: 'groups' },
  { value: 'gc-2', label: 'GC Exemplo Sul', description: 'Rede Exemplo Sul' },
  { value: 'gc-3', label: 'GC Exemplo Leste', disabled: true },
  { value: 'gc-4', label: 'GC Exemplo Oeste' }
]

const NEIGHBORHOODS: SelectOption[] = [
  { value: 'pinheiros', label: 'Pinheiros' },
  { value: 'sao-joao', label: 'São João', description: 'Zona Exemplo' },
  { value: 'se', label: 'Sé' },
  { value: 'santana', label: 'Santana' }
]

const MANY: SelectOption[] = Array.from({ length: 8 }, (_, index) => ({
  value: `opcao-${index + 1}`,
  label: `Opção Exemplo ${index + 1}`
}))

const renderSelect = (props: Partial<SelectProps> = {}) =>
  render(<Select label="GC" options={GROUPS} {...props} />)

const triggerOf = () => {
  const trigger = document.querySelector<HTMLElement>(
    '[aria-haspopup="listbox"]'
  )
  if (!trigger) throw new Error('no trigger')
  return trigger
}
const boxOf = () => {
  const box = triggerOf().parentElement
  if (!box) throw new Error('no box')
  return box
}
const valueOf = () => {
  const value = document.getElementById(
    triggerOf().getAttribute('aria-labelledby')?.split(' ').pop() ?? ''
  )
  if (!value) throw new Error('no value')
  return value
}
const chevronOf = () => {
  const chevron = boxOf().lastElementChild
  if (!(chevron instanceof HTMLElement)) throw new Error('no chevron')
  return chevron
}
const listOf = () => screen.getByRole('listbox')
const optionOf = (name: string | RegExp) => screen.getByRole('option', { name })
const searchOf = () => screen.getByRole('combobox', { name: /^Buscar em/ })
const isPopover = () =>
  screen.queryByRole('listbox') !== null &&
  screen.queryByRole('dialog') === null
const isSheet = () => screen.queryByRole('dialog') !== null
const scrimOf = () => {
  const scrim = document.querySelector<HTMLElement>('.bg-scrim')
  if (!scrim) throw new Error('no scrim')
  return scrim
}

describe('Select', () => {
  it('auto presentation (C1)', async () => {
    const user = userEvent.setup()

    const wide = render(<Select label="GC" options={GROUPS} />)
    await user.click(triggerOf())
    expect(isPopover()).toBe(true)
    wide.unmount()

    narrow = true
    const narrowWindow = render(<Select label="GC" options={GROUPS} />)
    await user.click(triggerOf())
    expect(screen.getByRole('dialog', { name: 'GC' })).toBeInTheDocument()
    narrowWindow.unmount()

    const desktop = render(
      <div data-viewport="desktop">
        <Select label="GC" options={GROUPS} />
      </div>
    )
    await user.click(triggerOf())
    expect(isPopover()).toBe(true)
    desktop.unmount()

    narrow = false
    render(
      <div data-viewport="mobile">
        <Select label="GC" options={GROUPS} />
      </div>
    )
    await user.click(triggerOf())
    expect(isSheet()).toBe(true)
  })

  it('closed markup ignores the viewport (C2)', () => {
    const tree = (
      <Select
        clearable
        defaultValue="gc-1"
        helperText="Só GCs da sua rede."
        label="GC"
        options={GROUPS}
        searchable
      />
    )

    narrow = true
    const narrowHtml = renderToString(tree)
    narrow = false
    const wideHtml = renderToString(tree)
    render(tree)

    expect(narrowHtml).toBe(wideHtml)
    expect(matchMedia).not.toHaveBeenCalled()
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('forced presentation (C3)', async () => {
    const user = userEvent.setup()
    narrow = true

    const popover = render(
      <div data-viewport="mobile">
        <Select label="GC" options={GROUPS} presentation="popover" />
      </div>
    )
    await user.click(triggerOf())
    expect(isPopover()).toBe(true)
    popover.unmount()

    narrow = false
    render(
      <div data-viewport="desktop">
        <Select label="GC" options={GROUPS} presentation="sheet" />
      </div>
    )
    await user.click(triggerOf())
    expect(isSheet()).toBe(true)
  })

  it('presentation is fixed while open (C4)', async () => {
    const user = userEvent.setup()
    const { rerender, unmount } = renderSelect()

    await user.click(triggerOf())
    expect(isPopover()).toBe(true)

    narrow = true
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })
    // why: a re-render while open fails any build that reads the width
    // during render instead of only when it opens.
    rerender(<Select helperText="Largura nova" label="GC" options={GROUPS} />)
    expect(screen.getByText('Largura nova')).toBeInTheDocument()
    expect(isPopover()).toBe(true)
    expect(listOf().closest('[role="dialog"]')).toBeNull()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()

    await user.click(triggerOf())
    expect(isSheet()).toBe(true)
    unmount()

    narrow = true
    const sheet = renderSelect()
    await user.click(triggerOf())
    expect(screen.getByRole('dialog', { name: 'GC' })).toBeInTheDocument()

    narrow = false
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })
    sheet.rerender(
      <Select helperText="Largura nova" label="GC" options={GROUPS} />
    )
    expect(screen.getByText('Largura nova')).toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: 'GC' })).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await user.click(triggerOf())
    expect(isPopover()).toBe(true)
  })

  it('field markup (C5)', async () => {
    const user = userEvent.setup()
    const { unmount } = renderSelect({ helperText: 'Só GCs da sua rede.' })
    const trigger = triggerOf()
    const label = screen.getByText('GC')
    const helper = screen.getByText('Só GCs da sua rede.').closest('p')

    expect(label.tagName).toBe('LABEL')
    // why: a required label carries no "*" (visitors Landing, C31).
    expect(screen.queryByText('*')).not.toBeInTheDocument()
    expect(trigger).toHaveAttribute('aria-required', 'true')
    expect(boxOf()).toHaveClass(
      'border',
      'border-emphasis',
      'bg-surface',
      'focus-within:border-focus-ring',
      'focus-within:ring-1',
      'h-14',
      'rounded-2xl'
    )
    expect(trigger).toHaveAttribute('role', 'combobox')
    expect(trigger).toHaveAttribute('tabindex', '0')
    expect(trigger).toHaveAttribute('aria-haspopup', 'listbox')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveAttribute(
      'aria-labelledby',
      `${label.id} ${valueOf().id}`
    )
    expect(trigger).toHaveAccessibleName('GC Selecione')
    expect(trigger).toHaveAttribute('aria-required', 'true')
    expect(trigger).toHaveAttribute('aria-describedby', helper?.id)
    expect(trigger).toHaveAccessibleDescription('Só GCs da sua rede.')

    await user.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(trigger).toHaveAttribute('aria-controls', listOf().id)
    unmount()

    const optional = renderSelect({ optional: true })
    expect(screen.getByText('Opcional')).toBeInTheDocument()
    expect(screen.queryByText('*')).not.toBeInTheDocument()
    expect(triggerOf()).not.toHaveAttribute('aria-required')
    expect(triggerOf()).not.toHaveAttribute('aria-describedby')
    optional.unmount()

    const small = renderSelect({ size: 'small' })
    expect(boxOf()).toHaveClass('h-10', 'rounded-lg')
    small.unmount()

    renderSelect({ size: 'medium' })
    expect(boxOf()).toHaveClass('h-12', 'rounded-xl')
  })

  it('M005 the small Select box is 40px, not 32px', () => {
    renderSelect({ size: 'small' })

    expect(boxOf()).toHaveClass('h-10', 'rounded-lg', 'px-3', 'py-1.5')
    expect(boxOf()).not.toHaveClass('h-8')
  })

  it('M027 without size the Select is large (56px, Properties Default)', () => {
    renderSelect()

    expect(boxOf()).toHaveClass('h-14', 'rounded-2xl', 'px-4.5', 'py-3.5')
    expect(boxOf()).not.toHaveClass('h-12')
  })

  it('M012 the empty value shows the placeholder in text-placeholder', () => {
    renderSelect()

    expect(valueOf()).toHaveClass('text-placeholder')
    expect(valueOf()).not.toHaveClass('text-secondary')
  })

  it.each([
    ['small', 'text-icon-20!'],
    ['medium', 'text-icon-24!'],
    ['large', 'text-icon-28!']
  ] as const)(
    'M013 the %s chevron, value icon and clear icon are %s',
    async (size, iconClass) => {
      renderSelect({ clearable: true, defaultValue: 'gc-1', size })
      const clear = screen.getByRole('button', { name: 'Limpar GC' })

      expect(chevronOf()).toHaveClass(iconClass)
      expect(within(boxOf()).getByText('groups')).toHaveClass(iconClass)
      expect(within(clear).getByText('close')).toHaveClass(iconClass)
    }
  )

  it.each([
    ['error', 'error', 'text-danger'],
    ['success', 'check_circle', 'text-positive']
  ] as const)(
    'M013 a %s Select ends its box in the status glyph and colours its label',
    (state, glyph, colour) => {
      renderSelect({ size: 'medium', state })
      const icon = within(boxOf()).getByText(glyph)

      expect(boxOf().lastElementChild).toBe(icon)
      expect(icon).toHaveClass('text-secondary', 'text-icon-24!')
      expect(screen.getByText('GC')).toHaveClass(colour)
    }
  )

  it('value display (C6)', () => {
    const empty = renderSelect()
    expect(valueOf()).toHaveTextContent('Selecione')
    expect(valueOf()).toHaveClass('text-placeholder')
    empty.unmount()

    const custom = renderSelect({ placeholder: 'Escolha um GC' })
    expect(valueOf()).toHaveTextContent('Escolha um GC')
    custom.unmount()

    renderSelect({ defaultValue: 'gc-1' })
    const value = valueOf()
    const icon = value.previousElementSibling

    expect(value).toHaveTextContent('GC Exemplo Norte')
    expect(value).toHaveClass('text-primary', 'truncate', 'min-w-0', 'flex-1')
    expect(value).not.toHaveClass('text-secondary')
    expect(icon).toHaveTextContent('groups')
  })

  it('open chevron and ring (C7)', async () => {
    const user = userEvent.setup()
    renderSelect()
    const chevron = chevronOf()

    expect(chevron).toHaveTextContent(resolveIconName('expand_more'))
    expect(chevron).toHaveClass(
      'transition-transform',
      'duration-150',
      'ease-out'
    )
    expect(chevron).not.toHaveClass('rotate-180')
    expect(boxOf()).not.toHaveClass('ring-1')
    // invariant: the literals compiled by `Select focus ring (C7)` in
    // styles.spec.ts.
    expect(boxOf()).toHaveClass(
      'has-[[role=combobox]:focus-visible]:outline-2',
      'has-[[role=combobox]:focus-visible]:outline-offset-2',
      'has-[[role=combobox]:focus-visible]:outline-focus-ring'
    )

    await user.click(triggerOf())
    expect(chevron).toHaveClass('rotate-180')
    expect(boxOf()).toHaveClass(
      'border-focus-ring',
      'ring-1',
      'ring-focus-ring'
    )
    expect(boxOf()).not.toHaveClass('border-control')
  })

  it('clear button (C8)', async () => {
    const user = userEvent.setup()
    const onChange = jest.fn()
    const { unmount } = renderSelect({
      clearable: true,
      defaultValue: 'gc-2',
      onChange
    })
    const clear = screen.getByRole('button', { name: 'Limpar GC' })

    expect(clear).toHaveClass('size-8', '-m-1')
    expect(clear).toHaveTextContent('close')
    expect(clear.nextElementSibling).toBe(chevronOf())

    await user.click(clear)
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(null, null)
    expect(valueOf()).toHaveTextContent('Selecione')
    expect(triggerOf()).toHaveFocus()
    expect(screen.queryByRole('button', { name: 'Limpar GC' })).toBeNull()
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    unmount()

    const unlabelled = render(
      <Select clearable defaultValue="gc-2" options={GROUPS} />
    )
    expect(
      screen.getByRole('button', { name: 'Limpar seleção' })
    ).toBeInTheDocument()
    unlabelled.unmount()

    const disabled = renderSelect({
      clearable: true,
      defaultValue: 'gc-2',
      disabled: true
    })
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    disabled.unmount()

    renderSelect({ clearable: true })
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('disabled (C9)', async () => {
    const user = userEvent.setup()
    renderSelect({ disabled: true })
    const trigger = triggerOf()

    expect(trigger).toHaveAttribute('tabindex', '-1')
    expect(trigger).toHaveAttribute('aria-disabled', 'true')
    expect(boxOf()).toHaveClass(
      'bg-subtle',
      'border-transparent',
      'cursor-not-allowed'
    )
    expect(screen.getByText('GC')).toHaveClass('text-disabled')
    expect(valueOf()).toHaveClass('text-disabled')

    await user.click(trigger)
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()

    for (const key of ['ArrowDown', 'ArrowUp', 'Enter', ' ']) {
      fireEvent.keyDown(trigger, { key })
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    }
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('popover sits on the floating layer F11', async () => {
    const user = userEvent.setup()
    renderSelect()

    await user.click(triggerOf())

    expect(listOf().parentElement).toHaveClass(LAYER.floating)
    expect(LAYER.floating).toBe(`z-${layer.floating}`)
  })

  it('popover markup (C10)', async () => {
    const user = userEvent.setup()
    renderSelect()

    await user.click(triggerOf())
    const list = listOf()
    const popover = list.parentElement
    const anchor = popover?.parentElement

    expect(popover).toHaveClass(
      'absolute',
      'top-full',
      'mt-1',
      'inset-x-0',
      'z-52',
      'p-1',
      'rounded-xl',
      'bg-surface',
      'border',
      'border-default',
      'shadow-elevation-high-bottom',
      'max-h-86'
    )
    expect(anchor).toHaveClass('relative')
    expect(anchor).toContainElement(boxOf())
    expect(list).toHaveAccessibleName('GC')
    expect(list).toHaveClass('max-h-72', 'overflow-y-auto', 'list-none')
  })

  it('M024 the list panel has radius 12, padding 4, a 1px border-default and bg-surface', async () => {
    const user = userEvent.setup()
    renderSelect()

    await user.click(triggerOf())
    const popover = listOf().parentElement

    expect(popover).toHaveClass(
      'rounded-xl',
      'p-1',
      'border',
      'border-default',
      'bg-surface'
    )
    expect(popover).not.toHaveClass('rounded-2xl')
  })

  it('M026 the popover opens below the help text, anchored on the whole field', async () => {
    const user = userEvent.setup()
    const { container } = renderSelect({ helperText: 'Ajuda fictícia.' })

    await user.click(triggerOf())
    const root = container.firstElementChild
    const popover = listOf().parentElement
    const helper = screen.getByText('Ajuda fictícia.')

    expect(root).toHaveClass('relative')
    expect(popover?.parentElement).toBe(root)
    expect(popover).toHaveClass('absolute', 'top-full')
    expect(
      helper.compareDocumentPosition(popover ?? helper) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
    expect(boxOf().parentElement).toBe(root)
    expect(boxOf()).not.toHaveClass('relative')
  })

  it('M025 a popover option is 44px, padding 8/12, radius 8, p2l text-primary at weight 400', async () => {
    const user = userEvent.setup()
    renderSelect()

    await user.click(triggerOf())
    const option = optionOf(/Sul/)

    expect(option).toHaveClass(
      'min-h-11',
      'px-3',
      'py-2',
      'rounded-lg',
      'font-sans',
      'font-normal',
      'text-size-50',
      'leading-5',
      'text-primary'
    )
    expect(option).not.toHaveClass('font-medium')
    expect(option).not.toHaveClass(
      'panel:not-in-data-[viewport=mobile]:min-h-10'
    )
  })

  it('M025 a sheet option has the same 44px p2l option as the popover', async () => {
    const user = userEvent.setup()
    renderSelect({ presentation: 'sheet' })

    await user.click(triggerOf())
    const option = optionOf(/Sul/)

    expect(option).toHaveClass('min-h-11', 'text-size-50', 'leading-5')
    expect(option).not.toHaveClass('min-h-12')
    expect(option).not.toHaveClass('text-size-75')
  })

  it('M028 the popover list scrolls with the scrollbar utility', async () => {
    const user = userEvent.setup()
    renderSelect({ options: MANY })

    await user.click(triggerOf())

    expect(listOf()).toHaveClass('scrollbar', 'overflow-y-auto')
  })

  it('option markup (C11)', async () => {
    const user = userEvent.setup()
    const onChange = jest.fn()
    renderSelect({ defaultValue: 'gc-1', onChange })

    await user.click(triggerOf())
    const north = optionOf(/Norte/)
    const south = optionOf(/Sul/)
    const east = optionOf(/Leste/)
    const description = within(south).getByText('Rede Exemplo Sul')

    expect(within(listOf()).getAllByRole('option')).toHaveLength(4)
    expect(north).toHaveAttribute('aria-selected', 'true')
    expect(south).toHaveAttribute('aria-selected', 'false')
    expect(east).toHaveAttribute('aria-disabled', 'true')
    expect(south).not.toHaveAttribute('aria-disabled')
    expect(south).toHaveClass(
      'min-h-11',
      'px-3',
      'py-2',
      'rounded-lg',
      'gap-2',
      'text-size-50',
      'leading-5',
      'font-normal'
    )
    expect(within(north).getByText('groups')).toHaveClass('text-icon-20!')
    expect(description).toHaveClass(
      'text-size-25',
      'font-normal',
      'text-secondary'
    )
    expect(north).toHaveClass('bg-selected')
    expect(north.lastElementChild).toHaveTextContent('check')
    expect(within(south).queryByText('check')).not.toBeInTheDocument()

    await user.keyboard('{ArrowDown}')
    expect(south).toHaveAttribute('data-active', 'true')
    expect(south).toHaveClass(
      'bg-hover',
      'outline-2',
      '-outline-offset-2',
      'outline-focus-ring'
    )
    expect(north).not.toHaveClass('outline-2')
    expect(east).toHaveClass('text-disabled', 'cursor-not-allowed')

    await user.click(east)
    expect(onChange).not.toHaveBeenCalled()
    expect(listOf()).toBeInTheDocument()
  })

  it('opens (C12)', async () => {
    const user = userEvent.setup()
    const options: SelectOption[] = [
      { value: 'a', label: 'Opção A', disabled: true },
      ...GROUPS
    ]
    const { unmount } = render(
      <Select label="GC" options={options} defaultValue="gc-4" />
    )
    const trigger = triggerOf()

    await user.click(trigger)
    const west = optionOf(/Oeste/)
    expect(listOf()).toBeInTheDocument()
    expect(trigger).toHaveAttribute('aria-activedescendant', west.id)
    expect(scrollIntoView.mock.contexts).toContain(west)
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'nearest' })

    await user.click(trigger)
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()

    for (const key of ['{ArrowDown}', '{ArrowUp}', '{Enter}', ' ']) {
      await user.keyboard(key)
      expect(listOf()).toBeInTheDocument()
      await user.keyboard('{Escape}')
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    }
    unmount()

    render(<Select label="GC" options={options} />)
    await user.click(triggerOf())
    expect(triggerOf()).toHaveAttribute(
      'aria-activedescendant',
      optionOf(/Norte/).id
    )
  })

  it('keyboard navigation (C13)', async () => {
    const user = userEvent.setup()
    const onChange = jest.fn()
    const options: SelectOption[] = [
      { value: 'a', label: 'Opção A', disabled: true },
      { value: 'b', label: 'Opção B' },
      { value: 'c', label: 'Opção C', disabled: true },
      { value: 'd', label: 'Opção D' },
      { value: 'e', label: 'Opção E', disabled: true }
    ]
    render(
      <>
        <Select label="Cargo" onChange={onChange} options={options} />
        <button type="button">Depois</button>
      </>
    )
    const trigger = triggerOf()
    const activeName = () =>
      document.getElementById(
        trigger.getAttribute('aria-activedescendant') ?? ''
      )?.textContent

    trigger.focus()
    await user.keyboard('{ArrowDown}')
    expect(activeName()).toBe('Opção B')
    await user.keyboard('{ArrowDown}')
    expect(activeName()).toBe('Opção D')
    await user.keyboard('{ArrowDown}')
    expect(activeName()).toBe('Opção D')
    await user.keyboard('{ArrowUp}')
    expect(activeName()).toBe('Opção B')
    await user.keyboard('{ArrowUp}')
    expect(activeName()).toBe('Opção B')
    await user.keyboard('{End}')
    expect(activeName()).toBe('Opção D')
    await user.keyboard('{Home}')
    expect(activeName()).toBe('Opção B')

    await user.keyboard('{Enter}')
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith('b', options[1])
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    await waitFor(() => expect(trigger).toHaveFocus())

    await user.keyboard('{ArrowDown}')
    await user.keyboard('{ArrowDown}')
    await user.keyboard(' ')
    expect(onChange).toHaveBeenCalledTimes(2)
    expect(onChange).toHaveBeenLastCalledWith('d', options[3])
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()

    await user.keyboard('{ArrowDown}')
    expect(listOf()).toBeInTheDocument()
    await user.tab()
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(onChange).toHaveBeenCalledTimes(2)
    expect(screen.getByRole('button', { name: 'Depois' })).toHaveFocus()
  })

  it('typeahead (C14)', async () => {
    jest.useFakeTimers()
    try {
      const user = userEvent.setup({
        advanceTimers: jest.advanceTimersByTime
      })
      render(<Select label="Bairro" options={NEIGHBORHOODS} />)
      const trigger = triggerOf()
      const activeName = () =>
        document
          .getElementById(trigger.getAttribute('aria-activedescendant') ?? '')
          ?.querySelector('span > span')?.textContent

      trigger.focus()
      await user.keyboard('{ArrowDown}')
      expect(activeName()).toBe('Pinheiros')

      await user.keyboard('s')
      act(() => jest.advanceTimersByTime(100))
      await user.keyboard('a')
      expect(activeName()).toBe('São João')

      act(() => jest.advanceTimersByTime(600))
      await user.keyboard('s')
      act(() => jest.advanceTimersByTime(599))
      await user.keyboard('e')
      expect(activeName()).toBe('Sé')

      act(() => jest.advanceTimersByTime(600))
      await user.keyboard('p')
      expect(activeName()).toBe('Pinheiros')
      expect(listOf()).toBeInTheDocument()
    } finally {
      jest.useRealTimers()
    }
  })

  it('escape (C15)', async () => {
    const user = userEvent.setup()
    const { unmount } = renderSelect()

    await user.click(triggerOf())
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    await waitFor(() => expect(triggerOf()).toHaveFocus())
    unmount()

    const onClose = jest.fn()
    render(
      <Dialog onClose={onClose} open title="Editar pessoa">
        <Select label="GC" options={GROUPS} />
      </Dialog>
    )
    await waitFor(() => expect(triggerOf()).toHaveFocus())

    await user.click(triggerOf())
    expect(listOf()).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(onClose).not.toHaveBeenCalled()
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('pointer (C16)', async () => {
    const user = userEvent.setup()
    const onChange = jest.fn()
    const { unmount } = render(
      <>
        <Select label="GC" onChange={onChange} options={GROUPS} />
        <button type="button">Fora</button>
      </>
    )
    const trigger = triggerOf()

    await user.click(trigger)
    await user.hover(optionOf(/Oeste/))
    expect(trigger).toHaveAttribute(
      'aria-activedescendant',
      optionOf(/Oeste/).id
    )
    await user.hover(optionOf(/Leste/))
    expect(trigger).toHaveAttribute(
      'aria-activedescendant',
      optionOf(/Oeste/).id
    )

    expect(fireEvent.mouseDown(optionOf(/Sul/))).toBe(false)
    expect(trigger).toHaveFocus()

    await user.click(optionOf(/Sul/))
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith('gc-2', GROUPS[1])
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()

    await user.click(trigger)
    await user.click(screen.getByRole('button', { name: 'Fora' }))
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(onChange).toHaveBeenCalledTimes(1)
    await act(async () => {})
    expect(screen.getByRole('button', { name: 'Fora' })).toHaveFocus()
    unmount()

    render(<Select label="GC" options={GROUPS} searchable />)
    await user.click(triggerOf())
    await waitFor(() => expect(searchOf()).toHaveFocus())
    expect(fireEvent.mouseDown(optionOf(/Norte/))).toBe(false)
    expect(searchOf()).toHaveFocus()
  })

  it('search markup (C17)', async () => {
    const user = userEvent.setup()
    const { unmount } = renderSelect({ searchable: true })

    await user.click(triggerOf())
    const input = searchOf()
    const row = input.parentElement

    await waitFor(() => expect(input).toHaveFocus())
    expect(row).toHaveClass(
      'flex',
      'items-center',
      'gap-2',
      'px-3',
      'py-2',
      'after:h-0.5',
      'after:bg-focus-ring',
      'focus-within:after:opacity-100'
    )
    expect(row?.firstElementChild).toHaveTextContent('search')
    expect(row?.firstElementChild).toHaveClass('text-icon-20!')
    expect(input).toHaveClass('text-size-75', 'font-normal')
    expect(input).toHaveAccessibleName('Buscar em GC')
    expect(input).toHaveAttribute('placeholder', 'Buscar')
    expect(input).toHaveAttribute('aria-autocomplete', 'list')
    expect(input).toHaveAttribute('aria-expanded', 'true')
    expect(input).toHaveAttribute('aria-controls', listOf().id)
    expect(input).toHaveAttribute('aria-activedescendant', optionOf(/Norte/).id)
    await user.keyboard('{ArrowDown}')
    expect(input).toHaveAttribute('aria-activedescendant', optionOf(/Sul/).id)
    unmount()

    render(<Select options={GROUPS} searchPlaceholder="Buscar GC" searchable />)
    await user.click(triggerOf())
    expect(searchOf()).toHaveAccessibleName('Buscar em opções')
    expect(searchOf()).toHaveAttribute('placeholder', 'Buscar GC')
  })

  it('search filters (C18)', async () => {
    const user = userEvent.setup()
    render(<Select label="Bairro" options={NEIGHBORHOODS} searchable />)

    await user.click(triggerOf())
    await waitFor(() => expect(searchOf()).toHaveFocus())
    await user.keyboard('joao')
    expect(within(listOf()).getAllByRole('option')).toHaveLength(1)
    expect(optionOf(/São João/)).toBeInTheDocument()
    expect(searchOf()).toHaveAttribute(
      'aria-activedescendant',
      optionOf(/São João/).id
    )

    await user.clear(searchOf())
    await user.keyboard('EXEMPLO')
    expect(within(listOf()).getAllByRole('option')).toHaveLength(1)
    expect(optionOf(/São João/)).toBeInTheDocument()

    await user.clear(searchOf())
    await user.keyboard('sa')
    expect(
      within(listOf())
        .getAllByRole('option')
        .map(option => option.firstElementChild?.firstElementChild?.textContent)
    ).toEqual(['São João', 'Santana'])
    expect(searchOf()).toHaveAttribute(
      'aria-activedescendant',
      optionOf(/São João/).id
    )

    await user.keyboard('{Escape}')
    await waitFor(() => expect(triggerOf()).toHaveFocus())
    await user.keyboard('p')
    await waitFor(() => expect(searchOf()).toHaveFocus())
    expect(searchOf()).toHaveValue('p')
    await user.keyboard('i')
    expect(searchOf()).toHaveValue('pi')
    expect(within(listOf()).getAllByRole('option')).toHaveLength(1)

    await user.keyboard('{Escape}')
    await user.click(triggerOf())
    expect(searchOf()).toHaveValue('')
    expect(within(listOf()).getAllByRole('option')).toHaveLength(4)
  })

  it('empty search (C19)', async () => {
    const user = userEvent.setup()
    render(<Select label="Bairro" options={NEIGHBORHOODS} searchable />)

    await user.click(triggerOf())
    await waitFor(() => expect(searchOf()).toHaveFocus())
    await user.keyboard('zzz')
    const status = screen.getByRole('status')
    const clear = within(status).getByRole('button', { name: 'Limpar busca' })

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(status).toHaveTextContent('Nenhum resultado para “zzz”')
    expect(status).toHaveClass(
      'text-size-50',
      'leading-5',
      'font-normal',
      'text-secondary'
    )
    expect(clear).toHaveClass('bg-transparent', 'text-action', 'h-10')

    await user.click(clear)
    expect(searchOf()).toHaveValue('')
    expect(searchOf()).toHaveFocus()
    expect(within(listOf()).getAllByRole('option')).toHaveLength(4)
  })

  it('sheet presentation (C20)', async () => {
    const user = userEvent.setup()
    const onChange = jest.fn()
    const many = render(
      <Select
        label="Opção"
        onChange={onChange}
        options={MANY}
        presentation="sheet"
        searchable
      />
    )

    await user.click(triggerOf())
    const sheet = screen.getByRole('dialog', { name: 'Opção' })
    const row = searchOf().parentElement

    expect(sheet).toHaveClass('h-1/2')
    expect(listOf()).toHaveClass('max-h-none')
    expect(listOf()).not.toHaveClass('max-h-72')
    expect(optionOf('Opção Exemplo 2')).toHaveClass('min-h-11', 'text-size-50')
    expect(optionOf('Opção Exemplo 2')).not.toHaveClass('min-h-12')
    expect(row).toHaveClass(
      'sticky',
      'border',
      'border-control',
      'rounded-xl',
      'min-h-12'
    )
    await waitFor(() => expect(searchOf()).toHaveFocus())

    await user.click(optionOf('Opção Exemplo 3'))
    expect(onChange).toHaveBeenCalledWith('opcao-3', MANY[2])
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await waitFor(() => expect(triggerOf()).toHaveFocus())

    await user.click(triggerOf())
    await waitFor(() => expect(searchOf()).toHaveFocus())
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await waitFor(() => expect(triggerOf()).toHaveFocus())

    await user.click(triggerOf())
    await user.click(screen.getByRole('button', { name: 'Fechar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await waitFor(() => expect(triggerOf()).toHaveFocus())

    await user.click(triggerOf())
    expect(screen.getByRole('dialog', { name: 'Opção' })).toBeInTheDocument()
    await user.click(scrimOf())
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await waitFor(() => expect(triggerOf()).toHaveFocus())
    expect(valueOf()).toHaveTextContent('Opção Exemplo 3')
    expect(onChange).toHaveBeenCalledTimes(1)
    many.unmount()

    render(<Select options={GROUPS} presentation="sheet" />)
    await user.click(triggerOf())
    const few = screen.getByRole('dialog', { name: 'Selecione' })
    expect(few).not.toHaveClass('h-1/2')
  })

  it('controlled and uncontrolled (C21)', async () => {
    const user = userEvent.setup()
    const onChange = jest.fn()
    const { rerender, unmount } = render(
      <Select label="GC" onChange={onChange} options={GROUPS} value="gc-1" />
    )

    await user.click(triggerOf())
    await user.click(optionOf(/Sul/))
    expect(onChange).toHaveBeenCalledWith('gc-2', GROUPS[1])
    expect(valueOf()).toHaveTextContent('GC Exemplo Norte')

    rerender(
      <Select label="GC" onChange={onChange} options={GROUPS} value="gc-2" />
    )
    expect(valueOf()).toHaveTextContent('GC Exemplo Sul')

    rerender(
      <Select label="GC" onChange={onChange} options={GROUPS} value={null} />
    )
    expect(valueOf()).toHaveTextContent('Selecione')
    unmount()

    const uncontrolled = jest.fn()
    render(
      <Select
        defaultValue="gc-1"
        label="GC"
        onChange={uncontrolled}
        options={GROUPS}
      />
    )
    expect(valueOf()).toHaveTextContent('GC Exemplo Norte')
    await user.click(triggerOf())
    await user.click(optionOf(/Oeste/))
    expect(uncontrolled).toHaveBeenCalledWith('gc-4', GROUPS[3])
    expect(valueOf()).toHaveTextContent('GC Exemplo Oeste')
  })

  it('react-hook-form (C22)', async () => {
    const user = userEvent.setup()
    type Form = { group: string | null }
    const Harness = ({ provider = false }: { provider?: boolean }) => {
      const form = useForm<Form>({ defaultValues: { group: 'gc-2' } })
      const field = (
        <Select
          clearable
          control={provider ? undefined : form.control}
          label="GC"
          name="group"
          options={GROUPS}
          rules={{ required: 'Escolha um GC.' }}
        />
      )
      return (
        <form onSubmit={form.handleSubmit(() => undefined)}>
          {provider ? <FormProvider {...form}>{field}</FormProvider> : field}
          <output data-testid="value">
            {JSON.stringify(form.watch('group'))}
          </output>
          <output data-testid="touched">
            {form.formState.touchedFields.group ? 'tocado' : 'intocado'}
          </output>
          <button type="submit">Salvar</button>
        </form>
      )
    }
    const valueInForm = () => screen.getByTestId('value').textContent

    for (const provider of [false, true]) {
      const { unmount } = render(<Harness provider={provider} />)
      expect(valueOf()).toHaveTextContent('GC Exemplo Sul')
      expect(screen.getByTestId('touched')).toHaveTextContent('intocado')

      await user.click(triggerOf())
      await user.click(optionOf(/Oeste/))
      expect(valueInForm()).toBe('"gc-4"')
      expect(valueOf()).toHaveTextContent('GC Exemplo Oeste')
      expect(screen.getByTestId('touched')).toHaveTextContent('tocado')

      await user.click(screen.getByRole('button', { name: 'Limpar GC' }))
      expect(valueInForm()).toBe('null')

      await user.click(screen.getByRole('button', { name: 'Salvar' }))
      const helper = await screen.findByText('Escolha um GC.')
      expect(helper.closest('p')).toHaveClass('text-danger')
      expect(triggerOf()).toHaveAttribute('aria-invalid', 'true')
      expect(triggerOf()).toHaveAccessibleDescription('Escolha um GC.')
      expect(boxOf()).toHaveClass('border-danger-solid', 'ring-danger-solid')
      unmount()
    }

    const Touched = () => {
      const form = useForm<Form>({ defaultValues: { group: null } })
      return (
        <>
          <Select
            control={form.control}
            label="GC"
            name="group"
            options={GROUPS}
          />
          <output data-testid="touched">
            {form.formState.touchedFields.group ? 'tocado' : 'intocado'}
          </output>
        </>
      )
    }
    const touched = render(<Touched />)
    await user.click(triggerOf())
    expect(screen.getByTestId('touched')).toHaveTextContent('intocado')
    await user.keyboard('{Escape}')
    expect(screen.getByTestId('touched')).toHaveTextContent('tocado')
    touched.unmount()

    render(
      <Select
        helperText="Escolha um GC."
        label="GC"
        options={GROUPS}
        state="error"
      />
    )
    expect(triggerOf()).toHaveAttribute('aria-invalid', 'true')
    expect(boxOf()).toHaveClass('border-danger-solid', 'ring-danger-solid')
    expect(screen.getByText('Escolha um GC.').closest('p')).toHaveClass(
      'text-danger'
    )
  })

  it('defaultOpen (C23)', () => {
    const tree = (props: Partial<SelectProps>): ReactNode => (
      <Select defaultOpen label="GC" options={GROUPS} {...props} />
    )

    expect(renderToString(tree({}))).toContain('role="listbox"')
    expect(renderToString(tree({ disabled: true }))).not.toContain(
      'role="listbox"'
    )

    const open = render(tree({}))
    expect(listOf()).toBeInTheDocument()
    expect(triggerOf()).toHaveAttribute('aria-expanded', 'true')
    open.unmount()

    const disabled = render(tree({ disabled: true }))
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    disabled.unmount()

    render(<div data-viewport="mobile">{tree({})}</div>)
    expect(screen.getByRole('dialog', { name: 'GC' })).toBeInTheDocument()
  })

  it.each([
    ['small', 'h-10', 'rounded-lg'],
    ['medium', 'h-12', 'rounded-xl'],
    ['large', 'h-14', 'rounded-2xl']
  ] as const)(
    'M069 a %s loading Select keeps label and help and pulses a %s %s block',
    (size, height, radius) => {
      const { container } = render(
        <Select
          helperText="Ajuda fictícia"
          label="GC"
          loading
          options={GROUPS}
          size={size}
        />
      )
      const block = container.querySelector('[aria-busy="true"]')

      expect(screen.getByText('GC')).toBeInTheDocument()
      expect(screen.getByText('Ajuda fictícia')).toBeInTheDocument()
      expect(block).toHaveClass(
        height,
        radius,
        'bg-hover',
        'motion-safe:animate-skeleton-pulse'
      )
      expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    }
  )

  it('M088 open: the chosen option shows a 20px text-primary check on bg-selected; the search is 40px with a 20px search icon and a p1 secondary placeholder', async () => {
    const user = userEvent.setup()
    render(
      <Select
        defaultValue="gc-1"
        label="GC"
        options={GROUPS}
        presentation="popover"
        searchable
      />
    )

    await user.click(screen.getByRole('combobox', { name: /GC/ }))
    const chosen = screen.getByRole('option', { name: /GC Exemplo Norte/ })
    const check = within(chosen).getByText('check')
    const search = screen.getByRole('combobox', { name: 'Buscar em GC' })
    const searchRow = search.parentElement

    expect(chosen).toHaveClass('bg-selected')
    expect(check).toHaveClass('text-icon-20!', 'text-primary')
    expect(searchRow).toHaveClass('px-3', 'py-2', 'text-secondary')
    expect(within(searchRow ?? chosen).getByText('search')).toHaveClass(
      'text-icon-20!',
      'text-current'
    )
    expect(search).toHaveClass(
      'text-size-75',
      'font-normal',
      'placeholder:text-secondary'
    )
  })
})

describe('Select (figma re-audit)', () => {
  it('R007 the popover list casts elevation/high/bottom, as Figma List 14173:269', async () => {
    const user = userEvent.setup()
    renderSelect()

    await user.click(triggerOf())
    const popover = listOf().parentElement

    expect(popover).toHaveClass('shadow-elevation-high-bottom')
    expect(popover).not.toHaveClass('shadow-elevation-low-bottom-12')
  })

  it('R008 the search row has no resting border nor gap before the options (Figma 14173:270, 14173:269 gap 0) but keeps the focus underline', async () => {
    const user = userEvent.setup()
    renderSelect({ searchable: true })

    await user.click(triggerOf())
    const row = searchOf().parentElement

    expect(row).not.toHaveClass('border-b')
    expect(row).not.toHaveClass('border-default')
    expect(row).not.toHaveClass('mb-1')
    expect(row).toHaveClass(
      'relative',
      'after:absolute',
      'after:bottom-0',
      'after:h-0.5',
      'after:bg-focus-ring',
      'after:opacity-0',
      'focus-within:after:opacity-100'
    )
  })
})
