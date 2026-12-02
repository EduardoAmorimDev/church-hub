import fs from 'node:fs'
import path from 'node:path'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { COPIED_MS, ValueAction } from './ValueAction'
import * as stories from './ValueAction.stories'

// why: jsdom loads no Tailwind CSS and has no clipboard, so these specs
// assert the classes requested and stub `navigator.clipboard.writeText`.
const writeText = jest.fn<Promise<void>, [string]>()

beforeEach(() => {
  writeText.mockReset()
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText }
  })
})

afterEach(() => jest.useRealTimers())

const copyButton = () => screen.getByRole('button', { name: 'Copiar CPF' })
const clickCopy = async () => {
  await act(async () => {
    fireEvent.click(copyButton())
  })
}

describe('ValueAction', () => {
  it('M185 resolves from @church/ui/molecules/ValueAction', async () => {
    const exported: Record<string, unknown> =
      await import('@church/ui/molecules/ValueAction')

    expect(exported.ValueAction).toBe(ValueAction)
  })

  it('M161 the p2 value with 40px transparent buttons 4px away, 16px icons in text-action; mask and copy on by default', () => {
    render(<ValueAction label="CPF" value="000.000.000-00" />)
    const buttons = screen.getAllByRole('button')

    expect(screen.getByText('••••••')).toHaveClass(
      'text-size-50',
      'font-normal',
      'text-primary'
    )
    expect(screen.getByText('••••••').parentElement).toHaveClass('gap-1')
    expect(buttons).toHaveLength(2)
    buttons.forEach(button => {
      expect(button).toHaveClass('size-10', 'bg-transparent', 'text-action')
      expect(button.firstElementChild).toHaveClass('text-icon-16!')
    })
  })

  it('M162 a masked value starts hidden behind "Mostrar"; unmasked it shows the value and "Ocultar", with aria-pressed', async () => {
    render(
      <ValueAction label="CPF" maskedValue="•••-••" value="000.000.000-00" />
    )
    const toggle = screen.getByRole('button', { name: 'Mostrar CPF' })

    expect(screen.getByText('•••-••')).toBeInTheDocument()
    expect(screen.queryByText('000.000.000-00')).toBeNull()
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    expect(within(toggle).getByText('visibility')).toBeInTheDocument()

    await userEvent.click(toggle)

    expect(screen.getByText('000.000.000-00')).toBeInTheDocument()
    expect(toggle).toHaveAccessibleName('Ocultar CPF')
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
    expect(within(toggle).getByText('visibility_off')).toBeInTheDocument()
  })

  it('M163 a resolved copy shows the text-positive check for 2000ms from the last copy and calls onCopy', async () => {
    jest.useFakeTimers()
    writeText.mockResolvedValue(undefined)
    const onCopy = jest.fn()
    render(<ValueAction label="CPF" onCopy={onCopy} value="000.000.000-00" />)

    await clickCopy()

    expect(writeText).toHaveBeenCalledWith('000.000.000-00')
    expect(onCopy).toHaveBeenCalledTimes(1)
    expect(within(copyButton()).getByText('check')).toHaveClass('text-positive')

    act(() => jest.advanceTimersByTime(COPIED_MS - 500))
    await clickCopy()
    act(() => jest.advanceTimersByTime(COPIED_MS - 1))
    expect(within(copyButton()).getByText('check')).toBeInTheDocument()

    act(() => jest.advanceTimersByTime(1))
    expect(within(copyButton()).getByText('content_copy')).toBeInTheDocument()
    expect(COPIED_MS).toBe(2000)
  })

  it('M163 a rejected copy keeps content_copy, skips onCopy and calls onCopyError', async () => {
    const failure = new Error('negado')
    writeText.mockRejectedValue(failure)
    const onCopy = jest.fn()
    const onCopyError = jest.fn()
    render(
      <ValueAction
        label="CPF"
        onCopy={onCopy}
        onCopyError={onCopyError}
        value="000.000.000-00"
      />
    )

    await clickCopy()

    expect(onCopyError).toHaveBeenCalledWith(failure)
    expect(onCopy).not.toHaveBeenCalled()
    expect(within(copyButton()).getByText('content_copy')).not.toHaveClass(
      'text-positive'
    )
  })

  it('M164 loading swaps the value for a 103x10 pulsing block, drops the buttons and keeps 40px', () => {
    const { container } = render(
      <ValueAction label="CPF" loading value="000.000.000-00" />
    )
    const root = container.firstElementChild

    expect(root).toHaveClass('h-10')
    expect(root).toHaveAttribute('aria-busy', 'true')
    expect(root?.firstElementChild).toHaveClass(
      'w-25.75',
      'h-2.5',
      'rounded-lg',
      'bg-hover',
      'motion-safe:animate-skeleton-pulse'
    )
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.queryByText('••••••')).toBeNull()
  })

  it('M198 mask={false} and copy={false} show only the value', () => {
    render(
      <ValueAction
        copy={false}
        label="CPF"
        mask={false}
        value="000.000.000-00"
      />
    )

    expect(screen.getByText('000.000.000-00')).toBeInTheDocument()
    expect(screen.queryByRole('button')).toBeNull()
  })
})

describe('ValueAction stories', () => {
  const source = fs.readFileSync(
    path.join(__dirname, 'ValueAction.stories.tsx'),
    'utf8'
  )

  it('M186 stories for masked, copy only, mask only, value only and skeleton, linked to 14250-205', () => {
    expect(stories.default.parameters.design.url).toContain('node-id=14250-205')
    expect(stories.default.title).toBe('molecules/ValueAction')
    expect(Object.keys(stories)).toEqual(
      expect.arrayContaining([
        'Masked',
        'CopyOnly',
        'MaskOnly',
        'ValueOnly',
        'Skeleton'
      ])
    )
  })

  it('M187 the only document in the stories is the fake 000.000.000-00, and no e-mail or phone', () => {
    const documents = source.match(/\d{3}\.\d{3}\.\d{3}-\d{2}/g) ?? []

    expect(documents.length).toBeGreaterThan(0)
    expect(new Set(documents)).toEqual(new Set(['000.000.000-00']))
    expect(source.match(/[\w.]+@[\w.]+\.\w+/g) ?? []).toEqual([])
  })
})
