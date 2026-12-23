'use client'

import { toast, TOAST_LIMIT } from '@church/ui/molecules/Toast'

export const UNDO_WINDOW_MS = 4000

export type UndoWindow = {
  id: string
  /** invariant: without a title the caller shows its own "Desfazer". */
  title?: string
  autoClose?: number
  /** invariant: never rejects; `false` when any part was not delivered. */
  send: () => Promise<boolean>
  onUndo: () => void
}

/** invariant: `asked` once its toast was requested or, without one, its timer
 * started; `timer` runs only while "Desfazer" can be clicked. */
type Entry = UndoWindow & {
  asked: boolean
  timer: ReturnType<typeof setTimeout> | null
}

/** invariant: by id, in the order they were asked; one leaves when it is sent
 * or undone, so whoever is here can still be undone. */
const waiting = new Map<string, Entry>()
const sending = new Set<Promise<boolean>>()

function deliver(entry: Entry): Promise<boolean> {
  if (entry.timer) clearTimeout(entry.timer)
  waiting.delete(entry.id)
  if (entry.title) toast.dismiss(entry.id)
  const sent = entry.send().catch(() => false)
  sending.add(sent)
  void sent.then(() => sending.delete(sent))
  return sent
}

function start(entry: Entry): void {
  entry.timer = setTimeout(() => {
    void deliver(entry)
    startNext()
  }, UNDO_WINDOW_MS)
}

function show({ autoClose, id, title }: UndoWindow): void {
  if (!title) return
  toast.success({
    id,
    title,
    autoClose,
    // why: the toast may wait behind another one (an error stays for 30 s);
    // nothing is sent before its "Desfazer" was on screen for the window.
    onOpen: () => {
      const entry = waiting.get(id)
      if (!entry) toast.dismiss(id)
      else if (!entry.timer) start(entry)
    },
    action: { label: 'Desfazer', onClick: () => undo(id) }
  })
}

// why: a toast in the DS queue cannot be dismissed, so the ones past
// TOAST_LIMIT are asked for only when a window ends.
function startNext(): void {
  const entries = [...waiting.values()]
  let shown = entries.filter(({ asked, title }) => asked && title).length
  for (const entry of entries) {
    if (entry.asked || (entry.title && shown >= TOAST_LIMIT)) continue
    entry.asked = true
    if (entry.title) {
      shown += 1
      show(entry)
    } else start(entry)
  }
}

/**
 * hazard: the send lives only in this tab; closing or reloading it before the
 * window ends drops it (client-side undo), and nothing is stored.
 */
export function openUndoWindow(undoWindow: UndoWindow): void {
  waiting.set(undoWindow.id, { ...undoWindow, asked: false, timer: null })
  startNext()
}

/** invariant: past the window it only closes the toast it came from. */
export function undo(id: string): void {
  const entry = waiting.get(id)
  if (!entry || entry.title) toast.dismiss(id)
  if (!entry) return
  if (entry.timer) clearTimeout(entry.timer)
  waiting.delete(id)
  entry.onUndo()
  startNext()
}

/** Sends everything still in its window and waits for what is on its way;
 * resolves `false` when any of it failed. */
export async function sendWaiting(): Promise<boolean> {
  for (const entry of [...waiting.values()]) void deliver(entry)
  const results = await Promise.all([...sending])
  return results.every(Boolean)
}

/** why: the module outlives a screen; the specs start each case empty. */
export function resetUndoWindows(): void {
  for (const { id, timer, title } of waiting.values()) {
    if (timer) clearTimeout(timer)
    if (title) toast.dismiss(id)
  }
  waiting.clear()
  sending.clear()
}
