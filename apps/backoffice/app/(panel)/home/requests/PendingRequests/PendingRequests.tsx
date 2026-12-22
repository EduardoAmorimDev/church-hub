import { Checkbox } from '@church/ui/atoms/Checkbox'
import { Typography } from '@church/ui/atoms/Typography'
import { Alert } from '@church/ui/molecules/Alert'
import { approvedText, fieldName } from '~/lib/requestText'
import { undoDecision, type RequestHold } from '~/lib/requestsStore'
import type { ChangeRequest } from '~/types/requests'
import { RequestRow } from '../RequestRow'

type Props = {
  /** invariant: the pending ones plus, in their place, those just approved. */
  rows: ChangeRequest[]
  /** why: by request id, the approvals that can still be undone. */
  alerts: ReadonlyMap<string, RequestHold>
  total: number
  now: Date
  selectable: ChangeRequest[]
  selected: ChangeRequest[]
  onSelect: (ids: string[], selected: boolean) => void
  onApprove: (request: ChangeRequest, element: HTMLElement) => void
  onRefuse: (request: ChangeRequest, element: HTMLElement) => void
  onReview: (request: ChangeRequest) => void
  onUndo: (request: ChangeRequest) => void
}

const idsOf = (requests: ChangeRequest[]) =>
  requests.map(({ idSolicitacao }) => idSolicitacao)

function ApprovedRow({
  hold,
  onUndo,
  request
}: {
  hold: RequestHold
  onUndo: () => void
  request: ChangeRequest
}) {
  const [change] = request.alteracoes
  if (!change) return null
  return (
    <li data-request-id={request.idSolicitacao}>
      <Alert
        actions={[
          {
            'aria-label': `Desfazer ${fieldName(change)} de ${request.titulo}`,
            label: 'Desfazer',
            onClick: () => {
              onUndo()
              undoDecision(hold.key)
            }
          }
        ]}
        className="max-w-none"
        layout={hold.rowAlert ?? 'stacked'}
        live
        title={approvedText(change, request.titulo)}
      />
    </li>
  )
}

export function PendingRequests({
  alerts,
  now,
  onApprove,
  onRefuse,
  onReview,
  onSelect,
  onUndo,
  rows,
  selectable,
  selected,
  total
}: Props) {
  const all = selectable.length > 0 && selected.length === selectable.length
  const selectedIds = new Set(idsOf(selected))

  return (
    <section className="flex flex-col gap-3">
      <Typography as="h3" className="text-primary m-0" variant="h4">
        {`Pendentes · ${total}`}
      </Typography>
      {selectable.length > 0 && (
        <Checkbox
          checked={all}
          indeterminate={selected.length > 0 && !all}
          label={
            selectable.length === 1
              ? 'Selecionar o pedido de um campo'
              : `Selecionar os ${selectable.length} pedidos de um campo`
          }
          onCheckedChange={() => onSelect(idsOf(selectable), !all)}
          size="medium"
        />
      )}
      {rows.length === 0 ? (
        <Typography className="text-secondary m-0" variant="p2">
          Nenhuma solicitação pendente
        </Typography>
      ) : (
        <ul
          aria-label="Solicitações pendentes"
          className="m-0 flex list-none flex-col gap-3 p-0"
        >
          {rows.map(request => {
            const hold = alerts.get(request.idSolicitacao)
            return hold ? (
              <ApprovedRow
                hold={hold}
                key={`approved-${request.idSolicitacao}`}
                onUndo={() => onUndo(request)}
                request={request}
              />
            ) : (
              <RequestRow
                key={request.idSolicitacao}
                now={now}
                onApprove={element => onApprove(request, element)}
                onRefuse={element => onRefuse(request, element)}
                onReview={() => onReview(request)}
                onSelect={isSelected =>
                  onSelect([request.idSolicitacao], isSelected)
                }
                request={request}
                selected={selectedIds.has(request.idSolicitacao)}
              />
            )
          })}
        </ul>
      )}
    </section>
  )
}
