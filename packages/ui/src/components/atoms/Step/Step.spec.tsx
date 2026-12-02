import fs from 'node:fs'
import path from 'node:path'
import { render, screen } from '@testing-library/react'
import { Step, StepState } from './Step'
import * as stories from './Step.stories'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the real DOM semantics, not computed styles.
const partsOf = (state: StepState, size?: 'medium' | 'small') => {
  const { container } = render(
    <Step label="Dados" number={2} size={size} state={state} />
  )
  const root = container.firstElementChild
  const before = root?.querySelector('[data-line="before"]')
  const after = root?.querySelector('[data-line="after"]')
  const marker = before?.nextElementSibling
  return { after, before, label: screen.getByText('Dados'), marker, root }
}

describe('Step', () => {
  it('M185 resolves from @church/ui/atoms/Step', async () => {
    const exported: Record<string, unknown> =
      await import('@church/ui/atoms/Step')

    expect(exported.Step).toBe(Step)
  })

  it('M135 medium (default): a 40px marker between 2px lines, the f3 label 6px below', () => {
    const { after, before, label, marker, root } = partsOf('upcoming')

    expect(root).toHaveClass('flex-col', 'gap-1.5')
    expect(before).toHaveClass('flex-1', 'border-t-2')
    expect(after).toHaveClass('flex-1', 'border-t-2')
    expect(marker).toHaveClass('size-10', 'rounded-full')
    expect(marker).not.toHaveClass('size-8')
    expect(label).toHaveClass('text-size-50', 'font-medium')
  })

  it('M135 small: a 32px marker and an f4 label', () => {
    const { label, marker } = partsOf('upcoming', 'small')

    expect(marker).toHaveClass('size-8', 'text-size-25')
    expect(label).toHaveClass('text-size-25', 'font-medium')
  })

  it.each([
    ['medium', 'text-icon-18!'],
    ['small', 'text-icon-14!']
  ] as const)(
    'M136 done (%s): filled action-primary marker with a 1.5px edge and a %s on-primary check; both lines primary; label secondary',
    (size, iconSize) => {
      const { after, before, label, marker } = partsOf('done', size)

      expect(marker).toHaveClass(
        'bg-action-primary',
        'border-1.5',
        'border-action-primary',
        'text-on-primary'
      )
      expect(marker?.firstElementChild).toHaveTextContent('check')
      expect(marker?.firstElementChild).toHaveClass(iconSize)
      expect(before).toHaveClass('border-action-primary')
      expect(after).toHaveClass('border-action-primary')
      expect(label).toHaveClass('text-secondary')
    }
  )

  it('M137 current: surface marker with a 2px action-primary edge, f3 number and label in text-primary, line after border-control', () => {
    const { after, before, label, marker } = partsOf('current')

    expect(marker).toHaveClass(
      'bg-surface',
      'border-2',
      'border-action-primary',
      'text-primary',
      'text-size-50'
    )
    expect(marker).toHaveTextContent('2')
    expect(label).toHaveClass('text-primary')
    expect(before).toHaveClass('border-action-primary')
    expect(after).toHaveClass('border-control')
  })

  it('M138 upcoming: surface marker with a 1.5px border-control edge; number, label and lines secondary/control', () => {
    const { after, before, label, marker } = partsOf('upcoming')

    expect(marker).toHaveClass(
      'bg-surface',
      'border-1.5',
      'border-control',
      'text-secondary'
    )
    expect(label).toHaveClass('text-secondary')
    expect(before).toHaveClass('border-control')
    expect(after).toHaveClass('border-control')
  })

  it('M139 error: danger-subtle marker with a 1.5px danger-solid edge; number and label text-danger', () => {
    const { label, marker } = partsOf('error')

    expect(marker).toHaveClass(
      'bg-danger-subtle',
      'border-1.5',
      'border-danger-solid',
      'text-danger'
    )
    expect(label).toHaveClass('text-danger')
  })

  it('M140 the 1.5px border is the `border-1.5` alias, never an arbitrary value', () => {
    const source = fs.readFileSync(path.join(__dirname, 'Step.tsx'), 'utf8')

    expect(source).toContain('border-1.5')
    expect(source).not.toMatch(/border-\[/)
  })
})

describe('Step stories', () => {
  it('M186 one story per state and the small size, linked to 14357-205', () => {
    expect(stories.default.parameters.design.url).toContain('node-id=14357-205')
    expect(stories.default.title).toBe('atoms/Step')
    expect(Object.keys(stories)).toEqual(
      expect.arrayContaining([
        'Done',
        'Current',
        'Upcoming',
        'WithError',
        'Small'
      ])
    )
  })
})

describe('Step (figma re-audit)', () => {
  it('R009 error: the line before is action-primary (Figma 14357:264); the line after stays border-control', () => {
    const { after, before } = partsOf('error')

    expect(before).toHaveClass('border-action-primary')
    expect(before).not.toHaveClass('border-control')
    expect(after).toHaveClass('border-control')
    expect(after).not.toHaveClass('border-action-primary')
  })
})
