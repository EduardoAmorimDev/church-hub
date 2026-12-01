import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FilterChip } from './FilterChip'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the real DOM semantics, not computed styles.
const removeButton = () =>
  screen.getByRole('button', { name: 'Remover filtro Rede: Jovens' })
const rootOf = () => removeButton().parentElement
const glyphOf = (element: HTMLElement) =>
  element.querySelector('.material-symbols-outlined')

describe('FilterChip', () => {
  it('platform tokens F45: an applied filter has the action/primary border', () => {
    render(<FilterChip label="Rede" onRemove={jest.fn()} value="Jovens" />)

    expect(rootOf()).toHaveClass('border-action-primary')
    expect(rootOf()).not.toHaveClass('border-neutral-999')
  })

  it('A45 A46 A47 removable chip (C13)', async () => {
    const user = userEvent.setup()
    const onRemove = jest.fn()
    render(<FilterChip label="Rede" onRemove={onRemove} value="Jovens" />)

    expect(rootOf()).toHaveClass(
      'h-10',
      'border',
      'border-action-primary',
      'rounded-lg',
      'bg-hover'
    )
    expect(screen.getByText('Rede:')).toHaveClass(
      'text-size-50',
      'font-normal',
      'text-secondary'
    )
    expect(screen.getByText('Jovens')).toHaveClass(
      'text-size-50',
      'font-semibold',
      'text-primary'
    )
    expect(removeButton()).toHaveClass('w-10')
    expect(glyphOf(removeButton())).toHaveClass('text-icon-16!')
    expect(removeButton()).toHaveAttribute('type', 'button')
    expect(glyphOf(removeButton())).toHaveTextContent('close')

    await user.click(removeButton())
    expect(onRemove).toHaveBeenCalledTimes(1)
  })

  it('editable body (C14)', async () => {
    const user = userEvent.setup()
    const onClick = jest.fn()
    const { rerender } = render(
      <FilterChip
        label="Rede"
        onClick={onClick}
        onRemove={jest.fn()}
        value="Jovens"
      />
    )
    const body = screen.getByRole('button', {
      name: 'Editar filtro Rede: Jovens'
    })

    expect(body).toHaveAttribute('type', 'button')
    await user.click(body)
    expect(onClick).toHaveBeenCalledTimes(1)

    rerender(<FilterChip label="Rede" onRemove={jest.fn()} value="Jovens" />)
    expect(screen.getAllByRole('button')).toHaveLength(1)
    expect(screen.getByText('Jovens').closest('button')).toBeNull()
  })

  it('A47 hover and pressed (C15)', () => {
    render(
      <FilterChip
        label="Rede"
        onClick={jest.fn()}
        onRemove={jest.fn()}
        value="Jovens"
      />
    )
    const body = screen.getByRole('button', {
      name: 'Editar filtro Rede: Jovens'
    })

    expect(body).toHaveClass('not-disabled:hover:bg-selected')
    expect(removeButton()).toHaveClass('not-disabled:active:bg-neutral-a40')
  })

  // invariant: criterion 97 - on hover only the editable body paints
  // bg/selected; the remove target changes only when pressed, to neutral/a40.
  it('A97 the remove target has no hover fill and presses to neutral/a40', () => {
    render(
      <FilterChip
        label="Rede"
        onClick={jest.fn()}
        onRemove={jest.fn()}
        value="Jovens"
      />
    )
    const body = screen.getByRole('button', {
      name: 'Editar filtro Rede: Jovens'
    })

    expect(removeButton()).not.toHaveClass('not-disabled:hover:bg-selected')
    expect(removeButton().className).not.toMatch(/hover:bg-/)
    expect(removeButton()).toHaveClass('not-disabled:active:bg-neutral-a40')
    expect(body).toHaveClass('not-disabled:hover:bg-selected')
  })

  it('A97 no FilterChip class uses the raw neutral-alpha/40 ramp', () => {
    const { rerender } = render(
      <FilterChip
        label="Rede"
        onClick={jest.fn()}
        onRemove={jest.fn()}
        value="Jovens"
      />
    )
    const classesOf = () =>
      [...document.body.querySelectorAll('*')]
        .map(element => element.getAttribute('class') ?? '')
        .join(' ')

    expect(classesOf()).not.toMatch(/neutral-alpha\/40/)

    rerender(<FilterChip label="Membros" onClick={jest.fn()} selected />)
    expect(screen.getByRole('button')).toHaveClass('active:bg-neutral-a40')
    expect(classesOf()).not.toMatch(/neutral-alpha\/40/)
  })

  // invariant: criterion 96 - Figma Filter chip (14167:315) paints the Close
  // glyph text/primary, and text/disabled when disabled; glyphs inherit it.
  it('A96 an enabled removable chip colours its glyphs text-primary', () => {
    render(
      <FilterChip
        iconName="group"
        label="Rede"
        onRemove={jest.fn()}
        value="Jovens"
      />
    )

    expect(rootOf()).toHaveClass('text-primary')
    expect(rootOf()).not.toHaveClass('text-disabled')
    expect(glyphOf(removeButton())).toHaveClass('text-current')
    expect(screen.getByText('group')).toHaveClass('text-current')
  })

  it('A96 a disabled removable chip colours its glyphs text-disabled', () => {
    render(
      <FilterChip disabled label="Rede" onRemove={jest.fn()} value="Jovens" />
    )

    expect(rootOf()).toHaveClass('text-disabled')
    expect(rootOf()).not.toHaveClass('text-primary')
    expect(glyphOf(removeButton())).toHaveClass('text-current')
  })

  it.each([false, true])(
    'A96 a toggle chip (selected %s) colours its glyph text-primary',
    selected => {
      render(
        <FilterChip
          iconName="group"
          label="Membros"
          onClick={jest.fn()}
          selected={selected}
        />
      )

      expect(screen.getByRole('button')).toHaveClass('text-primary')
      expect(screen.getByRole('button')).not.toHaveClass('text-disabled')
      expect(glyphOf(screen.getByRole('button'))).toHaveClass('text-current')
    }
  )

  it('A96 a disabled toggle chip colours its glyph text-disabled', () => {
    render(
      <FilterChip
        disabled
        iconName="group"
        label="Membros"
        onClick={jest.fn()}
      />
    )

    expect(screen.getByRole('button')).toHaveClass('text-disabled')
    expect(screen.getByRole('button')).not.toHaveClass('text-primary')
    expect(glyphOf(screen.getByRole('button'))).toHaveClass('text-current')
  })

  it('A45 44px hit area (C16)', () => {
    render(
      <FilterChip
        label="Rede"
        onClick={jest.fn()}
        onRemove={jest.fn()}
        value="Jovens"
      />
    )

    expect(rootOf()).toHaveClass('h-10')
    screen
      .getAllByRole('button')
      .forEach(button =>
        expect(button).toHaveClass(
          'relative',
          'after:absolute',
          'after:inset-x-0',
          'after:-inset-y-0.5'
        )
      )
  })

  it('A47 disabled (C17)', async () => {
    const user = userEvent.setup()
    const onClick = jest.fn()
    const onRemove = jest.fn()
    render(
      <FilterChip
        disabled
        label="Rede"
        onClick={onClick}
        onRemove={onRemove}
        value="Jovens"
      />
    )
    const body = screen.getByRole('button', {
      name: 'Editar filtro Rede: Jovens'
    })

    expect(rootOf()).toHaveClass('border-default', 'bg-transparent')
    expect(screen.getByText('Jovens')).toHaveClass('text-disabled')
    expect(rootOf()).not.toHaveClass('border-action-primary')
    expect(rootOf()).not.toHaveClass('bg-hover')
    expect(screen.getByText('Rede:')).toHaveClass('text-disabled')
    expect(screen.getByText('Rede:')).not.toHaveClass('text-secondary')
    expect(body).toBeDisabled()
    expect(removeButton()).toBeDisabled()

    await user.click(body)
    await user.click(removeButton())
    expect(onClick).not.toHaveBeenCalled()
    expect(onRemove).not.toHaveBeenCalled()
  })

  it('A48 toggle chip (C18)', async () => {
    const user = userEvent.setup()
    const onClick = jest.fn()
    const { rerender } = render(
      <FilterChip iconName="group" label="Membros" onClick={onClick} />
    )
    const chip = screen.getByRole('button', { name: /Membros/ })

    expect(chip).toHaveAttribute('aria-pressed', 'false')
    expect(chip).toHaveClass(
      'h-10',
      'px-3',
      'border-default',
      'bg-surface',
      'hover:bg-hover',
      'active:bg-selected'
    )
    expect(chip.className).not.toMatch(/(^|\s)h-8/)
    expect(glyphOf(chip)).toHaveTextContent('group')

    await user.click(chip)
    expect(onClick).toHaveBeenCalledTimes(1)

    rerender(
      <FilterChip iconName="group" label="Membros" onClick={onClick} selected />
    )
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button')).toHaveClass(
      'border-action-primary',
      'bg-hover',
      'hover:bg-selected',
      'active:bg-neutral-a40'
    )
    expect(glyphOf(screen.getByRole('button'))).toHaveTextContent('group')
    expect(screen.queryByText('check')).not.toBeInTheDocument()

    rerender(<FilterChip label="Membros" onClick={onClick} variant="toggle" />)
    expect(glyphOf(screen.getByRole('button'))).toBeNull()
  })

  it('explicit variant (C19)', () => {
    const { rerender } = render(
      <FilterChip label="Rede" value="Jovens" variant="removable" />
    )

    expect(removeButton()).toBeInTheDocument()
    expect(removeButton()).not.toHaveAttribute('aria-pressed')

    rerender(
      <FilterChip
        label="Rede"
        onRemove={jest.fn()}
        value="Jovens"
        variant="toggle"
      />
    )
    expect(
      screen.queryByRole('button', { name: /Remover filtro/ })
    ).not.toBeInTheDocument()
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false')
  })
})
