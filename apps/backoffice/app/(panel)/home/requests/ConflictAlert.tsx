import { Alert } from '@church/ui/molecules/Alert'
import { conflictText } from '~/lib/requestText'
import type { RequestChange } from '~/types/requests'

export function ConflictAlert({ change }: { change: RequestChange }) {
  const conflict = conflictText(change)
  return conflict ? (
    <Alert className="max-w-none" title={conflict} variant="warning" />
  ) : null
}
