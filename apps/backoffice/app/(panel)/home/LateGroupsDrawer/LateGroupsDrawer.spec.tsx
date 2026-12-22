import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LateGroupsDrawer } from './LateGroupsDrawer'
import { NUDGED, fakeLateGroup } from '~/test/home'
import { toNudgeTarget } from '~/lib/lateGroups'
import type { LateGroup } from '~/types/home'

jest.mock('~/lib/nudgeStore', () => ({
  ...jest.requireActual('~/lib/nudgeStore'),
  openNudge: jest.fn()
}))

import { openNudge } from '~/lib/nudgeStore'

/** invariant: synthetic, obviously fake GCs and leaders only. */
const GROUPS: LateGroup[] = [
  fakeLateGroup('alvorada', ['Beltrana Fictícia'], {
    groupName: 'GC Alvorada Fictícia',
    lateDays: 15
  }),
  fakeLateGroup('monte', ['Ciclano Exemplo'], {
    groupName: 'GC Monte Fictício',
    lateDays: 14
  }),
  fakeLateGroup('vida', ['Fulano de Teste', 'Sicrano Fictício'], {
    groupName: 'GC Vida Fictícia',
    lateDays: 2,
    reportCount: 2
  }),
  fakeLateGroup('farol', ['Denis Fictício Teste'], {
    groupName: 'GC Farol',
    lateDays: 1
  }),
  fakeLateGroup('semear', ['Pessoa Fictícia'], {
    groupName: 'GC Semear Fictício',
    lateDays: 20,
    nudgedToday: NUDGED
  })
]

function setup(groups: LateGroup[] = GROUPS) {
  render(<LateGroupsDrawer groups={groups} onClose={jest.fn()} open />)
  return screen.getByRole('dialog', { name: 'GCs com relatório atrasado' })
}

const rows = () => screen.queryAllByRole('listitem')
const titles = () =>
  rows().map(row => row.querySelector('.truncate')?.textContent)

beforeEach(() => {
  jest.clearAllMocks()
})

describe('LateGroupsDrawer — C50: dialog and header count', () => {
  it('C50 is a dialog named after the card with the count hidden on mobile', () => {
    const dialog = setup()

    const count = within(dialog).getByText('5')
    expect(count).toHaveClass('hidden', 'tablet-up:inline-flex')
  })
})

describe('LateGroupsDrawer — C52/C53: the rows', () => {
  it('N31 each row has diversity_3, the GC, "{first names} · {suffix}" and a plain "Cobrar"', () => {
    setup()

    expect(titles()).toEqual(GROUPS.map(group => group.groupName))
    const first = rows()[0]
    if (!first) throw new Error('no row')
    expect(first.querySelector('.material-symbols-outlined')).toHaveTextContent(
      'diversity_3'
    )
    expect(
      within(first).getByText('Beltrana · há 2 semanas')
    ).toBeInTheDocument()
    const cobrar = within(first).getByRole('button', { name: 'Cobrar' })
    expect(cobrar.querySelector('.material-symbols-outlined')).toBeNull()
    expect(
      screen.getByText('Fulano e Sicrano · 2 relatórios')
    ).toBeInTheDocument()
    expect(screen.getByText('Denis · desde qua')).toBeInTheDocument()
  })

  it('C53 a 15-day row reads in text-danger and a 14-day one does not', () => {
    setup()

    expect(screen.getByText('Beltrana · há 2 semanas')).toHaveClass(
      'text-danger'
    )
    expect(screen.getByText('Ciclano · há 2 semanas')).not.toHaveClass(
      'text-danger'
    )
  })
})

describe('LateGroupsDrawer — C54/C55: nudging', () => {
  it('C54 a row\'s "Cobrar" opens the single nudge for that GC', async () => {
    setup()

    const row = screen.getByText('GC Farol').closest('li')
    if (!row) throw new Error('no row')
    await userEvent.click(within(row).getByRole('button', { name: 'Cobrar' }))

    expect(openNudge).toHaveBeenCalledTimes(1)
    expect(openNudge).toHaveBeenCalledWith({
      mode: 'single',
      targets: GROUPS.filter(({ groupName }) => groupName === 'GC Farol').map(
        toNudgeTarget
      )
    })
  })

  it('N17 the footer "Cobrar todos" opens the batch without the GC nudged today', async () => {
    setup()

    await userEvent.click(screen.getByRole('button', { name: 'Cobrar todos' }))

    expect(openNudge).toHaveBeenCalledWith({
      mode: 'batch',
      targets: GROUPS.slice(0, 4).map(toNudgeTarget)
    })
  })
})

describe('LateGroupsDrawer — C56: the search', () => {
  it('N31 filters by GC or by full leader name, any case, and clearing brings all back', async () => {
    const user = userEvent.setup()
    setup()
    const search = screen.getByRole('searchbox', { name: 'Buscar por nome' })

    await user.type(search, 'fARol')
    expect(titles()).toEqual(['GC Farol'])

    await user.clear(search)
    await user.type(search, 'ciclano')
    expect(titles()).toEqual(['GC Monte Fictício'])

    await user.clear(search)
    await user.type(search, 'sicrano fic')
    expect(titles()).toEqual(['GC Vida Fictícia'])

    await user.clear(search)
    expect(rows()).toHaveLength(5)
  })
})

describe('LateGroupsDrawer — nudged today', () => {
  it('N19 the row says who nudged it, in positive, and keeps "Cobrar"', async () => {
    setup()
    const row = screen.getByText('GC Semear Fictício').closest('li')
    if (!row) throw new Error('no row')

    expect(
      within(row).getByText('Cobrado hoje por Mentor Fictício')
    ).toHaveClass('text-positive')
    expect(row).toHaveTextContent('Pessoa · Cobrado hoje por Mentor Fictício')
    expect(row).not.toHaveTextContent('semanas')
    expect(row.querySelector('.text-danger')).toBeNull()

    await userEvent.click(within(row).getByRole('button', { name: 'Cobrar' }))
    expect(openNudge).toHaveBeenCalledWith({
      mode: 'single',
      targets: [expect.objectContaining({ nudgedToday: NUDGED })]
    })
  })

  it('N19 with every GC nudged there is no footer', () => {
    const dialog = setup(
      GROUPS.map(group => ({ ...group, nudgedToday: NUDGED }))
    )

    expect(screen.queryByRole('button', { name: 'Cobrar todos' })).toBeNull()
    expect(dialog.querySelector('.border-t')).toBeNull()
    expect(rows()).toHaveLength(5)
  })

  it('N30 centres "Cobrar todos" in the footer', () => {
    setup()

    expect(screen.getByRole('button', { name: 'Cobrar todos' })).toHaveClass(
      'mx-auto'
    )
  })
})

describe('LateGroupsDrawer — C58: a search with no result', () => {
  it('C58 shows the EmptyState and keeps "Cobrar todos"', async () => {
    setup()

    await userEvent.type(
      screen.getByRole('searchbox', { name: 'Buscar por nome' }),
      'nada fictício'
    )

    expect(
      screen.getByRole('heading', { name: 'Nenhum GC encontrado' })
    ).toBeInTheDocument()
    expect(rows()).toHaveLength(0)
    expect(screen.getByRole('button', { name: 'Cobrar todos' })).toBeVisible()
  })
})
