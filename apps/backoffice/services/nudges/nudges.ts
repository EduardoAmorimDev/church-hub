import { apiFetch, HttpError } from '~/lib/http'
import type { NudgeRequest } from '~/types/nudge'

/**
 * invariant: rejects on any failure, a 204 (GC gone) included; errors
 * are never toasted, the nudge modal shows them.
 */
async function send(nudge: NudgeRequest): Promise<void> {
  const result = await apiFetch(
    '/api/nudges',
    { method: 'POST', body: JSON.stringify(nudge) },
    { toastErrors: false }
  )
  if (result === null) throw new Error('Nudge target no longer exists')
}

/** invariant: a 429 means the GC was nudged minutes ago (contract §4), so it
 * is not a failure to retry. */
export const isRepeatedNudge = (error: unknown): boolean =>
  error instanceof HttpError && error.status === 429

export const nudgeService = { send }
