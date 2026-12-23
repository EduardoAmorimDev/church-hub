import fs from 'node:fs'
import path from 'node:path'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DayPicker } from './DayPicker'
import { longLabel, monthLabel } from '@church/ui/utils'
import * as stories from './DayPicker.stories'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the real DOM semantics, not computed styles. Today is fixed
// on Wednesday 2026-09-30, so the week shown is 27/09 to 03/10.
const TODAY = 'quarta-feira, 30 de setembro de 2026'
const circleOf = (name: string) =>
  screen.getByRole('button', { name }).lastElementChild

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 8, 30, 10) })
})

afterEach(() => {
  jest.useRealTimers()
})

const setup = () => userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

describe('DayPicker', () => {
  it('M185 resolves from @church/ui/molecules/DayPicker', async () => {
    const exported: Record<string, unknown> =
      await import('@church/ui/molecules/DayPicker')

    expect(exported.DayPicker).toBe(DayPicker)
  })

  it('M112 seven 44px days by default with no gap: an f4 letter 4px above a 44px f2 circle', () => {
    render(<DayPicker />)
    const days = screen.getAllByRole('button')
    const [sunday] = days
    const [letter, circle] = Array.from(sunday?.children ?? [])

    expect(days).toHaveLength(7)
    expect(sunday).toHaveAccessibleName('domingo, 27 de setembro de 2026')
    expect(sunday?.parentElement).toHaveClass('flex')
    expect(sunday?.parentElement).not.toHaveClass('gap-1')
    expect(sunday).toHaveClass('w-11', 'flex-col', 'gap-1')
    expect(letter).toHaveTextContent('D')
    expect(letter).toHaveClass('text-size-25', 'font-medium', 'text-secondary')
    expect(circle).toHaveTextContent('27')
    expect(circle).toHaveClass(
      'size-11',
      'rounded-full',
      'text-size-75',
      'font-medium',
      'text-primary'
    )
  })

  it('M112 days={5} shows Monday to Friday', () => {
    render(<DayPicker days={5} />)
    const days = screen.getAllByRole('button')

    expect(days).toHaveLength(5)
    expect(days[0]).toHaveAccessibleName(
      'segunda-feira, 28 de setembro de 2026'
    )
    expect(days[4]).toHaveAccessibleName('sexta-feira, 2 de outubro de 2026')
  })

  it('M113 today has a 2px border-control ring; the chosen day is action-primary with on-primary text', () => {
    render(<DayPicker value="2026-09-28" />)

    expect(circleOf(TODAY)).toHaveClass('border-2', 'border-control')
    expect(circleOf('segunda-feira, 28 de setembro de 2026')).toHaveClass(
      'bg-action-primary',
      'text-on-primary'
    )
    expect(circleOf(TODAY)).not.toHaveClass('bg-action-primary')
  })

  it('M113 one day is chosen at a time, reported as ISODate', async () => {
    const user = setup()
    const onChange = jest.fn()
    render(<DayPicker onChange={onChange} />)

    await user.click(
      screen.getByRole('button', { name: 'sexta-feira, 2 de outubro de 2026' })
    )
    await user.click(screen.getByRole('button', { name: TODAY }))
    expect(onChange).toHaveBeenLastCalledWith('2026-09-30')
    expect(
      screen
        .getAllByRole('button')
        .filter(day => day.getAttribute('aria-pressed') === 'true')
    ).toEqual([screen.getByRole('button', { name: TODAY })])
  })

  it('M114 no header by default', () => {
    render(<DayPicker />)

    expect(screen.queryByRole('button', { name: 'Semana anterior' })).toBeNull()
  })

  it('M114 header: small transparent chevrons around the f3 month, 8px apart, 12px above the days; arrows change the week', async () => {
    const user = setup()
    const onWeekChange = jest.fn()
    render(<DayPicker header onWeekChange={onWeekChange} />)
    const previous = screen.getByRole('button', { name: 'Semana anterior' })
    const next = screen.getByRole('button', { name: 'Próxima semana' })
    const month = screen.getByText('Setembro 2026')

    expect(previous).toHaveClass('size-10', 'bg-transparent', 'text-action')
    expect(previous).toHaveTextContent('chevron_left')
    expect(next).toHaveTextContent('chevron_right')
    expect(month).toHaveClass('text-size-50', 'font-medium', 'text-primary')
    expect(month.parentElement).toHaveClass('gap-2')
    expect(month.parentElement?.parentElement).toHaveClass('gap-3')
    await user.click(next)
    expect(onWeekChange).toHaveBeenCalledWith('2026-10-04')
    expect(
      screen.getByRole('button', { name: 'domingo, 4 de outubro de 2026' })
    ).toBeInTheDocument()
  })

  it('M115 each day is a button named by its long date; chosen is aria-pressed, today is aria-current="date"', () => {
    render(<DayPicker value="2026-09-30" />)
    const today = screen.getByRole('button', { name: TODAY })
    const monday = screen.getByRole('button', {
      name: 'segunda-feira, 28 de setembro de 2026'
    })

    expect(today).toHaveAttribute('aria-pressed', 'true')
    expect(today).toHaveAttribute('aria-current', 'date')
    expect(monday).toHaveAttribute('aria-pressed', 'false')
    expect(monday).not.toHaveAttribute('aria-current')
  })

  it('M193 a value outside the week shown leaves no day chosen', () => {
    render(<DayPicker value="2026-12-25" week="2026-09-30" />)

    expect(
      screen
        .getAllByRole('button')
        .filter(day => day.getAttribute('aria-pressed') === 'true')
    ).toHaveLength(0)
  })
})

describe('DayPicker (figma re-audit)', () => {
  const EVENT_DAY = 'segunda-feira, 28 de setembro de 2026'
  const dayOf = (name: string | RegExp) => screen.getByRole('button', { name })

  it('R002 the header month reads "Setembro 2026": capitalised, no "de"', () => {
    render(<DayPicker header />)

    expect(screen.getByText('Setembro 2026')).toBeInTheDocument()
    expect(screen.queryByText(/de 2026$/)).toBeNull()
    expect(dayOf(TODAY)).toBeInTheDocument()
  })

  it('R002 monthLabel gives "Novembro 2026" and keeps every month capitalised', () => {
    expect(monthLabel(new Date(2026, 10, 12))).toBe('Novembro 2026')
    expect(monthLabel(new Date(2027, 2, 1))).toBe('Março 2027')
    expect(longLabel(new Date(2026, 10, 12))).toBe(
      'quinta-feira, 12 de novembro de 2026'
    )
  })

  it('R003 an event day gets a 4px accent dot after the 44px circle, 4px below and centred', () => {
    render(<DayPicker events={['2026-09-28']} />)
    const day = dayOf(`${EVENT_DAY}, com compromisso`)
    const [letter, circle, dot] = Array.from(day.children)

    expect(day.children).toHaveLength(3)
    expect(letter).toHaveTextContent('S')
    expect(circle).toHaveClass('size-11')
    expect(dot).toHaveAttribute('aria-hidden', 'true')
    expect(dot).toHaveClass('size-1', 'rounded-full', 'bg-accent-solid')
    expect(dot).toBeEmptyDOMElement()
    expect(day).toHaveClass('flex-col', 'items-center', 'gap-1')
  })

  it('R003 the accessible name of an event day ends in ", com compromisso"; other days keep theirs', () => {
    render(<DayPicker events={['2026-09-28', '2026-10-02']} />)

    expect(dayOf(`${EVENT_DAY}, com compromisso`)).toBeInTheDocument()
    expect(
      dayOf('sexta-feira, 2 de outubro de 2026, com compromisso')
    ).toBeInTheDocument()
    expect(dayOf(TODAY)).toBeInTheDocument()
    expect(
      screen.getAllByRole('button', { name: /com compromisso$/ })
    ).toHaveLength(2)
  })

  it('R003 the dot is the same in the default, today, chosen and chosen-today days, with no hover class', () => {
    const { rerender } = render(
      <DayPicker events={['2026-09-28', '2026-09-30']} value="2026-09-28" />
    )
    const dotOf = (name: string) =>
      dayOf(`${name}, com compromisso`).querySelector('[data-event]')
    const chosen = dotOf(EVENT_DAY)?.className
    const today = dotOf(TODAY)?.className

    rerender(
      <DayPicker events={['2026-09-28', '2026-09-30']} value="2026-09-30" />
    )
    const plain = dotOf(EVENT_DAY)?.className
    const chosenToday = dotOf(TODAY)?.className

    expect(plain).toBe('size-1 rounded-full bg-accent-solid')
    expect([chosen, today, chosenToday]).toEqual([plain, plain, plain])
    expect(plain).not.toMatch(/hover:/)
  })

  it('R003 without events, or with days outside the week, there is no dot and no suffix', () => {
    const { container, rerender } = render(<DayPicker />)

    expect(container.querySelector('[data-event]')).toBeNull()
    expect(
      screen.queryAllByRole('button', { name: /com compromisso/ })
    ).toEqual([])

    rerender(<DayPicker events={['2026-12-25', '2026-02-31', 'amanhã']} />)
    expect(container.querySelector('[data-event]')).toBeNull()
    expect(
      screen.queryAllByRole('button', { name: /com compromisso/ })
    ).toEqual([])
  })

  it('R003 the row aligns days to the top, so only the event day grows to 72px', () => {
    render(<DayPicker events={['2026-09-28']} />)

    expect(dayOf(TODAY).parentElement).toHaveClass('flex', 'items-start')
    expect(dayOf(TODAY).children).toHaveLength(2)
  })

  it('R003 the WithEvents story passes events inside the week it shows', () => {
    const story = stories.WithEvents
    const week = story.args?.week ?? ''
    const events = story.args?.events ?? []
    const source = fs.readFileSync(
      path.join(__dirname, 'DayPicker.stories.tsx'),
      'utf8'
    )

    expect(week).toBe('2026-11-18')
    expect(events.length).toBeGreaterThan(0)
    events.forEach(event => {
      expect(event >= '2026-11-15' && event <= '2026-11-21').toBe(true)
    })
    expect(source).not.toContain('waits for a re-audit')
  })
})

describe('DayPicker stories', () => {
  const source = fs.readFileSync(
    path.join(__dirname, 'DayPicker.stories.tsx'),
    'utf8'
  )

  it('M186 stories for 7 and 5 days, header, chosen and the week use case, linked to 14243-741', () => {
    expect(stories.default.parameters.design.url).toContain('node-id=14243-741')
    expect(stories.default.title).toBe('molecules/DayPicker')
    expect(Object.keys(stories)).toEqual(
      expect.arrayContaining(['SevenDays', 'FiveDays', 'WithHeader', 'Chosen'])
    )
  })

  it('M187 the stories carry no document, e-mail or phone that is not obviously fake', () => {
    expect(source.match(/\d{3}\.\d{3}\.\d{3}-\d{2}/g) ?? []).toEqual([])
    expect(source.match(/[\w.]+@[\w.]+\.\w+/g) ?? []).toEqual([])
  })
})

describe('DayPicker — a value set from outside', () => {
  it('shows the week of the new day, and the arrows still move from it', async () => {
    const user = setup()
    const { rerender } = render(<DayPicker header value="2026-09-30" />)

    rerender(<DayPicker header value="2026-11-11" />)
    expect(
      screen.getByRole('button', {
        name: 'quarta-feira, 11 de novembro de 2026'
      })
    ).toHaveAttribute('aria-pressed', 'true')

    await user.click(screen.getByRole('button', { name: 'Próxima semana' }))
    expect(
      screen.getByRole('button', {
        name: 'quarta-feira, 18 de novembro de 2026'
      })
    ).toBeInTheDocument()
  })
})
