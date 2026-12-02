import fs from 'node:fs'
import path from 'node:path'
import { render, screen } from '@testing-library/react'
import { Icon } from '@church/ui/atoms/Icon'
import { IconButton } from '@church/ui/atoms/IconButton'
import { TopBar } from './TopBar'
import * as stories from './TopBar.stories'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the real DOM semantics, not computed styles.
const back = (
  <IconButton aria-label="Voltar" color="neutral" variant="transparent">
    <Icon name="arrow_back" />
  </IconButton>
)
const slotOf = (side: 'leading' | 'trailing') =>
  screen.getByRole('banner').querySelector(`[data-slot="${side}"]`)

describe('TopBar', () => {
  it('M185 resolves from @church/ui/molecules/TopBar', async () => {
    const exported: Record<string, unknown> =
      await import('@church/ui/molecules/TopBar')

    expect(exported.TopBar).toBe(TopBar)
  })

  it('M180 a 56px header padded 0/2 with a 4px gap on bg-page: leading, title and trailing', () => {
    render(
      <TopBar
        leading={back}
        title="Tela"
        trailing={
          <IconButton aria-label="Buscar" color="neutral" variant="transparent">
            <Icon name="search" />
          </IconButton>
        }
      />
    )
    const header = screen.getByRole('banner')

    expect(header.tagName).toBe('HEADER')
    expect(header).toHaveClass('h-14', 'px-0.5', 'gap-1', 'bg-page')
    expect(screen.getByRole('button', { name: 'Voltar' })).toHaveClass(
      'size-12'
    )
    expect(slotOf('leading')).toContainElement(
      screen.getByRole('button', { name: 'Voltar' })
    )
    expect(slotOf('trailing')).toContainElement(
      screen.getByRole('button', { name: 'Buscar' })
    )
  })

  it('M181 the title is an h4 <h1> and the subtitle p3; center (default) centres, left aligns left', () => {
    const { rerender } = render(<TopBar subtitle="Detalhe" title="Tela" />)
    const title = screen.getByRole('heading', { level: 1, name: 'Tela' })

    expect(title).toHaveClass('text-size-75', 'font-semibold', 'text-primary')
    expect(screen.getByText('Detalhe')).toHaveClass(
      'text-size-25',
      'font-normal',
      'text-secondary'
    )
    expect(title.parentElement).toHaveClass('items-center', 'text-center')

    rerender(<TopBar align="left" title="Tela" />)

    expect(screen.getByRole('heading', { level: 1 }).parentElement).toHaveClass(
      'items-start',
      'text-left'
    )
    expect(
      screen.getByRole('heading', { level: 1 }).parentElement
    ).not.toHaveClass('text-center')
  })

  it('M182 scrolled adds a 1px border-default bottom border', () => {
    const { rerender } = render(<TopBar title="Tela" />)

    expect(screen.getByRole('banner')).not.toHaveClass('border-b')
    rerender(<TopBar scrolled title="Tela" />)
    expect(screen.getByRole('banner')).toHaveClass('border-b', 'border-default')
  })

  it('M202 both slots keep the same 96px share, also without leading, so a centred title stays centred', () => {
    render(<TopBar title="Tela" />)

    expect(slotOf('leading')).toBeEmptyDOMElement()
    for (const side of ['leading', 'trailing'] as const)
      expect(slotOf(side)).toHaveClass('min-w-24', 'flex-1', 'basis-0')
  })
})

describe('TopBar stories', () => {
  const source = fs.readFileSync(
    path.join(__dirname, 'TopBar.stories.tsx'),
    'utf8'
  )

  it('M186 stories for center, left, subtitle, scrolled and without leading, linked to 14248-618', () => {
    expect(stories.default.parameters.design.url).toContain('node-id=14248-618')
    expect(stories.default.title).toBe('molecules/TopBar')
    expect(Object.keys(stories)).toEqual(
      expect.arrayContaining([
        'Center',
        'Left',
        'WithSubtitle',
        'Scrolled',
        'WithoutLeading'
      ])
    )
  })

  it('M187 the stories carry no document, e-mail or phone', () => {
    expect(source.match(/\d{3}\.\d{3}\.\d{3}-\d{2}/g) ?? []).toEqual([])
    expect(source.match(/[\w.]+@[\w.]+\.\w+/g) ?? []).toEqual([])
  })
})
