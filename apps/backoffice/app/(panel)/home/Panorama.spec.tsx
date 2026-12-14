import { render, screen, within } from '@testing-library/react'
import { Panorama, type PanoramaIndicator } from './Panorama'

const INDICATORS: PanoramaIndicator[] = [
  { id: 'without-gc', label: 'Membros sem GC', value: 37 },
  {
    id: 'attendance',
    label: 'Presença média (8 semanas)',
    value: 86,
    state: 'error'
  },
  { id: 'absences', label: 'Muitas faltas', value: 131 },
  { id: 'visitors', label: 'Visitantes na semana', value: 7 }
]

describe('Panorama — C23: four indicators in a 2×2 grid', () => {
  it('C23 has the heading, a grid-cols-2 of 4, and one error keeps the others', () => {
    render(<Panorama indicators={INDICATORS} />)

    const heading = screen.getByRole('heading', { name: 'Panorama' })
    const grid = heading.nextElementSibling
    if (!(grid instanceof HTMLElement)) throw new Error('no grid')
    expect(grid).toHaveClass('grid', 'grid-cols-2')
    expect(grid.children).toHaveLength(4)

    expect(within(grid).getByText('37')).toBeInTheDocument()
    expect(within(grid).getByText('131')).toBeInTheDocument()
    expect(within(grid).getByText('7')).toBeInTheDocument()
    expect(within(grid).queryByText('86')).toBeNull()
    expect(within(grid).getByText('Indisponível')).toBeInTheDocument()
  })
})
