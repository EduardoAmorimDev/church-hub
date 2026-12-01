import { render, screen } from '@testing-library/react'
import { Icon } from '../Icon'
import { IconItem } from './IconItem'

// invariant: criterion 60 of `.tasks/figma-audit-atoms.md` (Figma Icon item
// 14287:1015); tag A60 is the checklist proof.
describe('IconItem', () => {
  it('A60 renders a 16px decorative icon and a Body/Small label, 8px apart', () => {
    render(<IconItem icon={<Icon name="schedule" />}>Terça, 19h30</IconItem>)
    const label = screen.getByText('Terça, 19h30')
    const item = label.parentElement
    const glyph = screen.getByText('schedule')

    expect(item).toHaveClass(
      'inline-flex',
      'gap-2',
      'text-secondary',
      'text-size-50',
      'font-normal'
    )
    expect(glyph).toHaveClass('text-icon-16!', 'text-current')
    expect(glyph).toHaveAttribute('aria-hidden', 'true')
  })
})
