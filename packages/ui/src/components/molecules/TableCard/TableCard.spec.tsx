import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TableCard, TableCardProps } from '.'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the DOM semantics; computed px live in styles.spec.ts.
const TITLE = 'Pessoa Exemplo'

const full: TableCardProps = {
  avatar: { alt: TITLE, src: '' },
  badge: { children: 'Visitante' },
  pairs: [
    { label: 'Telefone', value: '(00) 00000-0000' },
    { label: 'Grupo', value: 'Grupo Exemplo' }
  ],
  subtitle: 'Desde 01/01/2000',
  title: TITLE
}

const renderCard = (props: Partial<TableCardProps> = {}) =>
  render(<TableCard {...full} {...props} />)

const parentOf = (node: Element) => {
  const parent = node.parentElement
  if (!parent) throw new Error('no parent')
  return parent
}
const titleOf = () => screen.getByText(TITLE)
const titleRowOf = () => parentOf(titleOf())
const headOf = () => parentOf(titleRowOf())
const contentOf = () => parentOf(headOf())
const rootOf = () => parentOf(contentOf())
const avatarOf = () => parentOf(screen.getByText('PE'))
const kebabOf = () => screen.getByRole('button', { name: 'Mais ações' })
const menuItems = [{ label: 'Editar' }, { label: 'Arquivar' }]

describe('TableCard', () => {
  it('O067 the root is padded 12/48/12/16 with a 12px gap on bg-surface', () => {
    renderCard()

    expect(rootOf()).toHaveClass(
      'flex',
      'pt-3',
      'pr-12',
      'pb-3',
      'pl-4',
      'gap-3',
      'bg-surface'
    )
  })

  it('O067 the medium avatar (48px) sits left of a 16px column', () => {
    renderCard()

    expect(avatarOf()).toHaveClass('size-12')
    expect(rootOf().contains(avatarOf())).toBe(true)
    expect(avatarOf().nextElementSibling).toBe(contentOf())
    expect(contentOf()).toHaveClass('flex', 'flex-col', 'gap-4')
  })

  it('O067 head 2px, title row 8px; f2 title, small neutral low badge, p2l subtitle', () => {
    renderCard()
    const badge = screen.getByText('Visitante')
    const subtitle = screen.getByText('Desde 01/01/2000')

    expect(headOf()).toHaveClass('flex-col', 'gap-0.5')
    expect(titleRowOf()).toHaveClass('flex', 'gap-2')
    expect(titleOf()).toHaveClass('font-medium', 'text-size-75', 'text-primary')
    expect(titleOf().nextElementSibling).toBe(badge)
    expect(badge).toHaveClass('h-5', 'bg-subtle', 'text-secondary', 'border-0')
    expect(subtitle).toHaveClass(
      'text-size-50',
      'leading-5',
      'font-normal',
      'text-secondary'
    )
    expect(titleRowOf().nextElementSibling).toBe(subtitle)
  })

  it('ST30 a title with no space to break at wraps before the badge', () => {
    render(
      <TableCard
        badge={{ children: 'Pendente' }}
        title="um.endereco.longo.sem.espacos@exemplo.com"
      />
    )

    expect(
      screen.getByText('um.endereco.longo.sem.espacos@exemplo.com')
    ).toHaveClass('min-w-0', 'wrap-break-word')
  })

  it('O068 without avatar, subtitle and badge the parts are absent and the rest keeps its classes', () => {
    renderCard({ avatar: undefined, badge: undefined, subtitle: undefined })

    expect(screen.queryByText('PE')).toBeNull()
    expect(screen.queryByText('Visitante')).toBeNull()
    expect(screen.queryByText('Desde 01/01/2000')).toBeNull()
    expect(rootOf().firstElementChild).toBe(contentOf())
    expect(titleRowOf().children).toHaveLength(1)
    expect(headOf().children).toHaveLength(1)
    expect(rootOf()).toHaveClass('pt-3', 'pr-12', 'pb-3', 'pl-4', 'gap-3')
    expect(contentOf()).toHaveClass('gap-4')
    expect(titleOf()).toHaveClass('text-size-75', 'font-medium')
  })

  it('O069 pairs are compact horizontal key values in a 4px column', () => {
    renderCard()
    const label = screen.getByText('Telefone')
    const pair = parentOf(label)
    const list = parentOf(pair)

    expect(list.tagName).toBe('DL')
    expect(list).toHaveClass('flex', 'flex-col', 'gap-1')
    expect(pair).toHaveClass('items-center', 'justify-between')
    expect(label).toHaveClass('text-size-25')
    expect(screen.getByText('(00) 00000-0000')).toHaveClass('text-size-50')
    expect(list.children).toHaveLength(2)
  })

  it('O069 with more than 3 pairs only the first 3 are drawn', () => {
    renderCard({
      pairs: [
        { label: 'Um', value: '1' },
        { label: 'Dois', value: '2' },
        { label: 'Três', value: '3' },
        { label: 'Quatro', value: '4' }
      ]
    })

    expect(screen.getByText('Três')).toBeInTheDocument()
    expect(screen.queryByText('Quatro')).toBeNull()
    expect(parentOf(parentOf(screen.getByText('Um'))).children).toHaveLength(3)
  })

  it('O070 the action is a small ghost neutral button below the pairs', async () => {
    const user = userEvent.setup()
    const onAction = jest.fn()
    renderCard({ action: { label: 'Cobrar líder', onClick: onAction } })
    const button = screen.getByRole('button', { name: 'Cobrar líder' })
    const pairs = parentOf(parentOf(screen.getByText('Telefone')))

    expect(button).toHaveClass('h-10', 'bg-subtle', 'text-action')
    expect(pairs.nextElementSibling).toBe(parentOf(button))
    await user.click(button)
    expect(onAction).toHaveBeenCalledTimes(1)
    expect(screen.getAllByRole('button')).toHaveLength(1)
  })

  it('O071 the kebab is a small transparent neutral more_vert in the top right', () => {
    renderCard({ menuItems })

    expect(kebabOf()).toHaveClass('size-10', 'bg-transparent', 'text-action')
    expect(within(kebabOf()).getByText('more_vert')).toHaveClass(
      'text-icon-16!'
    )
    const corner = parentOf(parentOf(kebabOf()))
    expect(corner).toHaveClass('absolute', 'top-1', 'right-0')
    expect(parentOf(corner)).toBe(rootOf())
  })

  it('O071 the kebab opens the menu with the items and does not press the card', async () => {
    const user = userEvent.setup()
    const onClick = jest.fn()
    const onEdit = jest.fn()
    renderCard({ menuItems: [{ label: 'Editar', onSelect: onEdit }], onClick })

    await user.click(kebabOf())
    const menu = screen.getByRole('menu', { name: 'Mais ações' })
    expect(within(menu).getByRole('menuitem', { name: 'Editar' })).toBeVisible()
    expect(onClick).not.toHaveBeenCalled()
    await user.click(screen.getByRole('menuitem', { name: 'Editar' }))
    expect(onEdit).toHaveBeenCalledTimes(1)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('O071 without menuItems there is no kebab', () => {
    renderCard()

    expect(screen.queryByRole('button', { name: 'Mais ações' })).toBeNull()
  })

  it('O072 with onClick the whole card answers click, Enter and Space', async () => {
    const user = userEvent.setup()
    const onClick = jest.fn()
    renderCard({ onClick })
    const press = screen.getByRole('button', { name: TITLE })

    await user.click(titleOf())
    expect(onClick).toHaveBeenCalledTimes(1)
    await user.click(avatarOf())
    expect(onClick).toHaveBeenCalledTimes(2)
    press.focus()
    await user.keyboard('{Enter}')
    expect(onClick).toHaveBeenCalledTimes(3)
    await user.keyboard(' ')
    expect(onClick).toHaveBeenCalledTimes(4)
  })

  it('O072 the press layer covers the card: bg-hover when pressed, repo focus ring', () => {
    renderCard({ onClick: jest.fn() })
    const press = screen.getByRole('button', { name: TITLE })

    expect(rootOf()).toHaveClass('relative')
    expect(press).toHaveClass(
      'absolute',
      'inset-0',
      'active:bg-hover',
      'focus-visible:outline-2',
      'focus-visible:-outline-offset-2',
      'focus-visible:outline-focus-ring'
    )
    expect(rootOf().firstElementChild).toBe(press)
  })

  it('O072 without onClick the card is not a button', () => {
    renderCard()

    expect(screen.queryByRole('button')).toBeNull()
  })

  it('O073 selectable puts a small checkbox in a 32px frame and pads 16 on the right', () => {
    renderCard({ menuItems, selectable: true })
    const checkbox = screen.getByRole('checkbox', { name: TITLE })
    const frame = rootOf().firstElementChild

    expect(frame).toHaveClass('size-8', 'items-center', 'justify-center')
    expect(frame?.contains(checkbox)).toBe(true)
    expect(checkbox).toHaveClass('size-4')
    expect(screen.queryByText('PE')).toBeNull()
    expect(rootOf()).toHaveClass('pr-4')
    expect(rootOf()).not.toHaveClass('pr-12')
    expect(screen.queryByRole('button', { name: 'Mais ações' })).toBeNull()
  })

  it('O073 touching the card or the checkbox toggles once and reports it', async () => {
    const user = userEvent.setup()
    const onSelectedChange = jest.fn()
    renderCard({ onSelectedChange, selectable: true })
    const checkbox = screen.getByRole('checkbox', { name: TITLE })

    await user.click(titleOf())
    expect(onSelectedChange).toHaveBeenLastCalledWith(true)
    expect(checkbox).toBeChecked()
    await user.click(checkbox)
    expect(onSelectedChange).toHaveBeenLastCalledWith(false)
    expect(checkbox).not.toBeChecked()
    expect(onSelectedChange).toHaveBeenCalledTimes(2)
  })

  it('O073 a controlled selected card reports the next value', async () => {
    const user = userEvent.setup()
    const onSelectedChange = jest.fn()
    renderCard({ onSelectedChange, selectable: true, selected: true })

    expect(screen.getByRole('checkbox', { name: TITLE })).toBeChecked()
    await user.click(titleOf())
    expect(onSelectedChange).toHaveBeenCalledWith(false)
    expect(screen.getByRole('checkbox', { name: TITLE })).toBeChecked()
  })

  it('O074 loading turns avatar, title, badge, subtitle and pairs into pulsing blocks', () => {
    const { container } = renderCard({ loading: true, menuItems })
    const root = container.firstElementChild
    if (!(root instanceof HTMLElement)) throw new Error('no root')
    const pulsing = root.querySelectorAll(
      '.motion-safe\\:animate-skeleton-pulse'
    )

    expect(root).toHaveAttribute('aria-busy', 'true')
    expect(screen.queryByText('Visitante')).toBeNull()
    expect(screen.queryByText('Desde 01/01/2000')).toBeNull()
    expect(screen.queryByText('(00) 00000-0000')).toBeNull()
    expect(screen.queryByText('Telefone')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Mais ações' })).toBeNull()
    // invariant: avatar, title, badge, subtitle and 2 pairs × (label, value).
    expect(pulsing).toHaveLength(8)
    const avatar = root.children[0]
    expect(avatar).toHaveClass('size-12', 'motion-safe:animate-skeleton-pulse')
  })

  it('O074 loading keeps the default structure and text wrappers', () => {
    const { container } = renderCard({ loading: true })
    const root = container.firstElementChild
    if (!(root instanceof HTMLElement)) throw new Error('no root')
    const title = root.querySelector('p')

    expect(root).toHaveClass('pt-3', 'pr-2', 'pb-3', 'pl-4', 'gap-3')
    expect(title).toHaveClass('text-size-75', 'font-medium')
    expect(title?.querySelector('.h-4')).toHaveClass('bg-hover')
    expect(title).toHaveTextContent(TITLE)
    const subtitle = root.querySelectorAll('p')[1]
    expect(subtitle).toHaveClass('text-size-50', 'leading-5')
    expect(root.querySelector('dl')?.children).toHaveLength(2)
  })

  it('O074 loading keeps the action height as a 40px block and ignores clicks', async () => {
    const user = userEvent.setup()
    const onClick = jest.fn()
    const { container } = renderCard({
      action: { label: 'Cobrar líder', onClick: jest.fn() },
      loading: true,
      onClick
    })

    expect(screen.queryByRole('button')).toBeNull()
    expect(container.querySelector('.h-10.w-24')).toHaveClass(
      'motion-safe:animate-skeleton-pulse'
    )
    await user.click(titleOf())
    expect(onClick).not.toHaveBeenCalled()
  })

  it('L4B selectable ignores onClick: no press button, a tap toggles', async () => {
    const user = userEvent.setup()
    const onClick = jest.fn()
    const onSelectedChange = jest.fn()
    renderCard({ onClick, onSelectedChange, selectable: true })

    expect(screen.queryByRole('button')).toBeNull()
    await user.click(titleOf())
    expect(onClick).not.toHaveBeenCalled()
    expect(onSelectedChange).toHaveBeenCalledWith(true)
  })

  it('L4B the kebab menu is fixed and aligned to the end', () => {
    renderCard({ menuItems })
    fireEvent.click(kebabOf())

    expect(screen.getByRole('menu')).toHaveClass('fixed')
    expect(screen.getByRole('menu')).not.toHaveClass('absolute')
  })

  it('R112 an unselected selectable card is bg-hover when pressed', () => {
    renderCard({ selectable: true })

    expect(rootOf()).toHaveClass('bg-surface', 'active:bg-hover')
    expect(rootOf()).not.toHaveClass('bg-selected')
  })

  it('R112 a selected card is bg-selected, also when pressed', async () => {
    const user = userEvent.setup()
    renderCard({ selectable: true })

    await user.click(titleOf())
    expect(rootOf()).toHaveClass('bg-selected')
    expect(rootOf()).not.toHaveClass('active:bg-hover')
    expect(rootOf()).toHaveAttribute('data-selected', 'true')
  })

  it.each([false, true])(
    'R112 selected=%s: a keyboard focus on the checkbox rings the card 2px inside',
    selected => {
      renderCard({ selectable: true, selected })

      expect(rootOf()).toHaveClass(
        'has-[input:focus-visible]:outline-2',
        'has-[input:focus-visible]:-outline-offset-2',
        'has-[input:focus-visible]:outline-focus-ring'
      )
    }
  )

  it('R112 the checkbox stays the only control and Space toggles it', async () => {
    const user = userEvent.setup()
    const onSelectedChange = jest.fn()
    renderCard({ onClick: jest.fn(), onSelectedChange, selectable: true })
    const checkbox = screen.getByRole('checkbox', { name: TITLE })

    expect(screen.queryByRole('button')).toBeNull()
    expect(rootOf()).not.toHaveAttribute('role')
    await user.tab()
    expect(checkbox).toHaveFocus()
    await user.keyboard(' ')
    expect(onSelectedChange).toHaveBeenCalledTimes(1)
    expect(onSelectedChange).toHaveBeenLastCalledWith(true)
    expect(rootOf()).toHaveClass('bg-selected')
  })

  it.each([
    ['unselected', false],
    ['selected', true]
  ])('R113 the %s selection body is 8px apart', (_state, selected) => {
    renderCard({ selectable: true, selected })

    expect(contentOf()).toHaveClass('flex', 'flex-col', 'gap-2')
    expect(contentOf()).not.toHaveClass('gap-4')
  })

  it('R113 the default mode keeps the 16px body gap', () => {
    renderCard({ onClick: jest.fn() })

    expect(contentOf()).toHaveClass('gap-4')
    expect(contentOf()).not.toHaveClass('gap-2')
  })

  it('R114 the skeleton is padded 12/8/12/16', () => {
    const { container } = renderCard({ loading: true, menuItems })
    const root = container.firstElementChild

    expect(root).toHaveClass('pt-3', 'pr-2', 'pb-3', 'pl-4')
    expect(root).not.toHaveClass('pr-12')
  })

  it('R114 the skeleton body is 8px apart', () => {
    const { container } = renderCard({ loading: true })
    const content = container.firstElementChild?.lastElementChild

    expect(content).toHaveClass('flex', 'min-w-0', 'flex-col', 'gap-2')
    expect(content).not.toHaveClass('gap-4')
  })

  it('R116 a focused selectable card shows only its own ring, not the checkbox one', async () => {
    const user = userEvent.setup()
    renderCard({ selectable: true })
    const checkbox = screen.getByRole('checkbox', { name: TITLE })

    expect(checkbox).toHaveClass('focus-visible:outline-none')
    expect(rootOf()).toHaveClass('has-[input:focus-visible]:outline-2')
    await user.tab()
    expect(checkbox).toHaveFocus()
    expect(checkbox).not.toHaveAttribute('tabindex', '-1')
    expect(checkbox).toHaveAccessibleName(TITLE)
  })

  it('R116 outside selection mode no checkbox drops a ring', () => {
    renderCard({ onClick: jest.fn() })

    expect(screen.queryByRole('checkbox')).toBeNull()
    expect(document.querySelector('.focus-visible\\:outline-none')).toBeNull()
  })

  it('R115 the kebab sits 4 from the top and 0 from the right', () => {
    renderCard({ menuItems })
    const corner = parentOf(parentOf(kebabOf()))

    expect(corner).toHaveClass('absolute', 'top-1', 'right-0')
    expect(corner).not.toHaveClass('top-3')
    expect(corner).not.toHaveClass('right-1')
    expect(parentOf(corner)).toBe(rootOf())
  })
})
