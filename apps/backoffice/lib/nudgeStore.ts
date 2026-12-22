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

let draft: NudgeDraft | null = null
let nextKey = 1
let nextToast = 1
const draftListeners = new Set<Listener>()
const sentListeners = new Set<Listener>()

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
  const byDelay = [...targets].sort((a, b) => b.lateDays - a.lateDays)
  const first = byDelay[0]
  if (!first) return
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

/** invariant: fires once per submission with at least one nudge accepted. */
export function onNudgesSent(listener: Listener): () => void {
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
  if (failedTargets.length < submission.targets.length)
    sentListeners.forEach(listener => listener())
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
        toast.dismiss(toastId)
      }
    }
  })
}
