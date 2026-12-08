import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { resolveIconName } from '@church/ui/atoms/Icon'
import { fullArt } from '@church/ui/atoms/Logo/data'
import type { NavItemProps } from '@church/ui/atoms/NavItem'
import type { NavUser } from '@church/ui/organisms/SideMenu'
import { layer } from '@church/tokens'
import { LAYER } from '@church/ui/utils'
import { MenuDrawer, MenuDrawerProps } from '.'

// why: `motion` (NavItem, the exit hook) reads the reduced-motion preference
// through matchMedia, which jsdom does not provide (same stub as Drawer.spec).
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
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false
    })
  })
})

afterEach(() => {
  jest.useRealTimers()
  setReducedMotion(false)
  document.body.style.overflow = ''
})

// invariant: synthetic data only (constitution, Principle V).
const ITEMS: NavItemProps[] = [
  { iconName: 'home', label: 'Início', activated: true },
  {
    iconName: 'group',
    label: 'Pessoas',
    subItems: [{ label: 'Membros' }, { label: 'Visitantes' }]
  }
]
const FOOTER: NavItemProps[] = [
  { iconName: 'settings', label: 'Configurações' }
]
const USER: NavUser = { name: 'Pessoa Exemplo', role: 'Função Exemplo' }

const renderDrawer = (props: Partial<MenuDrawerProps> = {}) =>
  render(<MenuDrawer items={ITEMS} onClose={jest.fn()} open {...props} />)

const dialogOf = (name = 'Menu principal') =>
  screen.getByRole('dialog', { name })
const closeOf = () => screen.getByRole('button', { name: 'Fechar menu' })
const scrimOf = (container: HTMLElement) => {
  const scrim = container.firstElementChild
  if (!(scrim instanceof HTMLElement)) throw new Error('no scrim')
  return scrim
}
const childAt = (parent: HTMLElement, index: number) => {
  const child = parent.children.item(index)
  if (!(child instanceof HTMLElement)) throw new Error(`no child ${index}`)
  return child
}

describe('MenuDrawer', () => {
  it('menu drawer layer F30: Figma z/drawer', () => {
    renderDrawer()

    expect(dialogOf()).toHaveClass(LAYER.drawer)
    expect(LAYER.drawer).toBe(`z-${layer.drawer}`)
  })

  it('renders only when open (C15)', () => {
    const closed = renderDrawer({ open: false })

    expect(closed.container).toBeEmptyDOMElement()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    closed.unmount()

    const { container } = renderDrawer()
    const scrim = scrimOf(container)
    const dialog = dialogOf()

    expect(scrim).toHaveClass('fixed', 'inset-0', 'z-40', 'bg-scrim')
    expect(scrim).toHaveAttribute('aria-hidden', 'true')
    expect(scrim.nextElementSibling).toBe(dialog)
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveAttribute('aria-label', 'Menu principal')
    expect(dialog).toHaveAttribute('tabindex', '-1')
  })

  it('renders only when open (C15): label names the dialog', () => {
    renderDrawer({ label: 'Navegação da igreja' })

    expect(dialogOf('Navegação da igreja')).toHaveAttribute(
      'aria-label',
      'Navegação da igreja'
    )
  })

  it('panel side and shadow (C16)', () => {
    const right = renderDrawer()
    const panel = dialogOf()

    expect(panel).toHaveClass(
      'fixed',
      'top-0',
      'bottom-0',
      'z-41',
      'w-menu-drawer',
      'max-w-full',
      'bg-surface',
      'flex',
      'flex-col',
      'right-0',
      'shadow-elevation-high-left'
    )
    expect(panel).not.toHaveClass('left-0')
    expect(panel).not.toHaveClass('shadow-elevation-high-right')
    right.unmount()

    renderDrawer({ side: 'left' })
    const left = dialogOf()

    expect(left).toHaveClass(
      'fixed',
      'z-41',
      'w-menu-drawer',
      'max-w-full',
      'left-0',
      'shadow-elevation-high-right'
    )
    expect(left).not.toHaveClass('right-0')
    expect(left).not.toHaveClass('shadow-elevation-high-left')
  })

  it('drawer bar (C17)', () => {
    renderDrawer()
    const bar = childAt(dialogOf(), 0)
    const logo = within(bar).getByRole('img')
    const close = closeOf()

    expect(bar).toHaveClass(
      'flex',
      'h-16',
      'items-center',
      'justify-between',
      'px-4',
      'border-b',
      'border-default'
    )
    expect(bar.className).not.toMatch(/(^|\s)(py|pt|pb|p)-/)
    expect(Array.from(bar.children)).toEqual([logo, close])
    expect(logo).toHaveClass('h-8')
    expect(logo.querySelector('svg')).toHaveAttribute(
      'viewBox',
      fullArt.viewBox
    )
    // invariant: IconButton ghost + neutral + medium (Lamb `low`/`md`).
    expect(close).toHaveClass('bg-subtle', 'text-action', 'size-12')
    expect(close).toHaveAttribute('type', 'button')
    expect(close).toHaveTextContent('close')
  })

  it('mobile items and footer (C18)', () => {
    const onProfileClick = jest.fn()
    renderDrawer({
      footerItems: FOOTER,
      label: 'Navegação da igreja',
      onProfileClick,
      user: USER
    })
    const dialog = dialogOf('Navegação da igreja')
    const nav = within(dialog).getByRole('navigation', {
      name: 'Navegação da igreja'
    })
    const footer = childAt(dialog, 2)
    const settings = within(footer).getByRole('button', {
      name: 'Configurações'
    })
    const profile = within(footer).getByRole('button', {
      name: /Pessoa Exemplo/
    })

    expect(dialog).toHaveAttribute('data-viewport', 'mobile')
    expect(nav.parentElement).toHaveClass('p-4', 'flex-1', 'overflow-y-auto')
    for (const item of [
      within(nav).getByRole('button', { name: 'Início' }),
      settings
    ]) {
      expect(item.closest('[data-viewport]')).toBe(dialog)
      expect(item).toHaveClass('min-h-12')
      expect(item).not.toHaveAttribute('title')
    }
    expect(footer).toHaveClass(
      'border-t',
      'border-default',
      'pt-3',
      'px-4',
      'pb-4'
    )
    expect(within(footer).getByRole('list')).toContainElement(settings)
    expect(nav).not.toContainElement(settings)
    expect(footer.lastElementChild).toBe(profile)
    expect(profile).not.toHaveAttribute('aria-label')
    expect(within(profile).getByText('Pessoa Exemplo')).toBeInTheDocument()
    expect(within(profile).getByText('Função Exemplo')).toBeInTheDocument()
    profile.click()
    expect(onProfileClick).toHaveBeenCalledTimes(1)
  })

  it('mobile items and footer (C18): never collapsed', () => {
    renderDrawer({
      footerItems: [
        { iconName: 'settings', label: 'Configurações', collapsed: true }
      ],
      items: [{ iconName: 'home', label: 'Início', collapsed: true }]
    })

    expect(screen.getByRole('button', { name: 'Início' })).not.toHaveAttribute(
      'title'
    )
    expect(
      screen.getByRole('button', { name: 'Configurações' })
    ).not.toHaveAttribute('title')
    expect(screen.getByText('Início')).toBeVisible()
    expect(screen.getByText('Configurações')).toBeVisible()
  })

  it('mobile items and footer (C18): no user, no profile button', () => {
    renderDrawer()
    const footer = childAt(dialogOf(), 2)

    expect(footer).toBeEmptyDOMElement()
  })

  it('focus trap on open (C19)', async () => {
    const user = userEvent.setup()
    document.body.style.overflow = 'scroll'
    render(
      <>
        <button type="button">Fora</button>
        <MenuDrawer
          footerItems={FOOTER}
          items={ITEMS}
          onClose={jest.fn()}
          open
          user={USER}
        />
      </>
    )
    const profile = screen.getByRole('button', { name: /Pessoa Exemplo/ })

    await waitFor(() => expect(closeOf()).toHaveFocus())
    expect(document.body.style.overflow).toBe('hidden')

    await user.tab({ shift: true })
    expect(profile).toHaveFocus()

    await user.tab()
    expect(closeOf()).toHaveFocus()

    await user.tab()
    expect(screen.getByRole('button', { name: 'Início' })).toHaveFocus()
    expect(screen.getByRole('button', { name: 'Fora' })).not.toHaveFocus()
  })

  it('closes and restores focus (C20)', async () => {
    const user = userEvent.setup()
    const onClose = jest.fn()
    const exits: ReadonlyArray<(container: HTMLElement) => Promise<void>> = [
      () => user.keyboard('{Escape}'),
      container => user.click(scrimOf(container)),
      () => user.click(closeOf())
    ]

    for (const exit of exits) {
      onClose.mockClear()
      const { container, unmount } = render(
        <MenuDrawer items={ITEMS} onClose={onClose} open />
      )
      await waitFor(() => expect(closeOf()).toHaveFocus())

      await exit(container)

      expect(onClose).toHaveBeenCalledTimes(1)
      unmount()
    }

    document.body.style.overflow = 'auto'
    const Harness = ({ open }: { open: boolean }) => (
      <>
        <button type="button">Abrir menu</button>
        <MenuDrawer items={ITEMS} onClose={onClose} open={open} />
      </>
    )
    const { rerender } = render(<Harness open={false} />)
    const trigger = screen.getByRole('button', { name: 'Abrir menu' })
    trigger.focus()

    rerender(<Harness open />)
    await waitFor(() => expect(closeOf()).toHaveFocus())
    expect(document.body.style.overflow).toBe('hidden')

    rerender(<Harness open={false} />)
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    )
    expect(trigger).toHaveFocus()
    expect(document.body.style.overflow).toBe('auto')
  })

  it('profile menu: the footer profile opens profileMenuItems above it', async () => {
    const user = userEvent.setup()
    const onClose = jest.fn()
    renderDrawer({
      onClose,
      profileMenuItems: [{ iconName: 'logout', label: 'Sair' }],
      user: USER
    })
    const profile = within(dialogOf()).getByRole('button', {
      name: /Pessoa Exemplo/
    })

    expect(profile).toHaveAttribute('aria-haspopup', 'menu')
    await user.click(profile)
    const menu = screen.getByRole('menu', { name: 'Menu do perfil' })

    expect(menu).toHaveClass('bottom-full', 'mb-1')
    expect(menu).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(onClose).not.toHaveBeenCalled()
  })
  it('O035 the footer profile ends in expand_more', () => {
    renderDrawer({ user: USER })
    const profile = screen.getByRole('button', { name: /Pessoa Exemplo/ })
    const icon = within(profile).getByText(resolveIconName('expand_more'))

    expect(icon).toHaveClass('text-secondary')
    expect(
      within(profile).queryByText(resolveIconName('unfold_more'))
    ).toBeNull()
    expect(profile).toHaveClass('gap-3', 'rounded-full')
  })

  it.each([
    [
      'right' as const,
      'shadow-elevation-high-left',
      'shadow-elevation-low-left'
    ],
    [
      'left' as const,
      'shadow-elevation-high-right',
      'shadow-elevation-low-right'
    ]
  ])('O036 side %s uses %s', (side, high, low) => {
    renderDrawer({ side })

    expect(dialogOf()).toHaveClass(high)
    expect(dialogOf()).not.toHaveClass(low)
  })

  it('O037 the panel takes the menu drawer width', () => {
    renderDrawer()

    expect(dialogOf()).toHaveClass('w-menu-drawer', 'max-w-full')
  })

  it('O038 bar, navigation and footer follow the Figma paddings', () => {
    renderDrawer({ footerItems: FOOTER, user: USER })
    const dialog = dialogOf()
    const bar = childAt(dialog, 0)
    const middle = childAt(dialog, 1)
    const footer = childAt(dialog, 2)

    expect(bar).toHaveClass('px-4')
    expect(bar).not.toHaveClass('px-5')
    expect(within(bar).getByRole('img')).toHaveClass('h-8')
    expect(within(bar).getByRole('img')).not.toHaveClass('h-9')
    expect(middle).toHaveClass('flex', 'flex-col', 'p-4', 'gap-5')
    expect(middle).not.toHaveClass('px-5')
    expect(footer).toHaveClass('pt-3', 'px-4', 'pb-4', 'gap-2')
    expect(footer).not.toHaveClass('px-5')
    expect(footer).not.toHaveClass('pb-5')
  })

  it.each([
    ['right' as const, 'motion-safe:animate-drawer-in', 'animate-drawer-out'],
    [
      'left' as const,
      'motion-safe:animate-drawer-in-left',
      'animate-drawer-out-left'
    ]
  ])(
    'O039 side %s enters with %s and leaves with %s for 200ms',
    (side, enter, leave) => {
      jest.useFakeTimers()
      const { container, rerender } = render(
        <MenuDrawer items={ITEMS} onClose={jest.fn()} open side={side} />
      )
      const panel = dialogOf()
      const scrim = scrimOf(container)

      expect(panel).toHaveClass(enter)
      expect(panel).not.toHaveClass(leave)

      rerender(
        <MenuDrawer
          items={ITEMS}
          onClose={jest.fn()}
          open={false}
          side={side}
        />
      )
      expect(dialogOf()).toBe(panel)
      expect(scrimOf(container)).toBe(scrim)
      expect(panel).toHaveClass(leave)
      expect(panel).not.toHaveClass(enter)
      act(() => jest.advanceTimersByTime(199))
      expect(dialogOf()).toBe(panel)
      act(() => jest.advanceTimersByTime(1))
      expect(container).toBeEmptyDOMElement()
    }
  )

  it('O039 reopening during the exit keeps the panel mounted', () => {
    jest.useFakeTimers()
    const { rerender } = render(
      <MenuDrawer items={ITEMS} onClose={jest.fn()} open />
    )
    const panel = dialogOf()

    rerender(<MenuDrawer items={ITEMS} onClose={jest.fn()} open={false} />)
    act(() => jest.advanceTimersByTime(100))
    rerender(<MenuDrawer items={ITEMS} onClose={jest.fn()} open />)
    act(() => jest.advanceTimersByTime(300))
    expect(dialogOf()).toBe(panel)
    expect(panel).toHaveClass('motion-safe:animate-drawer-in')
    expect(panel).not.toHaveClass('animate-drawer-out')
  })

  it('O039 under reduced motion the menu drawer unmounts at once', () => {
    setReducedMotion(true)
    const { container, rerender } = render(
      <MenuDrawer items={ITEMS} onClose={jest.fn()} open />
    )

    rerender(<MenuDrawer items={ITEMS} onClose={jest.fn()} open={false} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('O039 closing returns the focus to the trigger', async () => {
    const Harness = ({ open }: { open: boolean }) => (
      <>
        <button type="button">Abrir menu</button>
        <MenuDrawer items={ITEMS} onClose={jest.fn()} open={open} />
      </>
    )
    const { rerender } = render(<Harness open={false} />)
    const trigger = screen.getByRole('button', { name: 'Abrir menu' })
    trigger.focus()

    rerender(<Harness open />)
    await waitFor(() => expect(closeOf()).toHaveFocus())
    rerender(<Harness open={false} />)
    expect(trigger).toHaveFocus()
  })
})
