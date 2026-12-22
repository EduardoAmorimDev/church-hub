'use client'

import { NudgeModal } from '../nudge/NudgeModal'
import { closeNudge, submitNudge, useNudgeDraft } from '~/lib/nudgeStore'

/** invariant: mounted once in the panel shell, so a failed nudge can reopen on any route. */
export function NudgeHost() {
  const draft = useNudgeDraft()
  if (!draft) return null
  return (
    <NudgeModal
      key={draft.key}
      draft={draft}
      onClose={closeNudge}
      onSubmit={submission => submitNudge(submission, draft.key)}
    />
  )
}
