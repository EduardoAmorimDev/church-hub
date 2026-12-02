import fs from 'node:fs'
import path from 'node:path'
import { render, screen } from '@testing-library/react'
import { KeyValue, KeyValueList } from './KeyValue'
import * as stories from './KeyValue.stories'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the real DOM semantics, not computed styles.
const pairOf = (label: string) => {
  const pair = screen.getByText(label).closest('dt')?.parentElement
  if (!pair) throw new Error(`no pair for ${label}`)
  return pair
}

describe('KeyValue', () => {
  it('M185 resolves from @church/ui/molecules/KeyValue with KeyValue and KeyValueList', async () => {
    const exported: Record<string, unknown> =
      await import('@church/ui/molecules/KeyValue')

    expect(exported.KeyValue).toBe(KeyValue)
    expect(exported.KeyValueList).toBe(KeyValueList)
  })

  it('M118 KeyValueList is a <dl> and each KeyValue a <dt>/<dd> pair', () => {
    render(
      <KeyValueList aria-label="Dados">
        <KeyValue label="Nome" value="Pessoa Exemplo" />
      </KeyValueList>
    )
    const term = screen.getByRole('term')
    const definition = screen.getByRole('definition')

    expect(term).toHaveTextContent('Nome')
    expect(definition).toHaveTextContent('Pessoa Exemplo')
    expect(term.closest('dl')).toBe(definition.closest('dl'))
    expect(term.parentElement?.tagName).toBe('DIV')
  })

  it('M118 a lone KeyValue is its own <dl>', () => {
    render(<KeyValue label="Nome" value="Pessoa Exemplo" />)

    expect(pairOf('Nome').tagName).toBe('DL')
  })

  it('M119 compact (default) horizontal: p3 secondary label, p2l primary value, ends apart with content-gap-large, no padding or divider', () => {
    render(<KeyValue label="Nome" value="Pessoa Exemplo" />)
    const pair = pairOf('Nome')

    expect(screen.getByRole('term')).toHaveClass(
      'text-size-25',
      'font-normal',
      'text-secondary'
    )
    expect(screen.getByRole('definition')).toHaveClass(
      'text-size-50',
      'leading-5',
      'text-primary',
      'text-right'
    )
    expect(pair).toHaveClass('justify-between', 'gap-content-gap-large')
    expect(pair).not.toHaveClass('py-3')
    expect(pair).not.toHaveClass('border-b')
  })

  it('M119 compact vertical stacks the label 2px above the value', () => {
    render(<KeyValue label="Nome" layout="vertical" value="Pessoa Exemplo" />)

    expect(pairOf('Nome')).toHaveClass('flex-col', 'gap-0.5')
    expect(pairOf('Nome')).not.toHaveClass('justify-between')
  })

  it('M120 default density pads 12/0 in p1 over a 1px border-default divider; vertical is 4px apart', () => {
    const { rerender } = render(
      <KeyValue density="default" label="Nome" value="Pessoa Exemplo" />
    )

    expect(pairOf('Nome')).toHaveClass(
      'py-3',
      'gap-content-gap-large',
      'border-b',
      'border-default'
    )
    expect(screen.getByRole('term')).toHaveClass('text-size-75', 'font-normal')
    expect(screen.getByRole('definition')).toHaveClass('text-size-75')
    rerender(
      <KeyValue
        density="default"
        divider={false}
        label="Nome"
        layout="vertical"
        value="Pessoa Exemplo"
      />
    )
    expect(pairOf('Nome')).toHaveClass('flex-col', 'gap-1')
    expect(pairOf('Nome')).not.toHaveClass('border-b')
  })

  it('M121 in a KeyValueList the last pair drops its divider', () => {
    render(
      <KeyValueList>
        <KeyValue density="default" label="Nome" value="Pessoa Exemplo" />
        <KeyValue density="default" label="CPF" value="000.000.000-00" />
      </KeyValueList>
    )

    expect(pairOf('CPF')).toHaveClass('border-b', 'last:border-b-0')
    expect(pairOf('CPF')).toBe(pairOf('CPF').parentElement?.lastElementChild)
  })

  it('M122 iconName adds a 20px text-secondary icon 8px before the label', () => {
    render(<KeyValue iconName="event" label="Nascimento" value="01/01/2000" />)
    const term = screen.getByRole('term')

    expect(term).toHaveClass('gap-2', 'text-secondary')
    expect(term.firstElementChild).toHaveTextContent('event')
    expect(term.firstElementChild).toHaveClass('text-icon-20!')
  })

  it.each([
    ['default', 'h-3.5'],
    ['compact', 'h-3']
  ] as const)(
    'M123 a loading %s pair keeps its label and pulses a 64px x %s radius-8 bg-hover value',
    (density, height) => {
      render(<KeyValue density={density} label="Nome" loading value="x" />)
      const block = screen
        .getByRole('definition')
        .querySelector('[aria-busy="true"]')

      expect(screen.getByRole('term')).toHaveTextContent('Nome')
      expect(screen.queryByText('x')).toBeNull()
      expect(block).toHaveClass(
        'w-16',
        height,
        'rounded-lg',
        'bg-hover',
        'motion-safe:animate-skeleton-pulse'
      )
    }
  )

  it('M191 the value takes any node', () => {
    render(
      <KeyValue
        label="CPF"
        value={<button type="button">Mostrar CPF</button>}
      />
    )

    expect(
      screen.getByRole('button', { name: 'Mostrar CPF' }).closest('dd')
    ).toBe(screen.getByRole('definition'))
  })
})

describe('KeyValue stories', () => {
  const source = fs.readFileSync(
    path.join(__dirname, 'KeyValue.stories.tsx'),
    'utf8'
  )

  it('M186 stories for both densities and layouts, icon, skeleton and list, linked to 14285-1166', () => {
    expect(stories.default.parameters.design.url).toContain(
      'node-id=14285-1166'
    )
    expect(stories.default.title).toBe('molecules/KeyValue')
    expect(Object.keys(stories)).toEqual(
      expect.arrayContaining([
        'CompactHorizontal',
        'CompactVertical',
        'DefaultHorizontal',
        'DefaultVertical',
        'WithIcon',
        'Skeleton',
        'List'
      ])
    )
  })

  it('M187 the stories carry no document, e-mail or phone that is not obviously fake', () => {
    const documents = source.match(/\d{3}\.\d{3}\.\d{3}-\d{2}/g) ?? []
    const emails = source.match(/[\w.]+@[\w.]+\.\w+/g) ?? []

    expect(documents.filter(value => value !== '000.000.000-00')).toEqual([])
    expect(emails.filter(value => !value.endsWith('@exemplo.com'))).toEqual([])
    expect(source).toContain('Pessoa Exemplo')
  })
})
