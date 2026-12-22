'use client'

import { useSyncExternalStore } from 'react'
import { toast } from '@church/ui/molecules/Toast'
import {
  DEFAULT_NUDGE_TEMPLATE,
  fillNudgeMessage,
  joinNames
} from '~/lib/nudgeMessage'
import { nudgeService } from '~/services/nudges'
import type { NudgeMode, NudgeTarget } from '~/types/nudge'

export const UNDO_WINDOW_MS = 4000

const ALL_IN_FLIGHT = 'Estas cobranças já estão sendo enviadas.'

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
const draftListeners = new Set<Listener>()
const sentListeners = new Set<SentListener>()
/** invariant: one entry per submission not undone, delivered or read back. */
const inFlight = new Set<NudgeSubmission>()

const isInFlight = (groupId: string): boolean =>
  [...inFlight].some(({ targets }) =>
    targets.some(target => target.groupId === groupId)
  )

function setDraft(next: NudgeDraft | null): void {
  draft = next
  draftListeners.forEach(listener => listener())
}

function subscribe(listener: Listener): () => void {
  draftListeners.add(listener)
  return () => draftListeners.delete(listener)
}

const getDraft = () => draft
const getServerDraft = () => null

export function useNudgeDraft(): NudgeDraft | null {
  return useSyncExternalStore(subscribe, getDraft, getServerDraft)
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
      ? targets.filter(({ groupId }) => !isInFlight(groupId))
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
  inFlight.clear()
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

async function deliver(submission: NudgeSubmission): Promise<void> {
  const results = await Promise.allSettled(
    submission.targets.map(target =>
      nudgeService.send({
        groupId: target.groupId,
        message: fillNudgeMessage(submission.message, target),
        recipientIds: recipientsOf(target, submission).map(leader => leader.id)
      })
    )
  )
  const failedTargets = submission.targets.filter(
    (_target, index) => results[index]?.status === 'rejected'
  )
  const reread =
    failedTargets.length < submission.targets.length
      ? [...sentListeners].map(listener => listener())
      : []
  void Promise.allSettled(reread).then(() => inFlight.delete(submission))
  if (failedTargets.length === 0) return
  setDraft({
    key: nextKey++,
    mode: submission.mode,
    targets: failedTargets,
    recipientIds: submission.recipientIds,
    message: submission.message,
    failed: failedTargets.length
  })
}

/**
 * hazard: the send lives only in this tab's timer; closing or reloading the
 * tab inside the window drops it (task Decided: client-side undo).
 */
export function submitNudge(submission: NudgeSubmission): void {
  setDraft(null)
  inFlight.add(submission)
  const toastId = `nudge-${nextToast++}`
  const timer = setTimeout(() => {
    toast.dismiss(toastId)
    void deliver(submission)
  }, UNDO_WINDOW_MS)
  toast.success({
    id: toastId,
    title: sentTitle(submission),
    action: {
      label: 'Desfazer',
      onClick: () => {
        clearTimeout(timer)
        inFlight.delete(submission)
        toast.dismiss(toastId)
      }
    }
  })
}
