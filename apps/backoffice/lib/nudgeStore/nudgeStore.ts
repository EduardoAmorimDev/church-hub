'use client'

import { useSyncExternalStore } from 'react'
import { toast } from '@church/ui/molecules/Toast'
import {
  DEFAULT_NUDGE_TEMPLATE,
  fillNudgeMessage,
  groupLabel,
  joinNames
} from '~/lib/nudgeMessage'
import { openUndoWindow, resetUndoWindows } from '~/lib/undoWindow'
import { isRepeatedNudge, nudgeService } from '~/services/nudges'
import type { NudgeMode, NudgeTarget } from '~/types/nudge'

/** why: longer than the toast's 8 s, since nothing else tells it failed. */
const FAILURE_TOAST_MS = 30_000

const ALL_IN_FLIGHT = 'Estas cobranças já estão sendo enviadas.'
const ALL_SENT = 'Estas cobranças já foram enviadas.'

export type NudgeDraft = {
  key: number
  mode: NudgeMode
  /** invariant: the longest delay first; exactly one in `single`. */
  targets: NudgeTarget[]
  /** invariant: the leaders ticked in `single`; `null` is all of them. */
  recipientIds: string[] | null
  message: string
  /** invariant: failures of the last attempt; `null` before any. */
  failed: number | null
}

export type NudgeSubmission = Pick<
  NudgeDraft,
  'mode' | 'targets' | 'recipientIds' | 'message'
>

type Listener = () => void
/** invariant: may resolve once the late GCs were read again. */
type SentListener = () => unknown

let draft: NudgeDraft | null = null
let nextKey = 1
let nextToast = 1
const listeners = new Set<Listener>()
const sentListeners = new Set<SentListener>()
/** invariant: one entry per submission not undone, delivered or read back. */
const inFlight = new Set<NudgeSubmission>()
/** invariant: by failure toast, the GCs still to retry; one nudged again by
 * any path leaves, so an old toast never nudges its leaders twice. */
const failures = new Map<string, NudgeTarget[]>()

/** invariant: by GC, the `nextKey` when its last nudge was accepted, so a
 * modal whose key is lower was opened before it and must not nudge again. */
const acceptedAt = new Map<string, number>()

const NONE_IN_FLIGHT: ReadonlySet<string> = new Set()
let inFlightIds = NONE_IN_FLIGHT

const notify = () => listeners.forEach(listener => listener())

function setDraft(next: NudgeDraft | null): void {
  draft = next
  notify()
}

function setInFlight(
  submission: NudgeSubmission,
  next: NudgeSubmission | null
): void {
  inFlight.delete(submission)
  if (next) inFlight.add(next)
  inFlightIds = new Set(
    [...inFlight].flatMap(({ targets }) =>
      targets.map(({ groupId }) => groupId)
    )
  )
  notify()
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const getDraft = () => draft
const getServerDraft = () => null

export function useNudgeDraft(): NudgeDraft | null {
  return useSyncExternalStore(subscribe, getDraft, getServerDraft)
}

const getInFlight = () => inFlightIds
const getServerInFlight = () => NONE_IN_FLIGHT

/** invariant: the GCs with a nudge confirmed and not yet read back. */
export function useNudgesInFlight(): ReadonlySet<string> {
  return useSyncExternalStore(subscribe, getInFlight, getServerInFlight)
}

export function openNudge({
  mode,
  targets
}: {
  mode: NudgeMode
  targets: NudgeTarget[]
}): void {
  // why: inside the undo window a GC still reads as not nudged, and a batch
  // would nudge its leaders twice.
  const eligible =
    mode === 'batch'
      ? targets.filter(({ groupId }) => !inFlightIds.has(groupId))
      : targets
  const byDelay = [...eligible].sort((a, b) => b.lateDays - a.lateDays)
  const first = byDelay[0]
  if (!first) {
    if (targets.length > 0)
      toast.info({ id: ALL_IN_FLIGHT, title: ALL_IN_FLIGHT })
    return
  }
  setDraft({
    key: nextKey++,
    mode,
    targets: mode === 'single' ? [first] : byDelay,
    recipientIds: null,
    message:
      mode === 'single'
        ? fillNudgeMessage(DEFAULT_NUDGE_TEMPLATE, first)
        : DEFAULT_NUDGE_TEMPLATE,
    failed: null
  })
}

export function closeNudge(): void {
  setDraft(null)
}

/** why: a spec that drops the timers would leave its GCs in flight. */
export function resetNudges(): void {
  resetUndoWindows()
  inFlight.clear()
  failures.clear()
  acceptedAt.clear()
  inFlightIds = NONE_IN_FLIGHT
  setDraft(null)
}

/** invariant: fires once per submission with at least one nudge accepted. */
export function onNudgesSent(listener: SentListener): () => void {
  sentListeners.add(listener)
  return () => sentListeners.delete(listener)
}

const recipientsOf = (
  { leaders }: NudgeTarget,
  { recipientIds }: NudgeSubmission
) =>
  recipientIds
    ? leaders.filter(leader => recipientIds.includes(leader.id))
    : leaders

function sentTitle(submission: NudgeSubmission): string {
  const { mode, targets } = submission
  if (mode === 'single') {
    const names = targets.flatMap(target =>
      recipientsOf(target, submission).map(leader => leader.name)
    )
    return `Cobrança enviada para ${joinNames(names)}.`
  }
  return targets.length === 1
    ? '1 líder cobrado'
    : `${targets.length} líderes cobrados`
}

// why: another GC's modal is open and may hold typed text, so the failure
// waits in a toast instead of replacing it.
function toastFailure(failed: NudgeSubmission): void {
  const { targets } = failed
  const [first] = targets
  const id = `nudge-failed-${nextToast++}`
  failures.set(id, targets)
  toast.error({
    id,
    title:
      first && targets.length === 1
        ? `Não foi possível enviar a cobrança do ${groupLabel(first.groupName)}.`
        : `Não foi possível enviar ${targets.length} cobranças.`,
    autoClose: FAILURE_TOAST_MS,
    action: {
      label: 'Tentar novamente',
      onClick: () => {
        toast.dismiss(id)
        const left = failures.get(id)
        failures.delete(id)
        if (left) send({ ...failed, targets: left })
      }
    }
  })
}

function toastRepeated(targets: NudgeTarget[]): void {
  const [first] = targets
  if (!first) return
  toast.info({
    id: `nudge-repeated-${nextToast++}`,
    title:
      targets.length === 1
        ? `O ${groupLabel(first.groupName)} acabou de ser cobrado.`
        : `${targets.length} GCs acabaram de ser cobrados.`,
    description: 'Espere alguns minutos para cobrar de novo.'
  })
}

/** invariant: resolves after the list was read again, with `false` when any
 * nudge failed. */
async function deliver(submission: NudgeSubmission): Promise<boolean> {
  const results = await Promise.allSettled(
    submission.targets.map(target =>
      nudgeService.send({
        groupId: target.groupId,
        message: fillNudgeMessage(submission.message, target),
        recipientIds: recipientsOf(target, submission).map(leader => leader.id)
      })
    )
  )
  const wasRepeated = (index: number) => {
    const result = results[index]
    return result?.status === 'rejected' && isRepeatedNudge(result.reason)
  }
  // why: a repeated GC was nudged, so it follows the accepted ones and the
  // list read again shows by whom.
  toastRepeated(submission.targets.filter((_target, i) => wasRepeated(i)))
  const failedTargets = submission.targets.filter(
    (_target, index) =>
      results[index]?.status === 'rejected' && !wasRepeated(index)
  )
  // why: what failed can be retried at once; only what went out waits for the
  // list to be read again.
  const accepted = {
    ...submission,
    targets: submission.targets.filter(
      target => !failedTargets.includes(target)
    )
  }
  accepted.targets.forEach(({ groupId }) => acceptedAt.set(groupId, nextKey))
  setInFlight(submission, accepted)
  const reread =
    failedTargets.length < submission.targets.length
      ? [...sentListeners].map(listener => listener())
      : []
  const done = Promise.allSettled(reread).then(() => {
    setInFlight(accepted, null)
    return failedTargets.length === 0
  })
  if (failedTargets.length > 0 && draft)
    toastFailure({ ...submission, targets: failedTargets })
  else if (failedTargets.length > 0)
    setDraft({
      key: nextKey++,
      mode: submission.mode,
      targets: failedTargets,
      recipientIds: submission.recipientIds,
      message: submission.message,
      failed: failedTargets.length
    })
  return done
}

export function submitNudge(
  submission: NudgeSubmission,
  modalKey?: number
): void {
  setDraft(null)
  send(submission, modalKey)
}

// invariant: the only way out for a nudge, so no path repeats a GC.
function send(asked: NudgeSubmission, modalKey = nextKey): void {
  const idle = asked.targets.filter(({ groupId }) => !inFlightIds.has(groupId))
  const submission = {
    ...asked,
    targets: idle.filter(
      ({ groupId }) => (acceptedAt.get(groupId) ?? 0) <= modalKey
    )
  }
  if (submission.targets.length === 0) {
    const title = idle.length > 0 ? ALL_SENT : ALL_IN_FLIGHT
    toast.info({ id: title, title })
    return
  }
  const sending = new Set(submission.targets.map(({ groupId }) => groupId))
  for (const [id, targets] of failures) {
    const left = targets.filter(({ groupId }) => !sending.has(groupId))
    if (left.length > 0) failures.set(id, left)
    else {
      failures.delete(id)
      toast.dismiss(id)
    }
  }
  setInFlight(submission, submission)
  openUndoWindow({
    id: `nudge-${nextToast++}`,
    title: sentTitle(submission),
    send: () => deliver(submission),
    onUndo: () => setInFlight(submission, null)
  })
}
