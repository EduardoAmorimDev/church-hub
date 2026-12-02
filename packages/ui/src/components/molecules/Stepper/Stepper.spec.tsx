import fs from 'node:fs'
import path from 'node:path'
import { render, screen, within } from '@testing-library/react'
import { Stepper } from './Stepper'
import * as stories from './Stepper.stories'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the real DOM semantics, not computed styles.
const STEPS = ['Dados', 'Endereço', 'Família', 'Revisão']
const statesOf = () =>
  screen
    .getAllByRole('listitem')
    .map(item => item.firstElementChild?.getAttribute('data-state'))

describe('Stepper', () => {
  it('M185 resolves from @church/ui/molecules/Stepper', async () => {
    const exported: Record<string, unknown> =
      await import('@church/ui/molecules/Stepper')

    expect(exported.Stepper).toBe(Stepper)
  })

  it('M141 the f3 summary "Etapa n de total · rótulo" sits 12px above the Steps', () => {
    render(<Stepper current={2} steps={STEPS} />)
    const summary = screen.getByText('Etapa 2 de 4 · Endereço')

    expect(summary).toHaveClass('text-size-50', 'font-medium', 'text-primary')
    expect(summary.parentElement).toHaveClass('flex-col', 'gap-3')
    expect(screen.getAllByRole('listitem')).toHaveLength(4)
  })

  it('M142 the first step has no line before, the last none after; before current done, after upcoming, errorSteps error', () => {
    render(<Stepper current={3} errorSteps={[2]} steps={STEPS} />)
    const items = screen.getAllByRole('listitem')
    const first = items[0]?.querySelector('[data-line="before"]')
    const last = items[3]?.querySelector('[data-line="after"]')
    const middle = items[1]?.querySelector('[data-line="before"]')

    expect(first).toHaveClass('invisible')
    expect(last).toHaveClass('invisible')
    expect(middle).not.toHaveClass('invisible')
    expect(statesOf()).toEqual(['done', 'error', 'current', 'upcoming'])
  })

  it('M143 the steps are an ordered list and the current one is aria-current="step"', () => {
    render(<Stepper current={2} steps={STEPS} />)
    const list = screen.getByRole('list')
    const current = within(list)
      .getAllByRole('listitem')
      .filter(item => item.getAttribute('aria-current') === 'step')

    expect(list.tagName).toBe('OL')
    expect(current).toHaveLength(1)
    expect(current[0]).toHaveTextContent('Endereço')
  })

  it.each([
    [0, 1, 'Etapa 1 de 4 · Dados'],
    [9, 4, 'Etapa 4 de 4 · Revisão']
  ])('M192 current=%s is clamped to %s', (current, expected, summary) => {
    render(<Stepper current={current} steps={STEPS} />)

    expect(screen.getByText(summary)).toBeInTheDocument()
    expect(statesOf()[expected - 1]).toBe('current')
  })

  it('M204 summary={false} hides the summary and the current step keeps aria-current', () => {
    render(<Stepper current={3} steps={STEPS} summary={false} />)

    expect(screen.queryByText(/^Etapa \d/)).toBeNull()
    expect(
      screen
        .getAllByRole('listitem')
        .find(item => item.getAttribute('aria-current') === 'step')
    ).toHaveTextContent('Família')
  })
})

describe('Stepper stories', () => {
  const source = fs.readFileSync(
    path.join(__dirname, 'Stepper.stories.tsx'),
    'utf8'
  )

  it('M186 stories for both sizes, error, no summary and 2 and 6 steps, linked to 14357-205', () => {
    expect(stories.default.parameters.design.url).toContain('node-id=14357-205')
    expect(stories.default.title).toBe('molecules/Stepper')
    expect(Object.keys(stories)).toEqual(
      expect.arrayContaining([
        'Default',
        'Small',
        'WithErrorStep',
        'WithoutSummary',
        'TwoSteps',
        'SixSteps'
      ])
    )
  })

  it('M187 the stories carry no document, e-mail or phone', () => {
    expect(source.match(/\d{3}\.\d{3}\.\d{3}-\d{2}/g) ?? []).toEqual([])
    expect(source.match(/[\w.]+@[\w.]+\.\w+/g) ?? []).toEqual([])
  })
})
