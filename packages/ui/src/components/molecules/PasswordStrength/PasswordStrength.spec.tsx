import { render, screen } from '@testing-library/react'
import { PasswordStrength } from './PasswordStrength'
import * as stories from './PasswordStrength.stories'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the real DOM semantics, not computed styles.
const segmentsOf = (container: HTMLElement) =>
  Array.from(container.firstElementChild?.firstElementChild?.children ?? [])

describe('PasswordStrength', () => {
  it('M185 resolves from @church/ui/molecules/PasswordStrength', async () => {
    const exported: Record<string, unknown> =
      await import('@church/ui/molecules/PasswordStrength')

    expect(exported.PasswordStrength).toBe(PasswordStrength)
  })

  it('M171 three 4px segments 4px apart over the full width, and the p3 text 4px below', () => {
    const { container } = render(<PasswordStrength />)
    const segments = segmentsOf(container)

    expect(container.firstElementChild).toHaveClass(
      'w-full',
      'flex-col',
      'gap-1'
    )
    expect(segments[0]?.parentElement).toHaveClass('w-full', 'gap-1')
    expect(segments).toHaveLength(3)
    segments.forEach(segment =>
      expect(segment).toHaveClass('h-1', 'flex-1', 'rounded-lg')
    )
    expect(
      screen.getByText('Use 8 caracteres ou mais, com letra e número.')
    ).toHaveClass('text-size-25', 'font-normal', 'text-secondary')
  })

  it.each([
    [
      'empty',
      'Use 8 caracteres ou mais, com letra e número.',
      ['bg-border-default', 'bg-border-default', 'bg-border-default']
    ],
    [
      'weak',
      'Senha fraca',
      ['bg-text-danger', 'bg-border-default', 'bg-border-default']
    ],
    [
      'medium',
      'Senha média',
      ['bg-text-attention', 'bg-text-attention', 'bg-border-default']
    ],
    [
      'strong',
      'Senha forte',
      ['bg-text-positive', 'bg-text-positive', 'bg-text-positive']
    ]
  ] as const)(
    'M172 level %s fills %j and reads its text',
    (level, text, fills) => {
      const { container } = render(<PasswordStrength level={level} />)
      const segments = segmentsOf(container)

      expect(screen.getByText(text)).toBeInTheDocument()
      fills.forEach((fill, index) => expect(segments[index]).toHaveClass(fill))
      if (level !== 'empty')
        expect(segments[0]).not.toHaveClass('bg-border-default')
    }
  )

  it('M172 the default level is empty', () => {
    render(<PasswordStrength />)

    expect(
      screen.getByText('Use 8 caracteres ou mais, com letra e número.')
    ).toBeInTheDocument()
  })

  it('M173 the level text is a polite live region updated when level changes', () => {
    const { rerender } = render(<PasswordStrength level="weak" />)
    const text = screen.getByText('Senha fraca')

    expect(text).toHaveAttribute('aria-live', 'polite')
    rerender(<PasswordStrength level="strong" />)
    expect(text).toHaveTextContent('Senha forte')
    expect(text).toBeInTheDocument()
  })

  it('M199 every level has its own text, never colour alone', () => {
    const texts = (['empty', 'weak', 'medium', 'strong'] as const).map(
      level => {
        const { container, unmount } = render(
          <PasswordStrength level={level} />
        )
        const text = container.querySelector('[aria-live]')?.textContent
        unmount()
        return text
      }
    )

    expect(texts.every(text => (text ?? '').length > 0)).toBe(true)
    expect(new Set(texts).size).toBe(4)
  })
})

describe('PasswordStrength stories', () => {
  it('M186 one story per level, linked to 14250-753', () => {
    expect(stories.default.parameters.design.url).toContain('node-id=14250-753')
    expect(stories.default.title).toBe('molecules/PasswordStrength')
    expect(Object.keys(stories)).toEqual(
      expect.arrayContaining(['Empty', 'Weak', 'Medium', 'Strong'])
    )
  })
})
