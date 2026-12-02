import { render, screen } from '@testing-library/react'
import { Progress } from './Progress'

// invariant: criteria 65-69 of `.tasks/figma-audit-atoms.md` (Figma Progress
// 47:345); tags A65-A69 are the checklist proofs.
const barOf = () => screen.getByRole('progressbar')
const fillOf = () => barOf().children[1]?.firstElementChild ?? null
const arcOf = () => barOf().querySelectorAll('circle')[1] ?? null

describe('Progress', () => {
  it.each([
    ['small', 'h-1'],
    ['medium', 'h-2'],
    ['large', 'h-3']
  ] as const)('A65 the %s linear track is %s tall', (size, height) => {
    render(
      <Progress
        description="Faltam 4 de 10 tarefas"
        label="Progresso"
        size={size}
        value={30}
      />
    )
    const [head, track, description] = Array.from(barOf().children)

    expect(barOf()).toHaveClass('flex-col', 'gap-2', 'w-full')
    expect(head).toHaveClass('justify-between', 'gap-3')
    expect(screen.getByText('Progresso')).toHaveClass(
      'text-size-50',
      'font-medium',
      'text-primary'
    )
    expect(screen.getByText('30%')).toHaveClass('text-size-50', 'text-primary')
    expect(track).toHaveClass(
      height,
      'rounded-full',
      'bg-neutral-alpha/20',
      'w-full'
    )
    expect(description).toHaveClass('text-secondary')
  })

  it('M158 the smallPlus linear track is 6px (h-1.5) for the Upload file row', () => {
    render(<Progress aria-label="Enviando" size="smallPlus" value={40} />)

    expect(barOf().children[1]).toHaveClass('h-1.5', 'rounded-full')
    expect(barOf().children[1]).not.toHaveClass('h-1')
  })

  it('A65 defaults to the small linear bar', () => {
    render(<Progress label="Progresso" value={0} />)

    expect(barOf().children[1]).toHaveClass('h-1')
  })

  it.each([
    [0, 'w-0', '0%'],
    [34, 'w-3/10', '34%'],
    [35, 'w-4/10', '35%'],
    [100, 'w-full', '100%'],
    [-20, 'w-0', '0%'],
    [180, 'w-full', '100%']
  ] as const)('A66 value %i fills %s and reads %s', (value, width, text) => {
    render(<Progress label="Progresso" value={value} />)

    expect(fillOf()).toHaveClass(width)
    expect(screen.getByText(text)).toBeInTheDocument()
  })

  it.each([
    ['neutral', 'bg-action-primary', 'stroke-action-primary'],
    ['positive', 'bg-positive-solid', 'stroke-positive-solid'],
    ['attention', 'bg-attention-solid', 'stroke-attention-solid'],
    ['destructive', 'bg-danger-solid', 'stroke-danger-solid']
  ] as const)('A67 %s fills with %s', (color, fill, stroke) => {
    const { unmount } = render(
      <Progress color={color} label="Progresso" value={50} />
    )

    expect(fillOf()).toHaveClass(fill)
    unmount()

    render(
      <Progress color={color} label="Progresso" value={50} variant="circular" />
    )
    expect(arcOf()).toHaveClass(stroke)
  })

  it.each([
    ['small', 'size-8', 'hidden'],
    ['medium', 'size-12', 'text-size-25'],
    ['large', 'size-16', 'text-size-50']
  ] as const)(
    'A68 the %s ring is %s with the value styled %s',
    (size, ringSize, valueClass) => {
      render(
        <Progress label="Cadastro" size={size} value={60} variant="circular" />
      )
      const ring = barOf().firstElementChild
      const track = barOf().querySelectorAll('circle')[0]

      expect(barOf()).toHaveClass('inline-flex', 'items-center', 'gap-2')
      expect(ring).toHaveClass(ringSize)
      expect(barOf().querySelector('svg')).toHaveAttribute(
        'viewBox',
        '0 0 24 24'
      )
      expect(barOf().querySelector('svg')).toHaveClass('-rotate-90')
      expect(track).toHaveAttribute('stroke-width', '2')
      expect(track).toHaveClass('stroke-neutral-alpha/20')
      expect(arcOf()).toHaveAttribute('stroke-dasharray', '60 100')
      expect(screen.getByText('60%')).toHaveClass(valueClass)
      expect(screen.getByText('Cadastro')).toHaveClass(
        'text-size-50',
        'text-primary'
      )
    }
  )

  it('A69 exposes a named progressbar with its clamped value and description', () => {
    const { rerender } = render(
      <Progress
        description="Faltam 4 de 10 tarefas"
        label="Tarefas"
        value={140}
      />
    )

    expect(
      screen.getByRole('progressbar', { name: 'Tarefas' })
    ).toHaveAttribute('aria-valuenow', '100')
    expect(barOf()).toHaveAttribute('aria-valuemin', '0')
    expect(barOf()).toHaveAttribute('aria-valuemax', '100')
    expect(barOf()).toHaveAccessibleDescription('Faltam 4 de 10 tarefas')

    rerender(
      <Progress aria-label="Envio do arquivo" value={20} variant="circular" />
    )
    expect(
      screen.getByRole('progressbar', { name: 'Envio do arquivo' })
    ).toHaveAttribute('aria-valuenow', '20')
  })
})
