import fs from 'node:fs'
import path from 'node:path'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PhotoZoom } from './PhotoZoom'
import * as stories from './PhotoZoom.stories'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the real DOM semantics, not computed styles.
const NAME = 'Pessoa Exemplo'
const zoomButton = () =>
  screen.getByRole('button', { name: `Ampliar foto de ${NAME}` })
const openZoom = async () => {
  await userEvent.click(zoomButton())
  await act(async () => {
    await new Promise(resolve => setTimeout(resolve, 0))
  })
  return screen.getByRole('dialog', { name: NAME })
}

describe('PhotoZoom', () => {
  it('M185 resolves from @church/ui/molecules/PhotoZoom', async () => {
    const exported: Record<string, unknown> =
      await import('@church/ui/molecules/PhotoZoom')

    expect(exported.PhotoZoom).toBe(PhotoZoom)
  })

  it('M174 with src: the 80px Avatar and the 24px zoom circle named "Ampliar foto de name"', () => {
    render(<PhotoZoom name={NAME} src="/fake/foto.png" />)
    const button = zoomButton()
    const badge = within(button).getByText('search').parentElement

    expect(button.querySelector('.size-20')).not.toBeNull()
    expect(button.querySelector('img')).not.toBeNull()
    expect(badge).toHaveClass(
      'size-6',
      'rounded-full',
      'bg-action-primary',
      'border-2',
      'border-surface',
      'text-on-primary',
      'right-0',
      'bottom-0'
    )
    expect(within(button).getByText('search')).toHaveClass('text-icon-16!')
  })

  it('M174 without src only the Avatar shows, with no button', () => {
    render(<PhotoZoom name={NAME} />)

    expect(screen.getByRole('img', { name: NAME })).toHaveClass('size-20')
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('M175 opening shows the scrim and a 16px-padded framed photo with the f3 name and "Fechar"', async () => {
    render(<PhotoZoom name={NAME} src="/fake/foto.png" />)
    const dialog = await openZoom()
    const title = within(dialog).getByRole('heading', { name: NAME })
    const photo = within(dialog).getByRole('img', { name: `Foto de ${NAME}` })

    expect(dialog.previousElementSibling).toHaveClass('bg-scrim')
    expect(dialog).toHaveClass(
      'p-4',
      'gap-2',
      'rounded-2xl',
      'bg-surface',
      'shadow-elevation-deep-high-bottom'
    )
    expect(title).toHaveClass('text-size-50', 'font-medium', 'text-primary')
    expect(within(dialog).getByRole('button', { name: 'Fechar' })).toHaveClass(
      'size-10',
      'bg-transparent'
    )
    expect(photo).toHaveClass(
      'object-contain',
      'max-w-160',
      'max-h-120',
      'rounded-xl'
    )
  })

  it.each(['Escape', 'Fechar', 'scrim'] as const)(
    'M176 %s closes the dialog and focus returns to the avatar',
    async how => {
      render(<PhotoZoom name={NAME} src="/fake/foto.png" />)
      const dialog = await openZoom()

      expect(dialog).toHaveAttribute('aria-modal', 'true')
      expect(dialog.parentElement).toHaveClass('fixed', 'z-50')
      expect(dialog.contains(document.activeElement)).toBe(true)

      if (how === 'Escape') await userEvent.keyboard('{Escape}')
      else if (how === 'Fechar')
        await userEvent.click(within(dialog).getByRole('button', { name: how }))
      else if (dialog.previousElementSibling)
        fireEvent.click(dialog.previousElementSibling)

      expect(screen.queryByRole('dialog')).toBeNull()
      expect(zoomButton()).toHaveFocus()
    }
  )

  it('M196 a photo that fails to load falls back to the initials and drops the zoom button', () => {
    render(<PhotoZoom name={NAME} src="/fake/quebrada.png" />)
    const photo = zoomButton().querySelector('img')

    if (photo) fireEvent.error(photo)

    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByRole('img', { name: NAME })).toHaveTextContent('PE')
  })
})

describe('PhotoZoom stories', () => {
  const source = fs.readFileSync(
    path.join(__dirname, 'PhotoZoom.stories.tsx'),
    'utf8'
  )

  it('M186 stories with photo, without photo and a broken photo, linked to 14254-973', () => {
    expect(stories.default.parameters.design.url).toContain('node-id=14254-973')
    expect(stories.default.title).toBe('molecules/PhotoZoom')
    expect(Object.keys(stories)).toEqual(
      expect.arrayContaining(['WithPhoto', 'WithoutPhoto', 'BrokenPhoto'])
    )
  })

  it('M187 the stories use the fake "Pessoa Exemplo" and no document, e-mail or phone', () => {
    expect(source).toContain("'Pessoa Exemplo'")
    expect(source.match(/\d{3}\.\d{3}\.\d{3}-\d{2}/g) ?? []).toEqual([])
    expect(source.match(/[\w.]+@[\w.]+\.\w+/g) ?? []).toEqual([])
  })
})

describe('PhotoZoom (figma re-audit)', () => {
  it('R012 the 24px badge draws its 2px bg/surface stroke inside (Figma 14254:1002), not as an outer ring', () => {
    render(<PhotoZoom name={NAME} src="/fake/foto.png" />)
    const badge = within(zoomButton()).getByText('search').parentElement

    expect(badge).toHaveClass('size-6', 'border-2', 'border-surface')
    expect(badge).not.toHaveClass('ring-2')
    expect(badge).not.toHaveClass('ring-surface')
  })
})
