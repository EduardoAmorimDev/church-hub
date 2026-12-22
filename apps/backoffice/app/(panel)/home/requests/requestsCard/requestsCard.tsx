import {
  isOldAge,
  REQUESTS_TITLE,
  summaryContext,
  type RequestsRole
} from '~/lib/requestText'
import type { RequestsSummary } from '~/types/requests'
import { TaskCard } from '~/app/(panel)/home/TaskCard'
import type { GridCard } from '~/app/(panel)/home/TaskGrid'

const CARD = { id: 'requests', kind: 'requests' } as const

export const requestsLoadingCard: GridCard = {
  ...CARD,
  render: size => <TaskCard size={size} state="loading" />
}

export const requestsErrorCard = (
  role: RequestsRole,
  onRetry: () => void
): GridCard => ({
  ...CARD,
  render: size => (
    <TaskCard
      onRetry={onRetry}
      size={size}
      state="error"
      title={REQUESTS_TITLE[role].card}
    />
  )
})

/** invariant: `null` with nothing pending, when the card leaves (Unresolved 5). */
export function requestsCard(
  role: RequestsRole,
  summary: RequestsSummary,
  onOpen: () => void
): GridCard | null {
  const { maisAntigaHaDias, primeiras, total } = summary
  if (total === 0) return null
  const context = summaryContext(role, summary)
  return {
    ...CARD,
    render: size => (
      <TaskCard
        actionLabel="Revisar"
        chips={primeiras.map(({ campo, idSolicitacao, titulo }) => ({
          id: idSolicitacao,
          label: `${titulo} · ${campo}`
        }))}
        context={
          isOldAge(maisAntigaHaDias ?? 0) ? (
            <span className="text-attention">{context}</span>
          ) : (
            context
          )
        }
        count={total}
        linkLabel={`Ver as ${total}`}
        more={Math.max(0, total - primeiras.length)}
        onAction={onOpen}
        onOpen={onOpen}
        people={primeiras.map(({ titulo }) => ({ name: titulo }))}
        size={size}
        title={REQUESTS_TITLE[role].card}
      />
    )
  }
}
