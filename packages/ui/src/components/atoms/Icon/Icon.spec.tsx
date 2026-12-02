import { render, screen } from '@testing-library/react'
import { Icon, resolveIconName } from './Icon'

describe('Icon', () => {
  it('defaults to 24px, the Figma Icons standard F50', () => {
    render(<Icon name="add" />)

    expect(screen.getByText('add')).toHaveClass('text-icon-24!')
    expect(screen.getByText('add')).not.toHaveClass('text-icon-20!')
  })

  it('inherits the surrounding color F13: no colour class without `color`', () => {
    render(<Icon name="add" />)
    const icon = screen.getByText('add')

    expect(icon.className).not.toMatch(
      /(^|\s)text-(neutral|red|orange|yellow|lime|green|cyan|blue|indigo|purple|pink|primary|secondary)-?\w*/
    )
    expect(icon).not.toHaveClass('text-neutral-100')
  })

  it('inherits the surrounding color F13: an explicit `color` keeps its class', () => {
    render(<Icon color="blue" name="add" />)

    expect(screen.getByText('add')).toHaveClass('text-blue-67')
  })

  it('disabled without color is text-disabled F14', () => {
    const { rerender } = render(<Icon disabled name="add" />)

    expect(screen.getByText('add')).toHaveClass(
      'data-[disabled=true]:text-disabled'
    )

    rerender(<Icon color="blue" disabled name="add" />)
    expect(screen.getByText('add')).not.toHaveClass(
      'data-[disabled=true]:text-disabled'
    )
    expect(screen.getByText('add')).toHaveClass(
      'data-[disabled=true]:text-blue-33'
    )
  })

  it.each([
    ['xSmall', 'text-icon-12!'],
    ['small', 'text-icon-16!'],
    ['medium', 'text-icon-20!'],
    ['large', 'text-icon-24!'],
    ['xLarge', 'text-icon-28!']
  ] as const)('size %s uses the %s token', (size, expected) => {
    render(<Icon name="add" size={size} />)

    expect(screen.getByText('add')).toHaveClass(expected)
  })

  it('is hidden from assistive technology', () => {
    render(<Icon name="add" />)

    expect(screen.getByText('add')).toHaveAttribute('aria-hidden', 'true')
  })

  it('renders a Figma alias as its Material Symbols glyph', () => {
    render(<Icon name="expand_more" />)

    expect(screen.getByText('keyboard_arrow_down')).toBeInTheDocument()
    expect(screen.queryByText('expand_more')).not.toBeInTheDocument()
  })

  it('leaves non-alias names untouched', () => {
    expect(resolveIconName('chevron_left')).toBe('chevron_left')
    expect(resolveIconName('expand_less')).toBe('keyboard_arrow_up')
  })

  it('marks the disabled state', () => {
    render(<Icon disabled name="add" />)

    expect(screen.getByText('add')).toHaveAttribute('data-disabled', 'true')
  })

  it.each([
    ['people_alt', 'group'],
    ['delete_outline', 'delete'],
    ['remove_red_eye', 'visibility'],
    ['warning_amber', 'warning'],
    ['insert_chart_outlined', 'bar_chart'],
    ['error_outline', 'error'],
    ['expand_more', 'keyboard_arrow_down'],
    ['expand_less', 'keyboard_arrow_up']
  ] as const)('aliases: %s renders the %s glyph', (alias, glyph) => {
    render(<Icon name={alias} />)

    expect(screen.getByText(glyph)).toBeInTheDocument()
    expect(screen.queryByText(alias)).not.toBeInTheDocument()
  })

  it('label gives the icon role="img" and an accessible name', () => {
    render(<Icon label="Atenção" name="warning" />)
    const icon = screen.getByRole('img', { name: 'Atenção' })

    expect(icon).toHaveTextContent('warning')
    expect(icon).not.toHaveAttribute('aria-hidden')
  })

  it('stays aria-hidden without a label, whatever props are forwarded', () => {
    render(<Icon aria-hidden={false} name="add" role="img" />)
    const icon = screen.getByText('add')

    expect(icon).toHaveAttribute('aria-hidden', 'true')
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })
})
