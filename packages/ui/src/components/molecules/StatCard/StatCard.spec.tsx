import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StatCard } from './StatCard'
import { StatCardAutoSizeContext } from './StatCard.context'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the real DOM semantics, not computed styles.
const cardOf = () => screen.getByRole('article', { name: 'Membros ativos' })
const glyphsOf = (element: Element) =>
  Array.from(element.querySelectorAll('.material-symbols-outlined'))

describe('StatCard', () => {
  it('M056 M057 medium card (C55): bg-subtle, radius 16, padding 24, 8px gap, 112px, n1 value', () => {
    render(<StatCard label="Membros ativos" value={1284} />)
    const card = cardOf()
    const label = screen.getByText('Membros ativos')
    const value = screen.getByText('1.284')

    expect(card.tagName).toBe('ARTICLE')
    expect(card).toHaveAttribute('aria-labelledby', label.id)
    expect(card).toHaveClass(
      'p-6',
      'gap-2',
      'min-h-28',
      'rounded-2xl',
      'bg-subtle'
    )
    expect(card).not.toHaveClass('bg-surface')
    expect(card.className).not.toMatch(/(^|\s)shadow-/)
    expect(value.tagName).toBe('P')
    expect(value).toHaveClass(
      'font-oswald',
      'font-medium',
      'text-number-large',
      'tabular-nums',
      'text-primary'
    )
    expect(value).not.toHaveClass('text-size-500')
  })

  it('M058 the label row is p2l text-secondary with a 16px icon 8px before it and 24px reserved on the right', () => {
    render(<StatCard iconName="group" label="Membros ativos" value={1284} />)
    const label = screen.getByText('Membros ativos')
    const [icon] = glyphsOf(cardOf())

    expect(icon).toHaveTextContent('group')
    expect(icon).toHaveClass('text-icon-16!', 'text-current')
    expect(icon?.nextElementSibling).toBe(label)
    expect(label.parentElement).toHaveClass(
      'gap-2',
      'pr-6',
      'text-size-50',
      'leading-5',
      'font-normal',
      'text-secondary'
    )
  })

  it('number formatting (C57)', () => {
    const format: Intl.NumberFormatOptions = {
      currency: 'BRL',
      style: 'currency'
    }
    const expected = new Intl.NumberFormat('pt-BR', format).format(2115)
    const { rerender } = render(
      <StatCard format={format} label="Membros ativos" value={2115} />
    )

    expect(expected.replace(/\s/g, ' ')).toBe('R$ 2.115,00')
    expect(cardOf().querySelector('p')?.textContent).toBe(expected)

    rerender(<StatCard label="Membros ativos" value="—" />)
    expect(screen.getByText('—')).toHaveClass('font-oswald')
  })

  it('trend (C58)', () => {
    render(
      <StatCard label="Membros ativos" trend="+12 este mês" value={1284} />
    )
    const trend = screen.getByText('+12 este mês')

    expect(trend.parentElement).toHaveTextContent('1.284+12 este mês')
    expect(trend.previousSibling?.textContent).toBe('1.284')
    expect(trend).toHaveClass(
      'text-size-25',
      'font-medium',
      'text-positive',
      'ml-2',
      'normal-case',
      'font-sans'
    )
  })

  it('help button (C59)', async () => {
    const user = userEvent.setup()
    render(
      <StatCard
        help="Pessoas com presença nos últimos 90 dias"
        label="Membros ativos"
        value={1284}
      />
    )
    const button = screen.getByRole('button', {
      name: 'Sobre Membros ativos: Pessoas com presença nos últimos 90 dias'
    })
    const tooltip = screen.getByRole('tooltip', { hidden: true })

    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveClass('size-6', 'rounded-full', 'text-secondary')
    expect(glyphsOf(button)[0]).toHaveTextContent('info')
    expect(glyphsOf(button)[0]).toHaveClass('text-icon-16!')
    expect(tooltip).toHaveTextContent(
      'Pessoas com presença nos últimos 90 dias'
    )
    expect(tooltip).toHaveAttribute('data-open', 'false')

    await user.hover(button)
    expect(tooltip).toHaveAttribute('data-open', 'true')
    await user.unhover(button)
    expect(tooltip).toHaveAttribute('data-open', 'false')

    await user.tab()
    expect(button).toHaveFocus()
    expect(tooltip).toHaveAttribute('data-open', 'true')
  })

  it('sub infos (C60)', () => {
    render(
      <StatCard
        label="Membros ativos"
        subs={[
          { iconName: 'person_add', label: 'novos', value: 1250 },
          { label: 'visitantes', value: 34 }
        ]}
        value={1284}
      />
    )
    const value = screen.getByText('1.250')
    const sub = value.parentElement
    const row = sub?.parentElement

    expect(row).toHaveClass('flex', 'flex-wrap', 'gap-3')
    expect(row?.children).toHaveLength(2)
    expect(sub).toHaveClass('gap-1', 'text-size-25')
    expect(sub?.querySelector('.material-symbols-outlined')).toHaveClass(
      'text-icon-14!'
    )
    expect(value).toHaveClass('font-medium', 'text-primary')
    expect(screen.getByText('novos')).toHaveClass(
      'font-normal',
      'text-secondary'
    )
    const visitors = screen.getByText('34').parentElement
    expect(visitors?.querySelector('.material-symbols-outlined')).toBeNull()
  })

  it('M056 M057 small card (C61): padding 16 and an n2 value', () => {
    render(<StatCard label="Membros ativos" size="small" value={1284} />)

    expect(cardOf()).toHaveClass('p-4', 'gap-2', 'min-h-28')
    expect(cardOf()).not.toHaveClass('p-3')
    expect(screen.getByText('1.284')).toHaveClass(
      'font-oswald',
      'font-medium',
      'text-number-medium'
    )
    expect(screen.getByText('1.284')).not.toHaveClass('text-size-300')
  })

  it.each([
    ['medium', 'w-33.5', 'h-6'],
    ['small', 'w-36', 'h-4.75']
  ] as const)(
    'M075 a %s loading card keeps its label and pulses a %s x %s block, no number',
    (size, width, height) => {
      render(
        <StatCard
          iconName="group"
          label="Membros ativos"
          loading
          size={size}
          value="—"
        />
      )
      const block =
        screen.getByText('Membros ativos').parentElement?.nextElementSibling

      expect(cardOf()).toHaveAttribute('aria-busy', 'true')
      expect(glyphsOf(cardOf())[0]).toHaveTextContent('group')
      expect(block).toHaveClass(
        width,
        height,
        'rounded-lg',
        'bg-hover',
        'motion-safe:animate-skeleton-pulse'
      )
      expect(screen.queryByText('—')).not.toBeInTheDocument()
      expect(screen.queryByText('0')).not.toBeInTheDocument()
    }
  )

  it('M077 with href the card is a link named by its label, or by aria-label', () => {
    const { rerender } = render(
      <StatCard href="/pessoas" label="Membros ativos" value={12} />
    )

    expect(
      screen.getByRole('link', { name: 'Membros ativos' })
    ).toHaveAttribute('href', '/pessoas')
    expect(screen.queryByRole('article')).not.toBeInTheDocument()

    rerender(
      <StatCard
        aria-label="Ver membros ativos"
        href="/pessoas"
        label="Membros ativos"
        value={12}
      />
    )
    expect(
      screen.getByRole('link', { name: 'Ver membros ativos' })
    ).toBeInTheDocument()
  })

  it('M077 with onClick the card is a button whose pressed state is aria-pressed', async () => {
    const user = userEvent.setup()
    const onClick = jest.fn()
    const { rerender } = render(
      <StatCard label="Membros ativos" onClick={onClick} value={12} />
    )
    const button = screen.getByRole('button', { name: 'Membros ativos' })

    expect(button).toHaveAttribute('aria-pressed', 'false')
    expect(button).toHaveAttribute('type', 'button')
    await user.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)

    rerender(
      <StatCard label="Membros ativos" onClick={onClick} pressed value={12} />
    )
    expect(
      screen.getByRole('button', { name: 'Membros ativos' })
    ).toHaveAttribute('aria-pressed', 'true')
  })

  it('M078 a clickable card hovers to bg-subtle-hover and shows a 2px focus-ring outline', () => {
    render(<StatCard href="/pessoas" label="Membros ativos" value={12} />)
    const link = screen.getByRole('link', { name: 'Membros ativos' })

    expect(link).toHaveClass(
      'hover:bg-subtle-hover',
      'focus-visible:outline-2',
      'focus-visible:outline-focus-ring'
    )
  })

  it.each([
    ['medium', 'top-4'],
    ['small', 'top-3']
  ] as const)(
    'M079 a pressed %s card is a surface card with a border-strong edge and a 20px check (%s)',
    (size, offset) => {
      render(
        <StatCard
          label="Membros ativos"
          onClick={() => undefined}
          pressed
          size={size}
          value={12}
        />
      )
      const button = screen.getByRole('button', { name: 'Membros ativos' })
      const check = glyphsOf(button).find(
        glyph => glyph.textContent === 'check'
      )

      expect(button).toHaveClass('bg-surface', 'border', 'border-strong')
      expect(button).not.toHaveClass('bg-subtle')
      expect(button).not.toHaveClass('hover:bg-subtle-hover')
      expect(check).toHaveClass(
        'absolute',
        'text-icon-20!',
        'text-primary',
        offset
      )
    }
  )

  it('M080 a muted card has a secondary value and is neither link nor button', () => {
    render(
      <StatCard
        href="/pessoas"
        label="Membros ativos"
        muted
        onClick={() => undefined}
        value={12}
      />
    )

    expect(cardOf()).toBeInTheDocument()
    expect(screen.getByText('12')).toHaveClass('text-secondary')
    expect(screen.getByText('12')).not.toHaveClass('text-primary')
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('T011 without size inside the auto context: small on Mobile, medium from Tablet', () => {
    render(
      <StatCardAutoSizeContext.Provider value>
        <StatCard label="Membros ativos" loading={false} value={128} />
      </StatCardAutoSizeContext.Provider>
    )

    expect(cardOf()).toHaveClass('p-4', 'tablet-up:p-6')
    expect(cardOf()).not.toHaveClass('p-6')
    expect(screen.getByText('128')).toHaveClass(
      'text-number-medium',
      'tablet-up:text-number-large'
    )
  })

  it('T011 the auto skeleton and check follow the breakpoint too', () => {
    const { container } = render(
      <StatCardAutoSizeContext.Provider value>
        <StatCard label="Membros ativos" loading value={128} />
      </StatCardAutoSizeContext.Provider>
    )

    expect(container.querySelector('[aria-hidden="true"]')).toHaveClass(
      'h-4.75',
      'w-36',
      'tablet-up:h-6',
      'tablet-up:w-33.5'
    )
  })

  it('T011 an explicit size wins over the auto context', () => {
    render(
      <StatCardAutoSizeContext.Provider value>
        <StatCard label="Membros ativos" size="small" value={128} />
      </StatCardAutoSizeContext.Provider>
    )

    expect(cardOf()).toHaveClass('p-4')
    expect(cardOf()).not.toHaveClass('tablet-up:p-6')
  })

  it('T011 without the context and without size the card stays medium', () => {
    render(<StatCard label="Membros ativos" value={128} />)

    expect(cardOf()).toHaveClass('p-6')
    expect(cardOf()).not.toHaveClass('p-4')
    expect(screen.getByText('128')).toHaveClass('text-number-large')
  })
})
