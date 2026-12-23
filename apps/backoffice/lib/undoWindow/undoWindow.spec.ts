import { toast } from '@church/ui/molecules/Toast'
import {
  openUndoWindow,
  resetUndoWindows,
  sendWaiting,
  undo,
  UNDO_WINDOW_MS
} from './undoWindow'

jest.mock('@church/ui/molecules/Toast', () => ({
  ...jest.requireActual('@church/ui/molecules/Toast'),
  toast: {
    success: jest.fn(jest.requireActual('~/test/toast').openAtOnce),
    dismiss: jest.fn()
  }
}))

const shown = () =>
  jest.mocked(toast.success).mock.calls.map(([{ title }]) => title)
const toastOf = (id: string) => {
  const call = jest
    .mocked(toast.success)
    .mock.calls.find(([params]) => params.id === id)
  if (!call) throw new Error(`no toast ${id}`)
  return call[0]
}

const open = (id: string, sent: Promise<boolean> = Promise.resolve(true)) => {
  const send = jest.fn(() => sent)
  const onUndo = jest.fn()
  openUndoWindow({ id, title: `Ação ${id}`, send, onUndo })
  return { send, onUndo }
}

beforeEach(() => {
  jest.useFakeTimers()
  jest.clearAllMocks()
})

afterEach(() => {
  resetUndoWindows()
  jest.useRealTimers()
})

describe('undoWindow — more actions than toasts', () => {
  it('the third waits for a slot and then has its whole window', () => {
    const first = open('1')
    const second = open('2')
    const third = open('3')
    expect(shown()).toEqual(['Ação 1', 'Ação 2'])

    jest.advanceTimersByTime(UNDO_WINDOW_MS)
    expect(first.send).toHaveBeenCalledTimes(1)
    expect(second.send).toHaveBeenCalledTimes(1)
    expect(shown()).toEqual(['Ação 1', 'Ação 2', 'Ação 3'])

    jest.advanceTimersByTime(UNDO_WINDOW_MS - 1)
    expect(third.send).not.toHaveBeenCalled()
    toastOf('3').action?.onClick()
    jest.advanceTimersByTime(UNDO_WINDOW_MS)
    expect(third.onUndo).toHaveBeenCalledTimes(1)
    expect(third.send).not.toHaveBeenCalled()
  })

  it('an undo frees the slot at once', () => {
    for (const id of ['1', '2', '3']) open(id)
    undo('1')
    expect(shown()).toEqual(['Ação 1', 'Ação 2', 'Ação 3'])
  })

  it('an action without a toast takes no slot', () => {
    const send = jest.fn(async () => true)
    open('1')
    open('2')
    openUndoWindow({ id: 'linha', send, onUndo: jest.fn() })

    jest.advanceTimersByTime(UNDO_WINDOW_MS)
    expect(send).toHaveBeenCalledTimes(1)
  })

  it('nothing is sent while the toast waits, and the window runs from it', () => {
    jest.mocked(toast.success).mockReturnValueOnce('na-fila')
    const { send } = open('1')
    jest.advanceTimersByTime(30_000)
    expect(send).not.toHaveBeenCalled()
    toastOf('1').onOpen?.()

    jest.advanceTimersByTime(UNDO_WINDOW_MS - 1)
    expect(send).not.toHaveBeenCalled()
    jest.advanceTimersByTime(1)
    expect(send).toHaveBeenCalledTimes(1)
  })

  it('a toast that opens after its window ended closes itself', () => {
    open('1')
    jest.advanceTimersByTime(UNDO_WINDOW_MS)
    jest.mocked(toast.dismiss).mockClear()

    toastOf('1').onOpen?.()
    expect(toast.dismiss).toHaveBeenCalledWith('1')
  })

  it('"Desfazer" after the send only closes the toast', () => {
    const { onUndo, send } = open('1')
    jest.advanceTimersByTime(UNDO_WINDOW_MS)

    toastOf('1').action?.onClick()
    expect(send).toHaveBeenCalledTimes(1)
    expect(onUndo).not.toHaveBeenCalled()
  })
})

describe('undoWindow — sendWaiting', () => {
  it('sends the shown and the queued at once, only once, and waits', async () => {
    const answer = Promise.withResolvers<boolean>()
    const windows = [open('1'), open('2'), open('3', answer.promise)]
    const settled = jest.fn()
    const result = sendWaiting()
    void result.then(settled)
    windows.forEach(({ send }) => expect(send).toHaveBeenCalledTimes(1))
    await jest.advanceTimersByTimeAsync(10)
    expect(settled).not.toHaveBeenCalled()

    answer.resolve(true)
    await expect(result).resolves.toBe(true)
    jest.advanceTimersByTime(UNDO_WINDOW_MS)
    windows.forEach(({ send }) => expect(send).toHaveBeenCalledTimes(1))
  })

  it('also waits for a send already on its way', async () => {
    open('1', Promise.resolve(false))
    jest.advanceTimersByTime(UNDO_WINDOW_MS)
    await expect(sendWaiting()).resolves.toBe(false)
  })

  it('a send that rejects counts as a failure', async () => {
    open('1', Promise.reject(new Error('falha')))
    await expect(sendWaiting()).resolves.toBe(false)
  })

  it('with nothing waiting it resolves true', async () => {
    await expect(sendWaiting()).resolves.toBe(true)
  })
})
