import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Toggle } from './Toggle'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the real DOM state, not computed styles.
const switchOf = () => screen.getByRole('switch')
const thumbOf = () => switchOf().firstElementChild
const rowOf = () => switchOf().parentElement

const deferred = () => {
  let resolve: () => void = () => undefined
  let reject: (reason: Error) => void = () => undefined
  const promise = new Promise<void>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, reject, resolve }
}

describe('Toggle', () => {
  it('labelled switch (C32)', async () => {
    const user = userEvent.setup()
    render(<Toggle label="Lembrete de relatório" />)
    const control = screen.getByRole('switch', {
      name: 'Lembrete de relatório'
    })

    expect(control.tagName).toBe('BUTTON')
    expect(control).toHaveAttribute('type', 'button')
    expect(control).toHaveAttribute('aria-checked', 'false')

    await user.click(screen.getByText('Lembrete de relatório'))
    expect(control).toHaveAttribute('aria-checked', 'true')
  })

  // invariant: criteria 30-37, 42 and 88 of `.tasks/figma-audit-atoms.md`
  // (Figma Toggle 47:346); tags A30-A88 are the checklist proofs.
  it('A30 A36 A88 small size by default (C33)', () => {
    render(<Toggle label="Lembrete" />)

    expect(switchOf()).toHaveClass('w-8', 'h-4.5', 'rounded-full')
    expect(switchOf().className).not.toMatch(/(^|\s)border/)
    expect(thumbOf()).toHaveClass('size-3.5', 'top-0.5', 'left-0.5')
    expect(screen.getByText('Lembrete')).toHaveClass(
      'text-size-50',
      'font-normal'
    )
    expect(rowOf()).toHaveClass('gap-2')
  })

  it.each([
    ['medium', ['w-10', 'h-6'], 'size-5', ['text-size-75', 'font-normal']],
    ['large', ['w-13', 'h-8'], 'size-7', ['text-size-100', 'font-medium']]
  ] as const)(
    'A30 A36 medium and large sizes (C34): %s',
    (size, track, thumb, labelClasses) => {
      render(<Toggle label="Lembrete" size={size} />)

      expect(switchOf()).toHaveClass(...track)
      expect(thumbOf()).toHaveClass(thumb)
      expect(screen.getByText('Lembrete')).toHaveClass(...labelClasses)
    }
  )

  it('A31 off track and thumb', () => {
    render(<Toggle label="Lembrete" />)

    expect(switchOf()).toHaveClass(
      'bg-neutral-alpha/20',
      'hover:bg-subtle-hover',
      'active:bg-selected'
    )
    expect(thumbOf()).toHaveClass(
      'bg-surface',
      'shadow-elevation-low-bottom-24'
    )
  })

  it.each([
    ['small', 'translate-x-3.5'],
    ['medium', 'translate-x-4'],
    ['large', 'translate-x-5']
  ] as const)('A32 A35 on state (C35): %s', (size, shift) => {
    render(<Toggle defaultChecked label="Lembrete" size={size} />)

    expect(switchOf()).toHaveAttribute('aria-checked', 'true')
    expect(switchOf()).toHaveClass(
      'bg-action-primary',
      'not-disabled:hover:bg-action-primary-hover',
      'not-disabled:active:bg-action-primary-pressed'
    )
    expect(switchOf().className).not.toMatch(/neutral-999|neutral-100/)
    expect(thumbOf()).toHaveClass('bg-current', 'text-on-primary', shift)
    expect(thumbOf()).not.toHaveClass('shadow-elevation-low-bottom-24')
    expect(thumbOf()).toBeEmptyDOMElement()
  })

  it('accent on state (C36)', () => {
    render(<Toggle color="accent" defaultChecked label="Lembrete" />)

    expect(switchOf()).toHaveClass(
      'bg-accent-solid',
      'not-disabled:hover:bg-accent-solid-hover'
    )
    expect(thumbOf()).toHaveClass('bg-current', 'text-on-accent')
  })

  it('toggles by click, Space and Enter (C37)', async () => {
    const user = userEvent.setup()
    const onCheckedChange = jest.fn()
    render(<Toggle label="Lembrete" onCheckedChange={onCheckedChange} />)

    await user.click(switchOf())
    expect(onCheckedChange).toHaveBeenLastCalledWith(true)
    expect(switchOf()).toHaveAttribute('aria-checked', 'true')

    await user.keyboard(' ')
    expect(onCheckedChange).toHaveBeenLastCalledWith(false)
    expect(switchOf()).toHaveAttribute('aria-checked', 'false')

    await user.keyboard('{Enter}')
    expect(onCheckedChange).toHaveBeenLastCalledWith(true)
    expect(switchOf()).toHaveAttribute('aria-checked', 'true')
    expect(onCheckedChange).toHaveBeenCalledTimes(3)
  })

  it('controlled only follows the prop (C37)', async () => {
    const user = userEvent.setup()
    const onCheckedChange = jest.fn()
    const { rerender } = render(
      <Toggle
        checked={false}
        label="Lembrete"
        onCheckedChange={onCheckedChange}
      />
    )

    await user.click(switchOf())
    expect(onCheckedChange).toHaveBeenCalledWith(true)
    expect(switchOf()).toHaveAttribute('aria-checked', 'false')

    rerender(
      <Toggle checked label="Lembrete" onCheckedChange={onCheckedChange} />
    )
    expect(switchOf()).toHaveAttribute('aria-checked', 'true')
  })

  it('A34 pressing keeps the thumb size (C38)', () => {
    const { rerender } = render(<Toggle label="Lembrete" />)
    expect(thumbOf()?.className).not.toMatch(/active/)

    rerender(<Toggle checked label="Lembrete" />)
    expect(thumbOf()?.className).not.toMatch(/active/)
  })

  it('description (C39)', () => {
    render(
      <Toggle
        description="Push no domingo às 20h se o relatório não foi enviado."
        label="Lembrete"
      />
    )
    const description = screen.getByText(
      'Push no domingo às 20h se o relatório não foi enviado.'
    )

    expect(description).toHaveClass(
      'text-size-50',
      'font-normal',
      'text-secondary'
    )
    expect(description.parentElement).toHaveClass('gap-0.5')
    expect(switchOf()).toHaveAccessibleDescription(
      'Push no domingo às 20h se o relatório não foi enviado.'
    )
  })

  it('label on the left (C40)', () => {
    render(<Toggle label="Lembrete" labelPosition="left" />)
    const label = screen.getByText('Lembrete')

    expect(rowOf()).toHaveClass('w-full', 'justify-between')
    expect(
      label.compareDocumentPosition(switchOf()) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
  })

  it('state text (C41)', async () => {
    const user = userEvent.setup()
    render(<Toggle label="Lembrete" showStateText />)
    const state = screen.getByText('Desligado')

    expect(state).toHaveAttribute('aria-hidden', 'true')
    expect(state).toHaveClass(
      'text-size-50',
      'font-medium',
      'text-secondary',
      'min-w-16'
    )

    await user.click(switchOf())
    expect(screen.getByText('Ligado')).toBeInTheDocument()
  })

  it.each([
    ['small', 'after:w-11'],
    ['medium', 'after:w-11'],
    ['large', 'after:w-13']
  ] as const)('A37 44px hit area (C42): %s', (size, width) => {
    render(<Toggle label="Lembrete" size={size} />)

    expect(switchOf()).toHaveClass('after:absolute', 'after:h-11', width)
    // invariant: criterion 37 - the row is as tall as the track (Figma
    // Toggle rows are 18/24px); only the track keeps the 44px touch area.
    expect(rowOf()?.className).not.toMatch(/min-h-/)
  })

  it('A33 disabled (C43)', async () => {
    const user = userEvent.setup()
    const onCheckedChange = jest.fn()
    const { rerender } = render(
      <Toggle
        description="Ajuda"
        disabled
        label="Lembrete"
        onCheckedChange={onCheckedChange}
      />
    )

    expect(switchOf()).toBeDisabled()
    expect(switchOf()).toHaveClass('bg-disabled', 'cursor-not-allowed')
    expect(thumbOf()).toHaveClass('bg-surface', 'shadow-none')
    expect(screen.getByText('Lembrete')).toHaveClass('text-disabled')
    expect(screen.getByText('Ajuda')).toHaveClass('text-disabled')

    await user.click(switchOf())
    await user.click(screen.getByText('Lembrete'))
    await user.tab()
    expect(switchOf()).not.toHaveFocus()
    await user.keyboard(' ')
    await user.keyboard('{Enter}')
    expect(onCheckedChange).not.toHaveBeenCalled()

    rerender(<Toggle checked disabled label="Lembrete" />)
    expect(switchOf()).toHaveClass('bg-disabled')
    expect(switchOf()).not.toHaveClass('bg-action-primary')
    expect(thumbOf()).toHaveClass('bg-surface')
  })

  it('pending promise keeps the previous state (C44)', async () => {
    const user = userEvent.setup()
    const { promise, resolve } = deferred()
    render(<Toggle label="Lembrete" onCheckedChange={() => promise} />)

    await user.click(switchOf())

    expect(switchOf()).toHaveAttribute('aria-checked', 'false')
    expect(switchOf()).toHaveAttribute('aria-busy', 'true')
    expect(switchOf()).toHaveClass('cursor-progress')
    expect(switchOf()).toHaveFocus()
    expect(thumbOf()?.querySelector('[data-spinner]')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Salvando…')

    await act(async () => resolve())

    expect(switchOf()).toHaveAttribute('aria-checked', 'true')
    expect(switchOf()).not.toHaveAttribute('aria-busy')
    expect(screen.getByRole('status')).toHaveTextContent('')
  })

  it('rejected promise changes nothing (C45)', async () => {
    const user = userEvent.setup()
    const { promise, reject } = deferred()
    const unhandled = jest.fn()
    process.on('unhandledRejection', unhandled)
    render(<Toggle label="Lembrete" onCheckedChange={() => promise} />)

    await user.click(switchOf())
    await act(async () => reject(new Error('falhou')))
    await new Promise(resolve => setTimeout(resolve, 0))

    expect(switchOf()).toHaveAttribute('aria-checked', 'false')
    expect(switchOf()).not.toHaveAttribute('aria-busy')
    expect(unhandled).not.toHaveBeenCalled()
    process.off('unhandledRejection', unhandled)
  })

  it('ignores input while pending (C46)', async () => {
    const user = userEvent.setup()
    const { promise, resolve } = deferred()
    const onCheckedChange = jest.fn(() => promise)
    render(<Toggle label="Lembrete" onCheckedChange={onCheckedChange} />)

    await user.click(switchOf())
    await user.click(switchOf())
    await user.keyboard(' ')
    await user.keyboard('{Enter}')

    expect(onCheckedChange).toHaveBeenCalledTimes(1)
    await act(async () => resolve())
  })

  it('loading prop (C47)', async () => {
    const user = userEvent.setup()
    const onCheckedChange = jest.fn()
    render(
      <Toggle label="Lembrete" loading onCheckedChange={onCheckedChange} />
    )

    expect(switchOf()).toHaveAttribute('aria-busy', 'true')
    expect(switchOf()).toHaveAttribute('aria-checked', 'false')
    expect(switchOf()).toHaveClass('cursor-progress')
    expect(thumbOf()?.querySelector('[data-spinner]')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Salvando…')

    await user.click(switchOf())
    expect(switchOf()).toHaveFocus()
    await user.keyboard(' ')
    await user.keyboard('{Enter}')
    expect(onCheckedChange).not.toHaveBeenCalled()
  })

  it('A42 the busy thumb spinner stays silent beside the status text', () => {
    render(<Toggle label="Lembrete" loading />)
    const spinner = thumbOf()?.querySelector('[data-spinner]')

    expect(spinner).toHaveAttribute('aria-hidden', 'true')
    expect(spinner).not.toHaveAttribute('role')
    expect(screen.getAllByRole('status')).toHaveLength(1)
  })

  // invariant: criterion 102 - the code-only large Toggle follows the
  // Checkbox and Radio large label, `f1` (user decision, cycle 4).
  it('A102 the large label uses the f1 text style', () => {
    render(<Toggle label="Lembrete" size="large" />)

    expect(screen.getByText('Lembrete')).toHaveClass(
      'font-sans',
      'font-medium',
      'text-size-100'
    )
    expect(screen.getByText('Lembrete')).not.toHaveClass('leading-8')
    expect(screen.getByText('Lembrete')).not.toHaveClass('font-normal')
  })
})
