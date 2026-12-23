import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LateGroupsDrawer } from './LateGroupsDrawer'
import { NUDGED, fakeLateGroup } from '~/test/home'
import { spyToastOpening } from '~/test/toast'
import { toNudgeTarget } from '~/lib/lateGroups'
import type { LateGroup } from '~/types/home'

jest.mock('~/lib/nudgeStore', () => ({
  ...jest.requireActual('~/lib/nudgeStore'),
  openNudge: jest.fn()
}))

import { toast } from '@church/ui/molecules/Toast'
import { nudgeService } from '~/services/nudges'
import {
  closeNudge,
  onNudgesSent,
  openNudge,
  resetNudges,
  submitNudge
} from '~/lib/nudgeStore'
import { UNDO_WINDOW_MS } from '~/lib/undoWindow'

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
  spyToastOpening()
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

describe('LateGroupsDrawer — N35: a row whose nudge is going out', () => {
  const farolId = GROUPS.find(
    ({ groupName }) => groupName === 'GC Farol'
  )?.groupId
  const cobrarOf = (name: string) => {
    const row = screen.getByText(name).closest('li')
    if (!row) throw new Error('no row')
    return within(row).getByRole('button', { name: 'Cobrar' })
  }
  const nudgeFarol = () =>
    act(() =>
      submitNudge({
        mode: 'single',
        targets: GROUPS.filter(({ groupName }) => groupName === 'GC Farol').map(
          toNudgeTarget
        ),
        recipientIds: null,
        message: 'Mensagem fictícia'
      })
    )
  const wait = (ms: number) =>
    act(async () => {
      await jest.advanceTimersByTimeAsync(ms)
    })

  beforeEach(() => {
    jest.useFakeTimers()
  })
  afterEach(() => {
    act(() => resetNudges())
    jest.clearAllTimers()
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  it('N35 is disabled from the confirmation until the list is read again', async () => {
    jest.spyOn(nudgeService, 'send').mockResolvedValue(undefined)
    let reread: () => void = () => undefined
    const unsubscribe = onNudgesSent(
      () =>
        new Promise<void>(resolve => {
          reread = resolve
        })
    )
    setup()
    expect(cobrarOf('GC Farol')).toBeEnabled()

    nudgeFarol()
    expect(cobrarOf('GC Farol')).toBeDisabled()
    expect(cobrarOf('GC Vida Fictícia')).toBeEnabled()

    await wait(UNDO_WINDOW_MS)
    expect(cobrarOf('GC Farol')).toBeDisabled()

    await act(async () => reread())
    expect(cobrarOf('GC Farol')).toBeEnabled()
    unsubscribe()
  })

  it('N35 keeps the focus in the drawer when the button that had it is disabled', async () => {
    const dialog = setup()
    await wait(100)
    act(() => {
      if (document.activeElement instanceof HTMLElement)
        document.activeElement.blur()
    })
    expect(document.body).toHaveFocus()

    nudgeFarol()

    expect(within(dialog).getByRole('list')).toHaveFocus()
  })

  it('N36 leaves the focus alone while a nudge modal is open over it', async () => {
    const { openNudge: open } =
      jest.requireActual<typeof import('~/lib/nudgeStore')>('~/lib/nudgeStore')
    const dialog = setup()
    await wait(100)
    act(() => {
      if (document.activeElement instanceof HTMLElement)
        document.activeElement.blur()
      open({ mode: 'single', targets: GROUPS.slice(0, 1).map(toNudgeTarget) })
    })
    expect(within(dialog).getByRole('list')).not.toHaveFocus()

    act(() => closeNudge())
    expect(within(dialog).getByRole('list')).toHaveFocus()
  })

  it('N35 Desfazer enables it again', () => {
    const success = jest.spyOn(toast, 'success')
    setup()
    nudgeFarol()

    act(() => success.mock.calls[0]?.[0].action?.onClick())

    expect(cobrarOf('GC Farol')).toBeEnabled()
  })

  it('N35 a failed send enables it again', async () => {
    jest.spyOn(nudgeService, 'send').mockRejectedValue(new Error('falha'))
    setup()
    nudgeFarol()

    await wait(UNDO_WINDOW_MS)

    expect(cobrarOf('GC Farol')).toBeEnabled()
  })

  it('N35 in a batch that fails in part, only what went out waits for the list', async () => {
    jest.spyOn(nudgeService, 'send').mockImplementation(async ({ groupId }) => {
      if (groupId === farolId) throw new Error('falha')
    })
    const unsubscribe = onNudgesSent(() => new Promise(() => undefined))
    setup()
    act(() =>
      submitNudge({
        mode: 'batch',
        targets: GROUPS.filter(({ groupName }) =>
          ['GC Farol', 'GC Vida Fictícia'].includes(groupName)
        ).map(toNudgeTarget),
        recipientIds: null,
        message: 'Mensagem fictícia'
      })
    )

    await wait(UNDO_WINDOW_MS)

    expect(cobrarOf('GC Farol')).toBeEnabled()
    expect(cobrarOf('GC Vida Fictícia')).toBeDisabled()
    unsubscribe()
  })
})

describe('LateGroupsDrawer — "Cobrar todos" while nudges are going out', () => {
  const all = () => screen.getByRole('button', { name: 'Cobrar todos' })
  const nudge = (groups: LateGroup[]) =>
    act(() =>
      submitNudge({
        mode: 'batch',
        targets: groups.map(toNudgeTarget),
        recipientIds: null,
        message: 'Mensagem fictícia'
      })
    )

  beforeEach(() => jest.useFakeTimers())
  afterEach(() => {
    act(() => resetNudges())
    jest.useRealTimers()
  })

  it('is off only while every GC left is going out, and a failure turns it on', async () => {
    const send = Promise.withResolvers<void>()
    jest.spyOn(nudgeService, 'send').mockReturnValue(send.promise)
    render(<LateGroupsDrawer groups={GROUPS} onClose={jest.fn()} open />)
    const [first, ...others] = GROUPS
    if (!first) throw new Error('no GC')

    nudge([first])
    expect(all()).toBeEnabled()
    nudge(others)
    expect(all()).toBeDisabled()

    await act(async () => {
      await jest.advanceTimersByTimeAsync(UNDO_WINDOW_MS)
    })
    expect(nudgeService.send).toHaveBeenCalledTimes(GROUPS.length)
    expect(all()).toBeDisabled()

    await act(async () => send.reject(new Error('HTTP 502')))
    expect(all()).toBeEnabled()
  })
})

describe('LateGroupsDrawer — opened again', () => {
  it('lists every GC the card counted, without the last search', async () => {
    const drawer = (open: boolean) => (
      <LateGroupsDrawer groups={GROUPS} onClose={jest.fn()} open={open} />
    )
    const { rerender } = render(drawer(true))
    await userEvent.type(
      screen.getByRole('searchbox', { name: 'Buscar por nome' }),
      'Farol'
    )
    expect(rows()).toHaveLength(1)

    rerender(drawer(false))
    rerender(drawer(true))
    expect(rows()).toHaveLength(GROUPS.length)
  })
})

describe('LateGroupsDrawer — the keyboard after "Limpar busca"', () => {
  it('Esc after clearing the search closes the drawer', async () => {
    const onClose = jest.fn()
    render(<LateGroupsDrawer groups={GROUPS} onClose={onClose} open />)
    const search = screen.getByRole('searchbox', { name: 'Buscar por nome' })
    await userEvent.type(search, 'Farol')

    await userEvent.click(screen.getByRole('button', { name: 'Limpar busca' }))
    expect(search).toHaveFocus()
    expect(onClose).not.toHaveBeenCalled()

    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
