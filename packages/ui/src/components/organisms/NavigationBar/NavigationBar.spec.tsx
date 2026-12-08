import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NavigationBar, NavigationBarItem, NavigationBarProps } from '.'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the DOM semantics; computed px live in styles.spec.ts.
const home: NavigationBarItem = {
  href: '/inicio',
  iconName: 'home',
  label: 'Início'
}
const groups: NavigationBarItem = {
  href: '/grupos',
  iconName: 'groups',
  label: 'Grupos'
}
const agenda: NavigationBarItem = {
  href: '/agenda',
  iconName: 'calendar_today',
  label: 'Agenda'
}
const profile: NavigationBarItem = {
  href: '/perfil',
  iconName: 'person',
  label: 'Perfil'
}
const more: NavigationBarItem = { iconName: 'menu', label: 'Mais' }

const renderBar = (props: Partial<NavigationBarProps> = {}) =>
  render(<NavigationBar items={[home, groups, agenda]} {...props} />)

const navOf = () => screen.getByRole('navigation')
const itemOf = (name: string) => {
  const label = screen.getByText(name)
  const item = label.parentElement
  if (!item) throw new Error('no item')
  return item
}
const iconBoxOf = (name: string) => {
  const box = itemOf(name).firstElementChild
  if (!(box instanceof HTMLElement)) throw new Error('no icon box')
  return box
}
const glyphOf = (name: string) => {
  const glyph = iconBoxOf(name).firstElementChild
  if (!(glyph instanceof HTMLElement)) throw new Error('no glyph')
  return glyph
}

describe('NavigationBar', () => {
  it('O076 the bar is a nav named "Navegação principal" on bg-page with the low above shadow', () => {
    renderBar()

    expect(navOf().tagName).toBe('NAV')
    expect(navOf()).toHaveAccessibleName('Navegação principal')
    expect(navOf()).toHaveClass('bg-page', 'shadow-elevation-low-above')
  })

  it('O076 aria-label renames the nav', () => {
    renderBar({ 'aria-label': 'Navegação do App' })

    expect(navOf()).toHaveAccessibleName('Navegação do App')
  })

  it('O076 the bar is 76px and the items split the width evenly', () => {
    renderBar({ items: [home, groups, agenda, profile] })
    const list = screen.getByRole('list')
    const cells = within(list).getAllByRole('listitem')

    expect(list).toHaveClass('flex', 'h-19')
    expect(cells).toHaveLength(4)
    for (const cell of cells) expect(cell).toHaveClass('flex-1')
  })

  it('O077 an item is a centred column padded 6/0 with a 4px gap', () => {
    renderBar()

    expect(itemOf('Início')).toHaveClass(
      'flex',
      'flex-col',
      'items-center',
      'py-1.5',
      'gap-1'
    )
  })

  it('O077 the icon container is 64×32, rounded-lg, padded 0/16, with a 24px outline icon', () => {
    renderBar()

    expect(iconBoxOf('Início')).toHaveClass('w-16', 'h-8', 'px-4', 'rounded-lg')
    expect(glyphOf('Início')).toHaveClass('text-icon-24!')
    expect(glyphOf('Início')).toHaveStyle({
      fontVariationSettings: "'FILL' 0, 'wght' 400, 'GRAD' 0"
    })
  })

  it('O077 unselected icon and label use text-secondary; the label is f1', () => {
    renderBar()
    const label = screen.getByText('Início')

    expect(itemOf('Início')).toHaveClass('text-secondary')
    expect(itemOf('Início')).not.toHaveClass('text-accent')
    expect(iconBoxOf('Início')).not.toHaveClass('bg-accent-subtle')
    expect(label).toHaveClass('text-size-100', 'font-medium')
    expect(itemOf('Início')).not.toHaveAttribute('aria-current')
  })

  it('O078 the selected item is the current page in accent with a filled icon', () => {
    renderBar({ items: [home, { ...groups, selected: true }, agenda] })

    expect(itemOf('Grupos')).toHaveAttribute('aria-current', 'page')
    expect(iconBoxOf('Grupos')).toHaveClass('bg-accent-subtle')
    expect(itemOf('Grupos')).toHaveClass('text-accent')
    expect(itemOf('Grupos')).not.toHaveClass('text-secondary')
    expect(glyphOf('Grupos')).toHaveStyle({
      fontVariationSettings: "'FILL' 1, 'wght' 400, 'GRAD' 0"
    })
  })

  it('O078 with two selected items only the first counts', () => {
    renderBar({
      items: [
        home,
        { ...groups, selected: true },
        { ...agenda, selected: true }
      ]
    })

    expect(itemOf('Grupos')).toHaveAttribute('aria-current', 'page')
    expect(itemOf('Agenda')).not.toHaveAttribute('aria-current')
    expect(itemOf('Agenda')).toHaveClass('text-secondary')
    expect(iconBoxOf('Agenda')).not.toHaveClass('bg-accent-subtle')
  })

  it('O079 safeArea defaults to env: a bg-page strip of the device inset', () => {
    renderBar()
    const safe = navOf().lastElementChild

    expect(safe).toHaveClass('h-safe-area', 'bg-page')
    expect(safe).toHaveAttribute('aria-hidden', 'true')
  })

  it('O079 mock draws the 34px strip with the 134×5 indicator in bg-text-primary', () => {
    renderBar({ safeArea: 'mock' })
    const safe = navOf().lastElementChild

    expect(safe).toHaveClass(
      'h-8.5',
      'bg-page',
      'before:h-1.25',
      'before:w-33.5',
      'before:rounded-full',
      'before:bg-text-primary'
    )
    expect(safe).not.toHaveClass('h-safe-area')
  })

  it('O079 none reserves nothing', () => {
    renderBar({ safeArea: 'none' })

    expect(navOf().children).toHaveLength(1)
    expect(navOf().firstElementChild?.tagName).toBe('UL')
  })

  it('O080 an item with href is a link; with only onClick, a button that calls it', async () => {
    const user = userEvent.setup()
    const onMore = jest.fn()
    renderBar({ items: [home, groups, { ...more, onClick: onMore }] })

    expect(screen.getByRole('link', { name: 'Início' })).toHaveAttribute(
      'href',
      '/inicio'
    )
    const button = screen.getByRole('button', { name: 'Mais' })
    expect(button).toHaveAttribute('type', 'button')
    await user.click(button)
    expect(onMore).toHaveBeenCalledTimes(1)
  })

  it('O080 the items type accepts 3 to 5 items and rejects 2 or 6', () => {
    const five: NavigationBarProps['items'] = [
      home,
      groups,
      agenda,
      profile,
      more
    ]
    // @ts-expect-error invariant: 2 items are fewer than the Figma's 3.
    const two: NavigationBarProps['items'] = [home, groups]
    // @ts-expect-error invariant: 6 items exceed the Figma's 5.
    const six: NavigationBarProps['items'] = [
      home,
      groups,
      agenda,
      profile,
      more,
      home
    ]

    renderBar({ items: five })
    expect(screen.getAllByRole('listitem')).toHaveLength(5)
    expect(two).toHaveLength(2)
    expect(six).toHaveLength(6)
  })
})
