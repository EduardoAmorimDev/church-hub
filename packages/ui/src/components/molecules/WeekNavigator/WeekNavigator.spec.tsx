import fs from 'node:fs'
import path from 'node:path'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { WeekNavigator } from './WeekNavigator'
import * as stories from './WeekNavigator.stories'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the real DOM semantics, not computed styles.
const LABEL = 'Semana de 28/09 a 04/10'

describe('WeekNavigator', () => {
  it('M185 resolves from @church/ui/molecules/WeekNavigator', async () => {
    const exported: Record<string, unknown> =
      await import('@church/ui/molecules/WeekNavigator')

    expect(exported.WeekNavigator).toBe(WeekNavigator)
  })

  it('M177 ghost small arrows around the f3 label centred in 184px, 8px apart', async () => {
    const onPrevious = jest.fn()
    render(<WeekNavigator label={LABEL} onPrevious={onPrevious} />)
    const previous = screen.getByRole('button', { name: 'Semana anterior' })
    const next = screen.getByRole('button', { name: 'Próxima semana' })
    const label = screen.getByText(LABEL)

    expect(previous).toHaveClass('size-10', 'bg-subtle', 'text-action')
    expect(next).toHaveClass('size-10', 'bg-subtle')
    expect(label).toHaveClass(
      'text-size-50',
      'font-medium',
      'text-primary',
      'text-center',
      'w-46'
    )
    expect(label.parentElement).toHaveClass('gap-2')
    expect(previous.nextElementSibling).toBe(label)
    expect(label.nextElementSibling).toBe(next)
    await userEvent.click(previous)
    expect(onPrevious).toHaveBeenCalledTimes(1)
  })

  it('M178 the current week (default) disables the next arrow and shows no "Esta semana"', () => {
    render(<WeekNavigator label={LABEL} />)

    expect(
      screen.getByRole('button', { name: 'Próxima semana' })
    ).toBeDisabled()
    expect(screen.queryByRole('button', { name: 'Esta semana' })).toBeNull()
  })

  it('M178 a past week enables next and adds a transparent small "Esta semana" that calls onCurrentWeek', async () => {
    const onNext = jest.fn()
    const onCurrentWeek = jest.fn()
    render(
      <WeekNavigator
        current={false}
        label={LABEL}
        onCurrentWeek={onCurrentWeek}
        onNext={onNext}
      />
    )
    const next = screen.getByRole('button', { name: 'Próxima semana' })
    const thisWeek = screen.getByRole('button', { name: 'Esta semana' })

    expect(next).toBeEnabled()
    expect(next.nextElementSibling).toBe(thisWeek)
    expect(thisWeek).toHaveClass('h-10', 'bg-transparent', 'text-action')
    await userEvent.click(next)
    await userEvent.click(thisWeek)
    expect(onNext).toHaveBeenCalledTimes(1)
    expect(onCurrentWeek).toHaveBeenCalledTimes(1)
  })

  it('M179 the label is a polite live region updated when it changes', () => {
    const { rerender } = render(<WeekNavigator label={LABEL} />)
    const label = screen.getByText(LABEL)

    expect(label).toHaveAttribute('aria-live', 'polite')
    rerender(<WeekNavigator label="Semana de 21/09 a 27/09" />)
    expect(label).toHaveTextContent('Semana de 21/09 a 27/09')
  })

  it('M201 the label keeps its fixed 184px with a shorter text, so the arrows stay put', () => {
    render(<WeekNavigator label="Hoje" />)

    expect(screen.getByText('Hoje')).toHaveClass('w-46', 'shrink-0')
    expect(screen.getByText('Hoje')).not.toHaveClass('w-auto')
  })
})

describe('WeekNavigator stories', () => {
  const source = fs.readFileSync(
    path.join(__dirname, 'WeekNavigator.stories.tsx'),
    'utf8'
  )

  it('M186 stories for the current and a past week, linked to 14243-205', () => {
    expect(stories.default.parameters.design.url).toContain('node-id=14243-205')
    expect(stories.default.title).toBe('molecules/WeekNavigator')
    expect(Object.keys(stories)).toEqual(
      expect.arrayContaining(['Current', 'Past'])
    )
  })

  it('M187 the stories carry no document, e-mail or phone', () => {
    expect(source.match(/\d{3}\.\d{3}\.\d{3}-\d{2}/g) ?? []).toEqual([])
    expect(source.match(/[\w.]+@[\w.]+\.\w+/g) ?? []).toEqual([])
  })
})
