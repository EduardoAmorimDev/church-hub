import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { Tabs } from '.'
import meta from './Tabs.stories'

// invariant: synthetic data only (constitution, Principle V).
const ITEMS = [
  { label: 'Membros', href: '/people' },
  { label: 'Visitantes', href: '/people?tab=visitors', current: true },
  { label: 'Grupos de Crescimento', href: '/people?tab=groups' }
]

const linksOf = () =>
  within(screen.getByRole('navigation', { name: 'Seções' })).getAllByRole(
    'link'
  )

describe('Tabs', () => {
  it('C2 renders one link per item, in order, inside a named nav', () => {
    render(<Tabs items={ITEMS} label="Seções" />)

    expect(linksOf().map(link => link.textContent)).toEqual([
      'Membros',
      'Visitantes',
      'Grupos de Crescimento'
    ])
    expect(linksOf().map(link => link.getAttribute('href'))).toEqual([
      '/people',
      '/people?tab=visitors',
      '/people?tab=groups'
    ])
  })

  it('C3 marks only the current tab with aria-current="page"', () => {
    render(<Tabs items={ITEMS} label="Seções" />)
    const [members, visitors, groups] = linksOf()

    expect(visitors).toHaveAttribute('aria-current', 'page')
    expect(members).not.toHaveAttribute('aria-current')
    expect(groups).not.toHaveAttribute('aria-current')
  })

  it('M052 the tabs rest on a full-width 1px border-default base line, 4px apart', () => {
    render(<Tabs items={ITEMS} label="Seções" />)
    const nav = screen.getByRole('navigation', { name: 'Seções' })

    expect(nav).toHaveClass('flex', 'gap-1', 'border-b', 'border-default')
    expect(nav).not.toHaveClass('gap-2')
  })

  it('M053 each tab is 42px: a 36px shape (0/12, radius 8), 4px and a 2px indicator', () => {
    render(<Tabs items={ITEMS} label="Seções" />)
    const [members] = linksOf()
    const [shape, indicator] = Array.from(members.children)

    expect(members).toHaveClass('h-10.5', 'flex-col', 'gap-1')
    expect(shape).toHaveClass('h-9', 'px-3', 'rounded-lg')
    expect(indicator).toHaveClass('h-0.5', 'rounded-sm')
    expect(indicator).toHaveAttribute('aria-hidden', 'true')
    expect(members).not.toHaveClass('h-7')
  })

  it('M054 the current tab is h5 text-primary over an action-primary indicator; the others f3l text-secondary', () => {
    render(<Tabs items={ITEMS} label="Seções" />)
    const [members, visitors] = linksOf()
    const [currentShape, currentIndicator] = Array.from(visitors.children)
    const [idleShape, idleIndicator] = Array.from(members.children)

    expect(currentShape).toHaveClass(
      'font-semibold',
      'text-size-50',
      'text-primary'
    )
    expect(currentIndicator).toHaveClass('bg-action-primary')
    expect(idleShape).toHaveClass(
      'font-medium',
      'text-size-50',
      'leading-5',
      'text-secondary'
    )
    expect(idleShape).not.toHaveClass('text-primary')
    expect(idleIndicator).toHaveClass('bg-transparent')
  })

  it('M055 hover paints an idle shape bg-hover with text-primary; a disabled tab is text-disabled and inert', () => {
    render(
      <Tabs
        items={[
          ...ITEMS,
          { label: 'Ministérios', href: '/people?tab=m', disabled: true }
        ]}
        label="Seções"
      />
    )
    const [members, visitors] = linksOf()
    const disabled = screen.getByText('Ministérios')

    expect(members.firstElementChild).toHaveClass(
      'group-hover:bg-hover',
      'group-hover:text-primary'
    )
    expect(visitors.firstElementChild).not.toHaveClass('group-hover:bg-hover')
    expect(disabled).toHaveClass('text-disabled')
    expect(disabled).not.toHaveClass('group-hover:bg-hover')
    expect(disabled.parentElement).toHaveAttribute('aria-disabled', 'true')
    expect(disabled.parentElement).not.toHaveAttribute('href')
    expect(linksOf()).toHaveLength(3)
  })

  it('M083 a count above 0 shows the CountBadge 6px after the label; 0 shows nothing', () => {
    render(
      <Tabs
        items={[
          { label: 'Membros', href: '/people', count: 3 },
          { label: 'Visitantes', href: '/people?tab=visitors', count: 0 }
        ]}
        label="Seções"
      />
    )
    const [members, visitors] = linksOf()

    expect(members.firstElementChild).toHaveClass('gap-1.5')
    expect(within(members).getByText('3')).toBeInTheDocument()
    expect(members.firstElementChild?.lastElementChild).toHaveClass(
      'bg-danger-solid'
    )
    expect(visitors.firstElementChild?.children).toHaveLength(0)
  })

  it('M084 without href the tabs are a WAI-ARIA tablist driven by arrows, Home and End', async () => {
    const user = userEvent.setup()
    const Panels = () => {
      const [value, setValue] = useState('a')
      return (
        <Tabs
          items={[
            { label: 'Aba A', value: 'a', panelId: 'painel-a' },
            { label: 'Aba B', value: 'b', panelId: 'painel-b', disabled: true },
            { label: 'Aba C', value: 'c', panelId: 'painel-c' },
            { label: 'Aba D', value: 'd', panelId: 'painel-d' }
          ]}
          label="Painéis fictícios"
          onChange={setValue}
          value={value}
        />
      )
    }
    render(<Panels />)
    const tab = (name: string) => screen.getByRole('tab', { name })

    expect(
      screen.getByRole('tablist', { name: 'Painéis fictícios' })
    ).toBeInTheDocument()
    expect(tab('Aba A')).toHaveAttribute('aria-selected', 'true')
    expect(tab('Aba A')).toHaveAttribute('aria-controls', 'painel-a')
    expect(tab('Aba A')).toHaveAttribute('tabindex', '0')
    expect(tab('Aba C')).toHaveAttribute('aria-selected', 'false')
    expect(tab('Aba C')).toHaveAttribute('tabindex', '-1')
    expect(tab('Aba B')).toBeDisabled()

    await user.tab()
    expect(tab('Aba A')).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(tab('Aba C')).toHaveFocus()
    expect(tab('Aba C')).toHaveAttribute('aria-selected', 'true')
    await user.keyboard('{End}')
    expect(tab('Aba D')).toHaveAttribute('aria-selected', 'true')
    await user.keyboard('{ArrowRight}')
    expect(tab('Aba A')).toHaveFocus()
    await user.keyboard('{ArrowLeft}')
    expect(tab('Aba D')).toHaveFocus()
    await user.keyboard('{Home}')
    expect(tab('Aba A')).toHaveAttribute('aria-selected', 'true')
    await user.click(tab('Aba C'))
    expect(tab('Aba C')).toHaveAttribute('aria-selected', 'true')
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  })

  it('M084 with href the tabs stay links with aria-current="page"', () => {
    render(<Tabs items={ITEMS} label="Seções" />)

    expect(screen.queryByRole('tablist')).not.toBeInTheDocument()
    expect(linksOf()[1]).toHaveAttribute('aria-current', 'page')
  })

  it('M085 too many tabs scroll sideways instead of wrapping', () => {
    render(<Tabs items={ITEMS} label="Seções" />)
    const nav = screen.getByRole('navigation', { name: 'Seções' })

    expect(nav).toHaveClass('overflow-x-auto')
    expect(nav).not.toHaveClass('flex-wrap')
    linksOf().forEach(link => expect(link).toHaveClass('shrink-0'))
  })

  // invariant: criterion 206 - the story points at the Lamb Tabs page, no
  // longer at the Backoffice prototype header.
  it('M206 story links the Lamb Tabs page', () => {
    expect(meta.parameters?.design).toEqual({
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14225-205&m=dev'
    })
  })
})
