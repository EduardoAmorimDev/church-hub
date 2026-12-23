import { act, render, screen } from '@testing-library/react'
import { toast, ToastContainer } from '@church/ui/molecules/Toast'
import { finishToastExits } from '~/test/toast'
import { openUndoWindow, resetUndoWindows, UNDO_WINDOW_MS } from './undoWindow'

/** invariant: how precisely the spec sees the toast appear, in ms. */
const STEP = 10

const advance = (ms: number) =>
  act(async () => {
    await jest.advanceTimersByTimeAsync(ms)
  })

beforeEach(() => {
  jest.useFakeTimers()
})

afterEach(() => {
  act(() => resetUndoWindows())
  jest.clearAllTimers()
  jest.useRealTimers()
})

describe('undoWindow — with the real toasts', () => {
  it('waits for an error toast to free the slot, then gives the whole 4 s', async () => {
    render(<ToastContainer />)
    const send = jest.fn(async () => true)
    act(() => {
      toast.error({ id: 'erro-1', title: 'Erro 1', autoClose: 30_000 })
      toast.error({ id: 'erro-2', title: 'Erro 2', autoClose: 30_000 })
      openUndoWindow({ id: 'acao', title: 'Ação', send, onUndo: jest.fn() })
    })
    await advance(20_000)
    expect(screen.getByText('Erro 1')).toBeInTheDocument()
    expect(screen.getByText('Erro 2')).toBeInTheDocument()
    expect(screen.queryByText('Ação')).toBeNull()
    expect(send).not.toHaveBeenCalled()

    act(() => toast.dismiss('erro-1'))
    finishToastExits()
    // why: the box still collapses for a moment after its exit animation.
    const undoButton = () => screen.queryByRole('button', { name: 'Desfazer' })
    for (let ms = 0; ms < 1000 && !undoButton(); ms += STEP) await advance(STEP)
    expect(undoButton()).toBeInTheDocument()
    expect(send).not.toHaveBeenCalled()

    await advance(UNDO_WINDOW_MS - STEP)
    expect(send).not.toHaveBeenCalled()
    await advance(STEP)
    expect(send).toHaveBeenCalledTimes(1)
  })
})
