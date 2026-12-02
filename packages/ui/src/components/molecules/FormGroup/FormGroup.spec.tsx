import fs from 'node:fs'
import path from 'node:path'
import { render, screen } from '@testing-library/react'
import { FormGroup } from './FormGroup'
import * as stories from './FormGroup.stories'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the real DOM semantics, not computed styles.
const groupOf = () => screen.getByRole('group', { name: 'Endereço' })

describe('FormGroup', () => {
  it('M185 resolves from @church/ui/molecules/FormGroup', async () => {
    const exported: Record<string, unknown> =
      await import('@church/ui/molecules/FormGroup')

    expect(exported.FormGroup).toBe(FormGroup)
  })

  it('M116 f1 title 16px above the fields: two 16px-gap columns in Painel desktop, one in mobile and App', () => {
    render(
      <FormGroup title="Endereço">
        <input aria-label="Rua" />
        <input aria-label="Cidade" />
      </FormGroup>
    )
    const title = screen.getByText('Endereço')
    const fields = screen.getByRole('textbox', { name: 'Rua' }).parentElement

    expect(title).toHaveClass('text-size-100', 'font-medium', 'text-primary')
    expect(groupOf()).toHaveClass('flex-col', 'gap-4')
    expect(fields).toHaveClass(
      'grid',
      'grid-cols-1',
      'gap-4',
      'panel:not-in-data-[viewport=mobile]:not-in-data-[platform=app]:grid-cols-2',
      'in-data-[viewport=desktop]:not-in-data-[platform=app]:grid-cols-2'
    )
    expect(fields).not.toHaveClass('grid-cols-2')
  })

  it('M117 the group is role="group" labelled by its title', () => {
    render(
      <FormGroup title="Endereço">
        <input aria-label="Rua" />
      </FormGroup>
    )

    expect(groupOf()).toHaveAttribute(
      'aria-labelledby',
      screen.getByText('Endereço').id
    )
  })

  it('M203 a single field takes only the first column (no column span)', () => {
    render(
      <FormGroup title="Endereço">
        <input aria-label="Rua" />
      </FormGroup>
    )
    const field = screen.getByRole('textbox', { name: 'Rua' })

    expect(field.parentElement?.children).toHaveLength(1)
    expect(field.className).not.toMatch(/col-span/)
  })
})

describe('FormGroup stories', () => {
  const source = fs.readFileSync(
    path.join(__dirname, 'FormGroup.stories.tsx'),
    'utf8'
  )

  it('M186 stories for Desktop, Mobile, App and a single field, linked to 14251-1243', () => {
    expect(stories.default.parameters.design.url).toContain(
      'node-id=14251-1243'
    )
    expect(stories.default.title).toBe('molecules/FormGroup')
    expect(Object.keys(stories)).toEqual(
      expect.arrayContaining(['Desktop', 'Mobile', 'App', 'SingleField'])
    )
  })

  it('M187 the stories carry no document, e-mail or phone that is not obviously fake', () => {
    const documents = source.match(/\d{3}\.\d{3}\.\d{3}-\d{2}/g) ?? []
    const emails = source.match(/[\w.]+@[\w.]+\.\w+/g) ?? []
    const phones = source.match(/\(\d{2}\) ?\d{4,5}-\d{4}/g) ?? []

    expect(documents.filter(value => value !== '000.000.000-00')).toEqual([])
    expect(emails.filter(value => !value.endsWith('@exemplo.com'))).toEqual([])
    expect(phones.filter(value => value !== '(00) 00000-0000')).toEqual([])
  })
})
