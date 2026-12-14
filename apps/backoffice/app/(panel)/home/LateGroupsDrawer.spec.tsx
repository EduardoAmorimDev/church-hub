import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LateGroupsDrawer } from './LateGroupsDrawer'
import type { LateGroup } from '~/types/home'

jest.mock('~/lib/nudgeStore', () => ({
  ...jest.requireActual('~/lib/nudgeStore'),
  openNudge: jest.fn()
}))

import { openNudge } from '~/lib/nudgeStore'

// why: Wednesday, 7 October 2026, in São Paulo.
const TODAY = new Date('2026-10-07T15:00:00Z')

/** invariant: synthetic, obviously fake GCs and leaders only. */
const GROUPS: LateGroup[] = [
  {
    groupId: 'gc-fake-alvorada',
    groupName: 'GC Alvorada Fictícia',
    leaderName: 'Beltrana Fictícia',
    reportId: 'rel-fake-alvorada',
    lateDays: 15,
    reportCount: 1
  },
  {
    groupId: 'gc-fake-monte',
    groupName: 'GC Monte Fictício',
    leaderName: 'Ciclano Exemplo',
    reportId: 'rel-fake-monte',
    lateDays: 14,
    reportCount: 1
  },
  {
    groupId: 'gc-fake-sem-relatorio',
    groupName: 'GC Sem Relatório',
    leaderName: 'Pessoa Fictícia',
    reportId: null,
    lateDays: 9,
    reportCount: 1
  },
  {
    groupId: 'gc-fake-vida',
    groupName: 'GC Vida Fictícia',
    leaderName: 'Fulano de Teste',
    reportId: 'rel-fake-vida',
    lateDays: 2,
    reportCount: 2
  },
  {
    groupId: 'gc-fake-farol',
    groupName: 'GC Farol',
    leaderName: 'Denis Fictício Teste',
    reportId: 'rel-fake-farol',
    lateDays: 1,
    reportCount: 1
  }
]

const target = ({
  groupId,
  groupName,
  leaderName,
  reportId,
  lateDays
}: LateGroup) => ({ groupId, groupName, leaderName, reportId, lateDays })

function setup(groups: LateGroup[] = GROUPS) {
  render(
    <LateGroupsDrawer groups={groups} onClose={jest.fn()} open today={TODAY} />
  )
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
  it('C52 each row has diversity_3, the GC, "{leader} · {suffix}" and a plain "Cobrar"', () => {
    setup()

    expect(titles()).toEqual(GROUPS.map(group => group.groupName))
    const first = rows()[0]
    if (!first) throw new Error('no row')
    expect(first.querySelector('.material-symbols-outlined')).toHaveTextContent(
      'diversity_3'
    )
    expect(
      within(first).getByText('Beltrana Fictícia · há 2 semanas')
    ).toBeInTheDocument()
    const cobrar = within(first).getByRole('button', { name: 'Cobrar' })
    expect(cobrar.querySelector('.material-symbols-outlined')).toBeNull()
    expect(
      screen.getByText('Fulano de Teste · 2 relatórios')
    ).toBeInTheDocument()
    expect(
      screen.getByText('Denis Fictício Teste · desde qua')
    ).toBeInTheDocument()
  })

  it('C53 a 15-day row reads in text-danger and a 14-day one does not', () => {
    setup()

    expect(screen.getByText('Beltrana Fictícia · há 2 semanas')).toHaveClass(
      'text-danger'
    )
    expect(screen.getByText('Ciclano Exemplo · há 2 semanas')).not.toHaveClass(
      'text-danger'
    )
  })
})

describe('LateGroupsDrawer — C54/C55: nudging', () => {
  it('C54 a row\'s "Cobrar" opens the single nudge for that GC with its reportId', async () => {
    setup()

    const row = screen.getByText('GC Farol').closest('li')
    if (!row) throw new Error('no row')
    await userEvent.click(within(row).getByRole('button', { name: 'Cobrar' }))

    expect(openNudge).toHaveBeenCalledTimes(1)
    expect(openNudge).toHaveBeenCalledWith({
      mode: 'single',
      targets: [
        {
          groupId: 'gc-fake-farol',
          groupName: 'GC Farol',
          leaderName: 'Denis Fictício Teste',
          reportId: 'rel-fake-farol',
          lateDays: 1
        }
      ]
    })
  })

  it('C55 the footer "Cobrar todos" opens the batch with every row', async () => {
    setup()

    await userEvent.click(screen.getByRole('button', { name: 'Cobrar todos' }))

    expect(openNudge).toHaveBeenCalledWith({
      mode: 'batch',
      targets: GROUPS.map(target)
    })
  })
})

describe('LateGroupsDrawer — C56: the search', () => {
  it('C56 filters by GC or leader, any case, and clearing brings all back', async () => {
    const user = userEvent.setup()
    setup()
    const search = screen.getByRole('searchbox', { name: 'Buscar por nome' })

    await user.type(search, 'fARol')
    expect(titles()).toEqual(['GC Farol'])

    await user.clear(search)
    await user.type(search, 'ciclano')
    expect(titles()).toEqual(['GC Monte Fictício'])

    await user.clear(search)
    expect(rows()).toHaveLength(5)
  })
})

describe('LateGroupsDrawer — C57: a GC without a report', () => {
  it('C57 has no "Cobrar" but stays listed and counted', () => {
    const dialog = setup()

    const row = screen.getByText('GC Sem Relatório').closest('li')
    if (!row) throw new Error('no row')
    expect(within(row).queryByRole('button', { name: 'Cobrar' })).toBeNull()
    expect(rows()).toHaveLength(5)
    expect(within(dialog).getByText('5')).toBeInTheDocument()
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
