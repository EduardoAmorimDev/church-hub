import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { toast } from '@church/ui/molecules/Toast'
import { NudgeHost } from '~/app/(panel)/NudgeHost'
import {
  closeNudge,
  onNudgesSent,
  openNudge,
  resetNudges,
  submitNudge
} from './nudgeStore'
import { farol, semear, vidaNova } from '~/test/nudge'
import { spyToastOpening } from '~/test/toast'

// why: full replacement — navigate wraps window.location; not available in jsdom test environment.
jest.mock('~/lib/navigate', () => ({ navigate: jest.fn() }))

const created = () =>
  new Response(JSON.stringify({ data: { idCobranca: 'cob-fake' } }), {
    status: 201,
    headers: { 'Content-Type': 'application/json' }
  })
const failed = () =>
  new Response(JSON.stringify({ message: 'boom' }), { status: 500 })

function Trigger() {
  return (
    <button
      type="button"
      onClick={() => openNudge({ mode: 'batch', targets: [farol, semear] })}
    >
      Abrir
    </button>
  )
}

const nudgeCalls = () =>
  jest
    .mocked(global.fetch)
    .mock.calls.filter(([input]) => String(input) === '/api/nudges')

beforeEach(() => {
  jest.useFakeTimers()
  spyToastOpening()
})

afterEach(() => {
  act(() => resetNudges())
  jest.clearAllTimers()
  jest.useRealTimers()
  jest.restoreAllMocks()
})

describe('nudgeStore — C17: the send outlives the opener', () => {
  it('C17 unmounting the opener keeps the send, with no unload hooks', async () => {
    const addListener = jest.spyOn(window, 'addEventListener')
    jest.spyOn(global, 'fetch').mockImplementation(async () => created())
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })
    render(<NudgeHost />)
    const opener = render(<Trigger />)

    await user.click(screen.getByRole('button', { name: 'Abrir' }))
    await user.click(
      screen.getAllByRole('button', { name: 'Enviar 2 cobranças' })[0]
    )
    opener.unmount()
    await act(async () => {
      jest.advanceTimersByTime(4000)
    })

    await waitFor(() => expect(nudgeCalls()).toHaveLength(2))
    const events = addListener.mock.calls.map(([type]) => type)
    expect(events).not.toContain('beforeunload')
    expect(events).not.toContain('pagehide')
  })
})

describe('nudgeStore — C18: sent listeners', () => {
  async function sendBatch() {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })
    render(<NudgeHost />)
    act(() => openNudge({ mode: 'batch', targets: [farol, semear] }))
    await user.click(
      screen.getAllByRole('button', { name: 'Enviar 2 cobranças' })[0]
    )
    await act(async () => {
      jest.advanceTimersByTime(4000)
    })
    await waitFor(() => expect(nudgeCalls()).toHaveLength(2))
  }

  it('C18 fires once when every nudge succeeds, with no other toast', async () => {
    jest.spyOn(global, 'fetch').mockImplementation(async () => created())
    const toasts = (['success', 'error', 'info', 'warning'] as const).map(
      kind => jest.spyOn(toast, kind)
    )
    const listener = jest.fn()
    const unsubscribe = onNudgesSent(listener)

    await sendBatch()

    await waitFor(() => expect(listener).toHaveBeenCalledTimes(1))
    const [success, ...others] = toasts
    expect(success).toHaveBeenCalledTimes(1)
    others.forEach(spy => expect(spy).not.toHaveBeenCalled())
    unsubscribe()
  })

  it('N21c fires once when only part of the batch fails', async () => {
    jest
      .spyOn(global, 'fetch')
      .mockImplementationOnce(async () => created())
      .mockImplementationOnce(async () => failed())
    const listener = jest.fn()
    const unsubscribe = onNudgesSent(listener)

    await sendBatch()

    await screen.findByRole('dialog', { name: 'Cobrar 1 GC' })
    expect(listener).toHaveBeenCalledTimes(1)
    unsubscribe()
  })

  it('N21c does not fire when every nudge fails', async () => {
    jest.spyOn(global, 'fetch').mockImplementation(async () => failed())
    const listener = jest.fn()
    const unsubscribe = onNudgesSent(listener)

    await sendBatch()

    await screen.findByRole('dialog', { name: 'Cobrar 2 GCs' })
    expect(listener).not.toHaveBeenCalled()
    unsubscribe()
  })
})

describe('nudgeStore — N32: "Cobrar todos" over a nudge still going out', () => {
  const press = async (name: string) => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })
    await user.click(screen.getAllByRole('button', { name })[0])
  }
  const wait = (ms: number) =>
    act(async () => {
      await jest.advanceTimersByTimeAsync(ms)
    })
  const openBatch = () =>
    act(() => openNudge({ mode: 'batch', targets: [farol, semear] }))

  async function nudgeFarol() {
    render(<NudgeHost />)
    act(() => openNudge({ mode: 'single', targets: [farol] }))
    await press('Enviar cobrança')
  }

  it('N32 leaves the GC out until the late GCs were read again', async () => {
    jest.spyOn(global, 'fetch').mockImplementation(async () => created())
    let reread: () => void = () => undefined
    const unsubscribe = onNudgesSent(
      () =>
        new Promise<void>(resolve => {
          reread = resolve
        })
    )
    await nudgeFarol()

    openBatch()
    expect(screen.getByRole('dialog', { name: 'Cobrar 1 GC' })).toBeVisible()
    expect(screen.queryByRole('checkbox', { name: 'GC Farol' })).toBeNull()
    act(() => closeNudge())

    await wait(4000)
    openBatch()
    expect(screen.getByRole('dialog', { name: 'Cobrar 1 GC' })).toBeVisible()
    act(() => closeNudge())

    await act(async () => reread())
    openBatch()
    expect(screen.getByRole('dialog', { name: 'Cobrar 2 GCs' })).toBeVisible()
    unsubscribe()
  })

  it('N32 Desfazer puts the GC back in the batch', async () => {
    const success = jest.spyOn(toast, 'success')
    await nudgeFarol()

    act(() => success.mock.calls[0]?.[0].action?.onClick())
    openBatch()

    expect(screen.getByRole('dialog', { name: 'Cobrar 2 GCs' })).toBeVisible()
  })

  it('N32 a failed send puts the GC back in the batch', async () => {
    jest.spyOn(global, 'fetch').mockImplementation(async () => failed())
    await nudgeFarol()
    await wait(4000)
    act(() => closeNudge())

    openBatch()

    expect(screen.getByRole('dialog', { name: 'Cobrar 2 GCs' })).toBeVisible()
  })

  it('N32 with every GC going out it opens nothing and says so', async () => {
    jest.spyOn(global, 'fetch').mockImplementation(async () => created())
    const info = jest.spyOn(toast, 'info')
    await nudgeFarol()

    act(() => openNudge({ mode: 'batch', targets: [farol] }))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(info).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Estas cobranças já estão sendo enviadas.'
      })
    )
    await wait(4000)
  })
})

describe('nudgeStore — "Desfazer" clicked after the send', () => {
  it('neither cancels the nudge nor lets the same GC be nudged again', async () => {
    jest.spyOn(global, 'fetch').mockImplementation(async () => created())
    const success = jest.spyOn(toast, 'success')
    const info = jest.spyOn(toast, 'info')
    // why: the list is never read again, so the GC stays in flight.
    const unsubscribe = onNudgesSent(() => new Promise(() => undefined))
    const nudge = () =>
      submitNudge({
        mode: 'single',
        targets: [farol],
        recipientIds: null,
        message: 'Mensagem fictícia'
      })
    const pass = () =>
      act(async () => {
        await jest.advanceTimersByTimeAsync(4000)
      })

    act(nudge)
    await pass()
    expect(nudgeCalls()).toHaveLength(1)

    act(() => success.mock.calls[0]?.[0].action?.onClick())
    act(nudge)
    await pass()
    expect(nudgeCalls()).toHaveLength(1)
    expect(info).toHaveBeenCalledTimes(1)
    unsubscribe()
  })
})

describe('nudgeStore — more nudges than toasts', () => {
  it('four nudges in a row: two toasts at a time, each sent 4 s after its own', async () => {
    jest.spyOn(global, 'fetch').mockImplementation(async () => created())
    const success = jest.spyOn(toast, 'success')
    const extra = { ...farol, groupId: 'gc-extra', groupName: 'GC Extra' }
    const pass = (ms: number) =>
      act(async () => {
        await jest.advanceTimersByTimeAsync(ms)
      })

    act(() => {
      for (const target of [farol, vidaNova, semear, extra])
        submitNudge({
          mode: 'single',
          targets: [target],
          recipientIds: null,
          message: 'Mensagem fictícia'
        })
    })
    expect(success).toHaveBeenCalledTimes(2)
    await pass(3999)
    expect(nudgeCalls()).toHaveLength(0)

    await pass(1)
    expect(nudgeCalls()).toHaveLength(2)
    expect(success).toHaveBeenCalledTimes(4)
    await pass(3999)
    expect(nudgeCalls()).toHaveLength(2)

    await pass(1)
    expect(nudgeCalls()).toHaveLength(4)
  })
})
