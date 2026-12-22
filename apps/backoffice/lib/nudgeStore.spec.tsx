import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { toast } from '@church/ui/molecules/Toast'
import { NudgeHost } from '~/app/(panel)/NudgeHost'
import { closeNudge, onNudgesSent, openNudge } from './nudgeStore'
import { farol, semear } from '~/test/nudge'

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
})

afterEach(() => {
  act(() => closeNudge())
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
