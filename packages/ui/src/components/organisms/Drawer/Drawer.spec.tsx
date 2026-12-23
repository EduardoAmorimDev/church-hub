import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from '@church/ui/atoms/Button'
import { IconButton } from '@church/ui/atoms/IconButton'
import { Icon } from '@church/ui/atoms/Icon'
import { layer } from '@church/tokens'
import { LAYER } from '@church/ui/utils'
import { Drawer, DrawerProps } from '.'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the real DOM semantics; computed px live in styles.spec.ts.
const TITLE = 'Pessoa Exemplo'

const renderDrawer = (props: Partial<DrawerProps> = {}) =>
  render(<Drawer title={TITLE} {...props} />)

const dialogOf = () => screen.getByRole('dialog', { name: TITLE })
const headingOf = () => screen.getByRole('heading', { name: TITLE })
const startOf = () => {
  const start = headingOf().parentElement?.parentElement
  if (!start) throw new Error('no start group')
  return start
}
const headerOf = () => {
  const header = startOf().parentElement
  if (!header) throw new Error('no header')
  return header
}
const bodyOf = () => screen.getByRole('group', { name: 'Conteúdo' })
const buttonOf = (name: string) => screen.getByRole('button', { name })
const scrimOf = (container: HTMLElement) => {
  const scrim = container.firstElementChild
  if (!(scrim instanceof HTMLElement)) throw new Error('no scrim')
  return scrim
}

// why: `motion` reads the reduced-motion preference through matchMedia,
// which jsdom does not provide (same stub as BottomSheet.spec).
let prefersReducedMotion = false
const preferenceListeners = new Set<EventListenerOrEventListenerObject>()

const setReducedMotion = (reduce: boolean) => {
  prefersReducedMotion = reduce
  const change = new Event('change')
  preferenceListeners.forEach(listener =>
    typeof listener === 'function'
      ? listener(change)
      : listener.handleEvent(change)
  )
}

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (query: string): MediaQueryList => ({
      get matches() {
        return query.includes('prefers-reduced-motion') && prefersReducedMotion
      },
      media: query,
      onchange: null,
      addEventListener: (
        _type: string,
        listener: EventListenerOrEventListenerObject
      ) => {
        preferenceListeners.add(listener)
      },
      removeEventListener: (
        _type: string,
        listener: EventListenerOrEventListenerObject
      ) => {
        preferenceListeners.delete(listener)
      },
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false
    })
  })
})

afterEach(() => {
  jest.useRealTimers()
  setReducedMotion(false)
  document.body.style.overflow = ''
})

const NAVIGATION = { position: '3 de 120' }

describe('Drawer', () => {
  it('modal drawer layer F30: Figma z/drawer', () => {
    renderDrawer()

    expect(dialogOf()).toHaveClass(LAYER.drawer)
    expect(LAYER.drawer).toBe(`z-${layer.drawer}`)
  })

  it('modal drawer (C18)', async () => {
    const user = userEvent.setup()
    const onClose = jest.fn()
    const { container } = renderDrawer({
      description: 'Membro desde 2020',
      onClose
    })
    const scrim = scrimOf(container)
    const dialog = dialogOf()
    const description = screen.getByText('Membro desde 2020')

    expect(scrim).toHaveClass('fixed', 'inset-0', 'z-40', 'bg-scrim')
    expect(scrim).toHaveAttribute('aria-hidden', 'true')
    expect(scrim.nextElementSibling).toBe(dialog)
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveAttribute('aria-labelledby', headingOf().id)
    expect(dialog).toHaveAttribute('aria-describedby', description.id)
    expect(dialog).toHaveClass(
      'fixed',
      'z-41',
      'top-3',
      'right-3',
      'bottom-3',
      'w-drawer-tablet',
      'desktop-up:w-drawer',
      'desktop-up:max-w-drawer-modal',
      'bg-surface',
      'rounded-xl',
      'shadow-elevation-high-left',
      'overflow-hidden',
      'flex',
      'flex-col'
    )

    await user.click(scrim)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('modal drawer (C18): no description, no aria-describedby', () => {
    renderDrawer()

    expect(dialogOf()).not.toHaveAttribute('aria-describedby')
  })

  it('header (C19)', () => {
    const { unmount } = renderDrawer({ description: 'Membro desde 2020' })
    const description = screen.getByText('Membro desde 2020')

    expect(headerOf()).toHaveClass(
      'flex',
      'items-center',
      'gap-2',
      'px-6',
      'min-h-16',
      'border-b',
      'border-default'
    )
    expect(headingOf().tagName).toBe('H2')
    expect(headingOf()).toHaveClass('text-size-75', 'font-medium')
    expect(description).toHaveClass(
      'text-size-50',
      'leading-5',
      'font-normal',
      'text-secondary'
    )
    unmount()

    renderDrawer({ divider: false })
    expect(headerOf()).not.toHaveClass('border-b')
    expect(headerOf()).not.toHaveClass('border-default')
  })

  it('header buttons (C20)', async () => {
    const user = userEvent.setup()
    const onBack = jest.fn()
    const onClose = jest.fn()
    const { unmount } = renderDrawer({
      headerActions: (
        <IconButton aria-label="Editar" size="small" variant="transparent">
          <Icon name="edit" />
        </IconButton>
      ),
      onBack,
      onClose
    })
    const back = buttonOf('Voltar')
    const close = buttonOf('Fechar')
    const children = Array.from(headerOf().children)

    expect(children).toEqual([
      startOf(),
      buttonOf('Editar'),
      headerOf().querySelector('[aria-hidden="true"].w-px'),
      close
    ])
    expect(Array.from(startOf().children)).toEqual([
      back,
      headingOf().parentElement
    ])
    ;[back, close].forEach(button =>
      expect(button).toHaveClass('bg-transparent', 'text-action', 'size-10')
    )
    expect(back).toHaveTextContent('arrow_back')
    expect(close).toHaveTextContent('close')

    await user.click(back)
    await user.click(close)
    expect(onBack).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledTimes(1)
    unmount()

    const labelled = renderDrawer({ closeLabel: 'Fechar detalhes', onClose })
    expect(buttonOf('Fechar detalhes')).toBeInTheDocument()
    labelled.unmount()

    renderDrawer()
    expect(screen.queryByRole('button', { name: 'Voltar' })).toBe(null)
    expect(screen.queryByRole('button', { name: 'Fechar' })).toBe(null)
  })

  it('scrollable body (C21)', () => {
    renderDrawer({ children: <p>Dados do registro</p> })
    const body = bodyOf()

    expect(body).toHaveAttribute('tabindex', '0')
    expect(body).toContainElement(screen.getByText('Dados do registro'))
    expect(body).toHaveClass(
      'flex-1',
      'overflow-auto',
      'px-6',
      'py-8',
      'flex',
      'flex-col',
      'gap-4',
      'min-h-30'
    )
  })

  it('footer (C22)', () => {
    const { unmount } = renderDrawer({
      footer: <Button>Salvar</Button>
    })
    const footer = buttonOf('Salvar').parentElement

    expect(footer).toHaveClass(
      'flex',
      'items-center',
      'px-6',
      'py-4',
      'gap-4',
      'border-t',
      'border-default'
    )
    unmount()

    renderDrawer({ divider: false, footer: <Button>Salvar</Button> })
    expect(buttonOf('Salvar').parentElement).not.toHaveClass('border-t')

    renderDrawer({ title: 'Sem rodapé' })
    const bare = screen.getByRole('dialog', { name: 'Sem rodapé' })
    expect(bare.lastElementChild).toHaveAttribute('aria-label', 'Conteúdo')
  })

  it('modal focus and esc (C23)', async () => {
    const user = userEvent.setup()
    const onClose = jest.fn()
    const { unmount } = renderDrawer({
      children: <input aria-label="Nome" />,
      onBack: jest.fn(),
      onClose
    })
    await waitFor(() => expect(buttonOf('Voltar')).toHaveFocus())

    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
    unmount()

    renderDrawer({ children: <input aria-label="Nome" /> })
    await waitFor(() => expect(bodyOf()).toHaveFocus())
  })

  it('open defaults to true (C24)', () => {
    const { container, unmount } = renderDrawer({ open: false })
    expect(container).toBeEmptyDOMElement()
    unmount()

    renderDrawer()
    expect(dialogOf()).toBeInTheDocument()
  })

  it('inline drawer (C25)', async () => {
    const user = userEvent.setup()
    const onClose = jest.fn()
    document.body.style.overflow = 'scroll'
    const { container } = render(
      <>
        <button type="button">Antes</button>
        <Drawer mode="inline" onClose={onClose} title={TITLE}>
          <button type="button">Ação</button>
        </Drawer>
      </>
    )
    const region = screen.getByRole('region', { name: TITLE })
    const before = buttonOf('Antes')

    expect(screen.queryByRole('dialog')).toBe(null)
    expect(container.querySelector('.bg-scrim')).toBe(null)
    expect(region).not.toHaveAttribute('aria-modal')
    expect(region).not.toHaveClass('fixed')
    expect(region).toHaveClass('w-drawer', 'max-w-full')
    expect(document.body.style.overflow).toBe('scroll')

    before.focus()
    await new Promise(resolve => setTimeout(resolve, 10))
    expect(before).toHaveFocus()

    buttonOf('Ação').focus()
    await user.keyboard('{Escape}')
    expect(onClose).not.toHaveBeenCalled()

    buttonOf('Fechar').focus()
    await user.tab()
    expect(bodyOf()).toHaveFocus()
    await user.tab()
    expect(buttonOf('Ação')).toHaveFocus()
    await user.tab()
    expect(document.activeElement).toBe(document.body)
  })

  it('C14a the modal panel slides in from the right; inline does not', () => {
    const { unmount } = renderDrawer({ onClose: jest.fn() })
    expect(dialogOf()).toHaveClass('motion-safe:animate-drawer-in')
    unmount()

    renderDrawer({ mode: 'inline' })
    expect(screen.getByRole('region', { name: TITLE })).not.toHaveClass(
      'motion-safe:animate-drawer-in'
    )
  })

  it('O017 the modal panel floats 12px from the edges with a 12px radius', () => {
    renderDrawer()

    expect(dialogOf()).toHaveClass(
      'top-3',
      'right-3',
      'bottom-3',
      'rounded-xl',
      'desktop-up:w-drawer',
      'desktop-up:max-w-drawer-modal'
    )
    ;['top-6', 'right-6', 'bottom-6', 'rounded-3xl'].forEach(name =>
      expect(dialogOf()).not.toHaveClass(name)
    )
  })

  it('O018 the header is 64px, padded 0/24, with a medium f2 title', () => {
    const { unmount } = renderDrawer()

    expect(headerOf()).toHaveClass(
      'h-16',
      'px-6',
      'items-center',
      'border-b',
      'border-default'
    )
    expect(headingOf()).toHaveClass('font-medium', 'text-size-75')
    expect(headingOf()).not.toHaveClass('font-semibold')
    unmount()

    renderDrawer({ description: 'Membro desde 0000' })
    expect(headerOf()).toHaveClass('min-h-16')
    expect(headerOf()).not.toHaveClass('h-16')
  })

  it('O019 the body is padded 32/24 with 16px gaps and the scrollbar', () => {
    renderDrawer({ children: <p>Dados de exemplo</p> })

    expect(bodyOf()).toHaveClass('px-6', 'py-8', 'gap-4', 'scrollbar')
  })

  it('O020 the footer is padded 16/24 with 16px gaps and a top border', () => {
    renderDrawer({ footer: <Button>Aprovar</Button> })
    const footer = buttonOf('Aprovar').parentElement

    expect(footer).toHaveClass(
      'px-6',
      'py-4',
      'gap-4',
      'border-t',
      'border-default'
    )
    expect(footer).not.toHaveClass('p-6')
    expect(footer).not.toHaveClass('gap-2.5')
  })

  it('O021 a 1x20 divider separates the header actions from the close', () => {
    const { unmount } = renderDrawer({
      headerActions: <Button size="small">Editar</Button>,
      onClose: jest.fn()
    })
    const close = buttonOf('Fechar')
    const divider = close.previousElementSibling

    expect(divider).toHaveAttribute('aria-hidden', 'true')
    expect(divider).toHaveClass('h-5', 'w-px', 'bg-border-default')
    expect(divider?.previousElementSibling).toBe(buttonOf('Editar'))
    unmount()

    renderDrawer({ onClose: jest.fn() })
    expect(buttonOf('Fechar').previousElementSibling).toBe(startOf())
    expect(headerOf().querySelector('.w-px')).toBeNull()
  })

  it('O022 navigation shows the arrows, the title and the position', async () => {
    const user = userEvent.setup()
    const onPrevious = jest.fn()
    const onNext = jest.fn()
    const { unmount } = renderDrawer({
      navigation: { ...NAVIGATION, onNext, onPrevious }
    })
    const previous = buttonOf('Registro anterior')
    const next = buttonOf('Próximo registro')
    const stepper = previous.parentElement
    const position = screen.getByText('3 de 120')

    expect(startOf()).toHaveClass('gap-3', 'items-center')
    expect(Array.from(startOf().children)).toEqual([
      stepper,
      headingOf().parentElement
    ])
    expect(position.parentElement).toBe(headingOf().parentElement)
    expect(stepper).toHaveClass('gap-1')
    expect(stepper?.lastElementChild).toBe(next)
    ;[previous, next].forEach(button =>
      expect(button).toHaveClass('bg-subtle', 'text-action', 'size-10')
    )
    expect(previous).toHaveTextContent('chevron_left')
    expect(next).toHaveTextContent('chevron_right')
    expect(position).toHaveClass(
      'text-size-25',
      'font-normal',
      'text-secondary'
    )

    await user.click(previous)
    await user.click(next)
    expect(onPrevious).toHaveBeenCalledTimes(1)
    expect(onNext).toHaveBeenCalledTimes(1)
    unmount()

    renderDrawer({
      navigation: {
        ...NAVIGATION,
        nextLabel: 'Próxima pessoa',
        onPrevious,
        previousLabel: 'Pessoa anterior'
      }
    })
    expect(buttonOf('Pessoa anterior')).toBeEnabled()
    expect(buttonOf('Próxima pessoa')).toBeDisabled()
  })

  it('O023 ArrowLeft and ArrowRight switch records from inside the panel', () => {
    const onPrevious = jest.fn()
    const onNext = jest.fn()
    renderDrawer({
      children: <Button>Ação de exemplo</Button>,
      navigation: { ...NAVIGATION, onNext, onPrevious }
    })

    fireEvent.keyDown(bodyOf(), { key: 'ArrowLeft' })
    fireEvent.keyDown(buttonOf('Ação de exemplo'), { key: 'ArrowRight' })
    expect(onPrevious).toHaveBeenCalledTimes(1)
    expect(onNext).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['input', <input aria-label="Campo" key="field" />],
    ['textarea', <textarea aria-label="Campo" key="field" />],
    ['select', <select aria-label="Campo" key="field" />],
    [
      'contenteditable',
      <div aria-label="Campo" contentEditable key="field" role="textbox" />
    ]
  ])('O023 the arrows only move the caret in a %s', (_kind, field) => {
    const onPrevious = jest.fn()
    const onNext = jest.fn()
    renderDrawer({
      children: field,
      navigation: { ...NAVIGATION, onNext, onPrevious }
    })
    const target = screen.getByLabelText('Campo')

    fireEvent.keyDown(target, { key: 'ArrowLeft' })
    fireEvent.keyDown(target, { key: 'ArrowRight' })
    expect(onPrevious).not.toHaveBeenCalled()
    expect(onNext).not.toHaveBeenCalled()
  })

  it('O024 a new position fades the content in without reopening the panel', () => {
    const { rerender } = render(
      <Drawer navigation={NAVIGATION} title={TITLE}>
        <p>Registro de exemplo</p>
      </Drawer>
    )
    const panel = dialogOf()
    const first = screen.getByText('Registro de exemplo').parentElement

    expect(first).toHaveClass('motion-safe:animate-content-fade')
    ;['4 de 120', '5 de 120'].forEach(position => {
      const before = screen.getByText('Registro de exemplo').parentElement
      rerender(
        <Drawer navigation={{ position }} title={TITLE}>
          <p>Registro de exemplo</p>
        </Drawer>
      )
      const after = screen.getByText('Registro de exemplo').parentElement

      expect(after).not.toBe(before)
      expect(after).toHaveClass('motion-safe:animate-content-fade')
      expect(after?.parentElement).toBe(bodyOf())
      expect(dialogOf()).toBe(panel)
    })
  })

  it('O025 closing keeps the panel and the scrim for 200ms, sliding out', () => {
    jest.useFakeTimers()
    const { container, rerender } = render(
      <Drawer onClose={jest.fn()} open title={TITLE} />
    )
    const panel = dialogOf()
    const scrim = scrimOf(container)

    rerender(<Drawer onClose={jest.fn()} open={false} title={TITLE} />)
    expect(dialogOf()).toBe(panel)
    expect(scrimOf(container)).toBe(scrim)
    expect(panel).toHaveClass('animate-drawer-out')
    expect(panel).not.toHaveClass('motion-safe:animate-drawer-in')
    act(() => jest.advanceTimersByTime(199))
    expect(dialogOf()).toBe(panel)
    act(() => jest.advanceTimersByTime(1))
    expect(container).toBeEmptyDOMElement()
  })

  it('O025 reopening during the exit keeps the panel mounted', () => {
    jest.useFakeTimers()
    const { rerender } = render(<Drawer open title={TITLE} />)
    const panel = dialogOf()

    rerender(<Drawer open={false} title={TITLE} />)
    act(() => jest.advanceTimersByTime(100))
    rerender(<Drawer open title={TITLE} />)
    act(() => jest.advanceTimersByTime(300))
    expect(dialogOf()).toBe(panel)
    expect(panel).toHaveClass('motion-safe:animate-drawer-in')
    expect(panel).not.toHaveClass('animate-drawer-out')
  })

  it('O025 under reduced motion the drawer unmounts at once', () => {
    setReducedMotion(true)
    const { container, rerender } = render(<Drawer open title={TITLE} />)

    rerender(<Drawer open={false} title={TITLE} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('O025 closing returns the focus to the trigger', async () => {
    const Harness = ({ open }: { open: boolean }) => (
      <>
        <button type="button">Abrir registro</button>
        <Drawer open={open} title={TITLE}>
          <Button>Ação de exemplo</Button>
        </Drawer>
      </>
    )
    const { rerender } = render(<Harness open={false} />)
    const trigger = buttonOf('Abrir registro')
    trigger.focus()

    rerender(<Harness open />)
    await waitFor(() => expect(bodyOf()).toHaveFocus())
    rerender(<Harness open={false} />)
    expect(trigger).toHaveFocus()
  })

  it('L2C a focus lost with the switched content goes back to the body', () => {
    const { rerender } = render(
      <Drawer navigation={NAVIGATION} title={TITLE}>
        <Button>Ação de exemplo</Button>
      </Drawer>
    )
    buttonOf('Ação de exemplo').focus()

    rerender(
      <Drawer navigation={{ position: '4 de 120' }} title={TITLE}>
        <Button>Ação de exemplo</Button>
      </Drawer>
    )
    expect(bodyOf()).toHaveFocus()
  })

  it('R104 Editar, the kebab, the divider and Fechar sit 8px apart', () => {
    renderDrawer({
      headerActions: (
        <>
          <Button size="small">Editar</Button>
          <IconButton aria-label="Mais ações" size="small">
            <Icon name="more_vert" />
          </IconButton>
        </>
      ),
      onClose: jest.fn()
    })
    const header = headerOf()

    expect(header).toHaveClass('gap-2')
    expect(header).not.toHaveClass('gap-3')
    expect(buttonOf('Editar').parentElement).toBe(header)
    expect(buttonOf('Mais ações').parentElement).toBe(header)
    expect(buttonOf('Fechar').parentElement).toBe(header)
  })

  it('R105 the scrim fades in with the panel and out with its exit', () => {
    jest.useFakeTimers()
    const { container, rerender } = render(
      <Drawer onClose={jest.fn()} open title={TITLE} />
    )
    const scrim = scrimOf(container)

    expect(scrim).toHaveClass('motion-safe:animate-scrim-in')
    expect(scrim).not.toHaveClass('animate-scrim-out')
    expect(dialogOf()).toHaveClass('motion-safe:animate-drawer-in')

    rerender(<Drawer onClose={jest.fn()} open={false} title={TITLE} />)
    expect(scrimOf(container)).toBe(scrim)
    expect(scrim).toHaveClass('animate-scrim-out')
    expect(scrim).not.toHaveClass('motion-safe:animate-scrim-in')
    expect(dialogOf()).toHaveClass('animate-drawer-out')
    act(() => jest.advanceTimersByTime(199))
    expect(scrim).toBeInTheDocument()
    act(() => jest.advanceTimersByTime(1))
    expect(container).toBeEmptyDOMElement()
  })

  it('R105 under reduced motion the scrim leaves at once with the panel', () => {
    setReducedMotion(true)
    const { container, rerender } = render(<Drawer open title={TITLE} />)

    rerender(<Drawer open={false} title={TITLE} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('T019 Tablet: the modal panel is 620 wide, 12 from the edges; 1000 capped from 1024', () => {
    const { container } = renderDrawer({ onClose: jest.fn() })

    expect(dialogOf()).toHaveClass(
      'w-drawer-tablet',
      'top-3',
      'right-3',
      'bottom-3',
      'rounded-xl',
      'shadow-elevation-high-left',
      'desktop-up:w-drawer',
      'desktop-up:max-w-drawer-modal'
    )
    expect(dialogOf()).not.toHaveClass('w-drawer')
    expect(dialogOf()).not.toHaveClass('max-w-drawer-modal')
    expect(scrimOf(container)).toHaveClass('bg-scrim')
  })

  it('T019 the inline drawer keeps its 1000 width', () => {
    render(<Drawer mode="inline" title={TITLE} />)

    expect(screen.getByRole('region', { name: TITLE })).toHaveClass('w-drawer')
  })

  it('T020 Mobile: the modal is the whole page, with no scrim, radius or shadow, and a 56 header', () => {
    const { container, unmount } = renderDrawer({ onClose: jest.fn() })

    expect(dialogOf()).toHaveClass(
      'mobile-only:inset-0',
      'mobile-only:w-auto',
      'mobile-only:rounded-none',
      'mobile-only:shadow-none'
    )
    expect(scrimOf(container)).toHaveClass('mobile-only:hidden')
    expect(headerOf()).toHaveClass(
      'mobile-only:h-14',
      'mobile-only:px-1',
      'mobile-only:gap-1',
      'border-b',
      'border-default'
    )
    unmount()

    renderDrawer({ description: 'Membro desde 0000' })
    expect(headerOf()).toHaveClass('mobile-only:min-h-14')
  })

  it('T020 the inline drawer keeps its frame on Mobile', () => {
    render(<Drawer mode="inline" title={TITLE} />)
    const region = screen.getByRole('region', { name: TITLE })

    expect(region).not.toHaveClass('mobile-only:inset-0')
    expect(region).not.toHaveClass('mobile-only:rounded-none')
  })

  it('T021 Mobile: Voltar comes first and falls back to onClose; no ✕; actions at the end', async () => {
    const user = userEvent.setup()
    const onClose = jest.fn()
    renderDrawer({
      headerActions: (
        <IconButton aria-label="Mais ações" size="small" variant="transparent">
          <Icon name="more_vert" />
        </IconButton>
      ),
      onClose
    })
    const back = buttonOf('Voltar')
    const close = buttonOf('Fechar')
    const actions = buttonOf('Mais ações')

    expect(startOf().firstElementChild).toBe(back)
    expect(back).toHaveClass(
      'hidden',
      'mobile-only:inline-flex',
      'mobile-only:size-12',
      'mobile-only:bg-transparent',
      'text-action'
    )
    expect(back).toHaveTextContent('arrow_back')
    expect(back.firstElementChild).toHaveClass('mobile-only:text-icon-24!')
    expect(close).toHaveClass('mobile-only:hidden')
    expect(actions.nextElementSibling).toHaveClass('mobile-only:hidden')
    expect(actions.nextElementSibling?.nextElementSibling).toBe(close)

    await user.click(back)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('T021 with onBack, Voltar calls it at every width', async () => {
    const user = userEvent.setup()
    const onBack = jest.fn()
    const onClose = jest.fn()
    renderDrawer({ onBack, onClose })
    const back = buttonOf('Voltar')

    expect(back).not.toHaveClass('hidden')
    expect(back).toHaveClass('mobile-only:size-12', 'size-10')

    await user.click(back)
    expect(onBack).toHaveBeenCalledTimes(1)
    expect(onClose).not.toHaveBeenCalled()
  })

  it('T021 Mobile: ‹ › are transparent medium buttons with no gap', () => {
    renderDrawer({ navigation: NAVIGATION, onClose: jest.fn() })
    const previous = buttonOf('Registro anterior')
    const next = buttonOf('Próximo registro')

    expect(previous.parentElement).toHaveClass('mobile-only:gap-0')
    ;[previous, next].forEach(button => {
      expect(button).toHaveClass(
        'mobile-only:size-12',
        'mobile-only:rounded-xl',
        'mobile-only:p-3',
        'mobile-only:bg-transparent',
        'mobile-only:not-disabled:hover:bg-action-subtle',
        'mobile-only:not-disabled:active:inset-ring-action-primary'
      )
      expect(button.firstElementChild).toHaveClass('mobile-only:text-icon-24!')
    })
  })

  it('T022 Mobile: the body is padded 24/16 with 48 between sections; Painel keeps 32/24 and 16', () => {
    const { unmount } = renderDrawer({ children: <p>Dados de exemplo</p> })

    expect(bodyOf()).toHaveClass(
      'mobile-only:px-4',
      'mobile-only:py-6',
      'mobile-only:gap-12',
      'px-6',
      'py-8',
      'gap-4'
    )
    unmount()

    renderDrawer({
      children: <p>Dados de exemplo</p>,
      navigation: NAVIGATION
    })
    expect(screen.getByText('Dados de exemplo').parentElement).toHaveClass(
      'gap-4',
      'mobile-only:gap-12'
    )
  })

  it('R206 the position sits in the titles column, right after the title; Mobile stacks it', () => {
    const { unmount } = renderDrawer({ navigation: NAVIGATION })
    const titles = headingOf().parentElement
    const position = screen.getByText('3 de 120')

    expect(Array.from(titles?.children ?? [])).toEqual([headingOf(), position])
    expect(titles).toHaveClass('flex', 'min-w-0', 'flex-wrap', 'items-center')
    expect(titles).toHaveClass('gap-x-3', 'mobile-only:flex-1')
    expect(titles).toHaveClass(
      'mobile-only:flex-col',
      'mobile-only:items-start'
    )
    expect(buttonOf('Registro anterior').parentElement).toHaveClass(
      'mobile-only:order-last'
    )
    unmount()

    renderDrawer({ description: 'Membro desde 2020', navigation: NAVIGATION })
    const description = screen.getByText('Membro desde 2020')
    expect(Array.from(headingOf().parentElement?.children ?? [])).toEqual([
      headingOf(),
      screen.getByText('3 de 120'),
      description
    ])
    expect(description).toHaveClass('w-full')
  })

  it('R206 Tab goes back, previous, next, more: the DOM order, with no tabIndex', async () => {
    const user = userEvent.setup()
    renderDrawer({
      headerActions: (
        <IconButton aria-label="Mais ações" size="small" variant="transparent">
          <Icon name="more_vert" />
        </IconButton>
      ),
      navigation: { ...NAVIGATION, onNext: jest.fn(), onPrevious: jest.fn() },
      onBack: jest.fn()
    })
    const order = [
      'Voltar',
      'Registro anterior',
      'Próximo registro',
      'Mais ações'
    ]

    await waitFor(() => expect(buttonOf('Voltar')).toHaveFocus())
    for (const name of order.slice(1)) {
      await user.tab()
      expect(buttonOf(name)).toHaveFocus()
    }
    order.forEach(name =>
      expect(buttonOf(name)).not.toHaveAttribute('tabindex')
    )
    expect(
      headingOf().parentElement?.querySelector('button, [tabindex]')
    ).toBeNull()
  })
})

describe('Drawer — arrows with a modifier', () => {
  it.each(['altKey', 'ctrlKey', 'metaKey', 'shiftKey'])(
    '%s + ← belongs to the browser, and ← alone still navigates',
    modifier => {
      const onPrevious = jest.fn()
      renderDrawer({
        navigation: { position: '2 de 3', onPrevious, onNext: jest.fn() },
        open: true
      })

      const event = { key: 'ArrowLeft', [modifier]: true }
      expect(fireEvent.keyDown(bodyOf(), event)).toBe(true)
      expect(onPrevious).not.toHaveBeenCalled()

      fireEvent.keyDown(bodyOf(), { key: 'ArrowLeft' })
      expect(onPrevious).toHaveBeenCalledTimes(1)
    }
  )
})
