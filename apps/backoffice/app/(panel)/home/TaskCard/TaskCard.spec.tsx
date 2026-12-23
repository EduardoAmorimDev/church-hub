import fs from 'node:fs'
import path from 'node:path'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TaskCard, type TaskCardChip } from './TaskCard'

const CHIPS: TaskCardChip[] = [
  { id: 'gc-fake-1', label: 'GC Farol · há 3 semanas' },
  { id: 'gc-fake-2', label: 'GC Fictício Dois · 2 relatórios' },
  { id: 'gc-fake-3', label: 'GC Fictício Três · desde ter' },
  { id: 'gc-fake-4', label: 'GC Fictício Quatro · desde qua' },
  { id: 'gc-fake-5', label: 'GC Fictício Cinco · desde qua' }
]

const PEOPLE = [
  { name: 'Pessoa Fictícia Um' },
  { name: 'Pessoa Fictícia Dois' },
  { name: 'Pessoa Fictícia Três' },
  { name: 'Pessoa Fictícia Quatro' },
  { name: 'Pessoa Fictícia Cinco' }
]

const iconOf = (card: HTMLElement) =>
  card.querySelector('.material-symbols-outlined')

const cardOf = (container: HTMLElement) => {
  const card = container.firstElementChild
  if (!(card instanceof HTMLElement)) throw new Error('no card rendered')
  return card
}

describe('TaskCard — C13: the hero', () => {
  it('C13 shows the number, texts, 3 chips with "+2", the link and the primary CTA', () => {
    render(
      <TaskCard
        actionLabel="Cobrar todos"
        chips={CHIPS}
        context="Esta semana: 12 de 15 entregaram"
        count={5}
        linkLabel="Ver os 5"
        onAction={jest.fn()}
        onOpen={jest.fn()}
        size="hero"
        title="GCs com relatório atrasado"
        tone="danger"
      />
    )

    const number = screen.getByText('5')
    expect(number).toHaveClass('text-number-large', 'font-oswald')
    expect(
      screen.getByRole('heading', { name: 'GCs com relatório atrasado' })
    ).toBeInTheDocument()
    expect(
      screen.getByText('Esta semana: 12 de 15 entregaram')
    ).toBeInTheDocument()
    expect(screen.getAllByText(/^GC .* · /)).toHaveLength(3)
    expect(screen.getByText('GC Farol · há 3 semanas')).toBeInTheDocument()
    expect(screen.queryByText(/Quatro/)).toBeNull()
    expect(screen.getByText('+2')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ver os 5' })).toBeInTheDocument()
    const cta = screen.getByRole('button', { name: 'Cobrar todos' })
    expect(cta).toHaveClass('bg-action-primary')
  })
})

describe('TaskCard — an action that cannot run now', () => {
  it('is disabled, and the link to the list still works', () => {
    render(
      <TaskCard
        actionDisabled
        actionLabel="Cobrar todos"
        linkLabel="Ver os 5"
        onAction={jest.fn()}
        onOpen={jest.fn()}
        size="hero"
        title="GCs com relatório atrasado"
      />
    )

    expect(screen.getByRole('button', { name: 'Cobrar todos' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Ver os 5' })).toBeEnabled()
  })
})

describe('TaskCard — C14: a support card', () => {
  it('C14 shows the medium number, avatars with "+N", the link and a ghost CTA', () => {
    render(
      <TaskCard
        actionLabel="Revisar"
        count={10}
        linkLabel="Ver as 10"
        onAction={jest.fn()}
        onOpen={jest.fn()}
        people={PEOPLE}
        size="support"
        title="Solicitações para aprovar"
      />
    )

    expect(screen.getByText('10')).toHaveClass('text-number-medium')
    const avatars = screen.getByRole('img', {
      name: PEOPLE.map(p => p.name).join(', ')
    })
    expect(avatars).toHaveTextContent('+2')
    expect(
      screen.getByRole('button', { name: 'Ver as 10' })
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Revisar' })).toHaveClass(
      'bg-subtle'
    )
  })
})

describe('TaskCard — `more`: only the first items are known', () => {
  it.each(['hero', 'support'] as const)(
    'CR4 on a %s card "+N" counts what the caller left out',
    size => {
      render(
        <TaskCard
          chips={CHIPS.slice(0, 3)}
          count={10}
          more={7}
          people={PEOPLE.slice(0, 3)}
          size={size}
          title="Título fictício"
        />
      )

      expect(screen.getByText('+7')).toBeInTheDocument()
    }
  )

  it('CR4 with nothing left out there is no "+0"', () => {
    render(
      <TaskCard
        more={0}
        people={PEOPLE.slice(0, 2)}
        size="support"
        title="Título fictício"
      />
    )

    expect(screen.queryByText(/^\+/)).toBeNull()
  })
})

describe('TaskCard — C15: the tone picks the icon and its square', () => {
  it.each([
    ['danger', 'warning', 'bg-danger-subtle'],
    ['neutral', 'inbox', 'bg-subtle'],
    ['positive', 'check', 'bg-positive-subtle']
  ] as const)('C15 %s → %s on %s', (tone, icon, background) => {
    const { container } = render(
      <TaskCard count={1} size="hero" title="Título fictício" tone={tone} />
    )

    const glyph = iconOf(cardOf(container))
    expect(glyph).toHaveTextContent(icon)
    expect(glyph?.parentElement).toHaveClass(background)
  })
})

describe('TaskCard — C16/C17: the error state', () => {
  it('C16 shows the title, the message and "Tentar novamente" with refresh; no number or chips', () => {
    const { container } = render(
      <TaskCard
        chips={CHIPS}
        count={5}
        onRetry={jest.fn()}
        size="hero"
        state="error"
        title="GCs com relatório atrasado"
        tone="danger"
      />
    )

    expect(
      screen.getByRole('heading', { name: 'GCs com relatório atrasado' })
    ).toBeInTheDocument()
    expect(screen.getByText('Não foi possível carregar')).toBeInTheDocument()
    const retry = screen.getByRole('button', { name: 'Tentar novamente' })
    expect(retry.querySelector('.material-symbols-outlined')).toHaveTextContent(
      'refresh'
    )
    expect(screen.queryByText('5')).toBeNull()
    expect(screen.queryByText(/GC Farol/)).toBeNull()
    expect(cardOf(container)).not.toHaveTextContent(/\d/)
  })

  it('C17 "Tentar novamente" calls onRetry exactly once', async () => {
    const onRetry = jest.fn()
    render(
      <TaskCard
        onRetry={onRetry}
        size="support"
        state="error"
        title="Título fictício"
      />
    )

    await userEvent.click(
      screen.getByRole('button', { name: 'Tentar novamente' })
    )

    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})

describe('TaskCard — C18/C19: the skeleton', () => {
  it('C18 has the token heights and the tokens hold 138 and 186', () => {
    const hero = render(<TaskCard size="hero" state="loading" />)
    expect(cardOf(hero.container)).toHaveClass('h-task-card-hero')
    hero.unmount()

    const support = render(<TaskCard size="support" state="loading" />)
    expect(cardOf(support.container)).toHaveClass('h-task-card-support')

    const tokens = fs.readFileSync(
      path.join(
        __dirname,
        '../../../../../../packages/tokens/src/size/size.ts'
      ),
      'utf8'
    )
    expect(tokens).toMatch(/taskCardHero: 138\b/)
    expect(tokens).toMatch(/taskCardSupport: 186\b/)
  })

  it.each(['hero', 'support'] as const)(
    'C19 the %s skeleton renders no number, title or text',
    size => {
      const { container } = render(
        <TaskCard
          chips={CHIPS}
          context="Contexto fictício"
          count={0}
          size={size}
          state="loading"
          title="Título fictício"
        />
      )

      expect(cardOf(container)).toHaveTextContent(/^$/)
      expect(screen.queryByRole('heading')).toBeNull()
      expect(screen.queryByText('0')).toBeNull()
    }
  )
})
