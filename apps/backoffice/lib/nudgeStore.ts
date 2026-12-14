'use client'

import { useSyncExternalStore } from 'react'
import { toast } from '@church/ui/molecules/Toast'
import { DEFAULT_NUDGE_TEMPLATE, fillNudgeMessage } from '~/lib/nudgeMessage'
import { nudgeService } from '~/services/nudges'
import type { NudgeMode, NudgeTarget } from '~/types/nudge'

export const UNDO_WINDOW_MS = 4000

export type NudgeDraft = {
  key: number
  mode: NudgeMode
  /** invariant: only targets with a `reportId`, the latest first. */
  targets: NudgeTarget[]
  message: string
  /** invariant: failures of the last attempt; `null` before any. */
  failed: number | null
}

export type NudgeSubmission = {
  mode: NudgeMode
  targets: NudgeTarget[]
  message: string
}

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

function sendable(targets: NudgeTarget[]): NudgeTarget[] {
  return targets
    .filter(target => target.reportId !== null)
    .sort((a, b) => b.lateDays - a.lateDays)
}

export function openNudge({
  mode,
  targets
}: {
  mode: NudgeMode
  targets: NudgeTarget[]
}): void {
  const eligible = sendable(targets)
  const first = eligible[0]
  if (!first) return
  setDraft({
    key: nextKey++,
    mode,
    targets: mode === 'single' ? [first] : eligible,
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

/** invariant: fires only when every nudge of a submission succeeded. */
export function onNudgesSent(listener: Listener): () => void {
  sentListeners.add(listener)
  return () => sentListeners.delete(listener)
}

function sentTitle({ mode, targets }: NudgeSubmission): string {
  if (mode === 'single')
    return `Cobrança enviada para ${targets[0]?.leaderName}.`
  return targets.length === 1
    ? '1 líder cobrado'
    : `${targets.length} líderes cobrados`
}

async function deliver(submission: NudgeSubmission): Promise<void> {
  const results = await Promise.allSettled(
    submission.targets.map(target =>
      nudgeService.send({
        // invariant: `sendable` kept only targets with a report.
        reportId: target.reportId ?? '',
        message: fillNudgeMessage(submission.message, target)
      })
    )
  )
  const failedTargets = submission.targets.filter(
    (_target, index) => results[index]?.status === 'rejected'
  )
  if (failedTargets.length === 0) {
    sentListeners.forEach(listener => listener())
    return
  }
  setDraft({
    key: nextKey++,
    mode: submission.mode,
    targets: failedTargets,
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
