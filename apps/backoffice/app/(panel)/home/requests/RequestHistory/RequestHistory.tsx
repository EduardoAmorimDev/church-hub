import { Button } from '@church/ui/atoms/Button'
import { Icon } from '@church/ui/atoms/Icon'
import { ListItem } from '@church/ui/molecules/ListItem'
import { List, ListSection } from '@church/ui/organisms/List'
import { churchToday } from '~/lib/churchDate'
import { changesText, dayText, decisionText, fieldTag } from '~/lib/requestText'
import type { ChangeRequest, RequestDecision } from '~/types/requests'
import { fieldIcon } from '../fieldIcon'

type Decided = ChangeRequest & { decisao: RequestDecision }

const isDecided = (request: ChangeRequest): request is Decided =>
  request.decisao !== null

const dayOf = (iso: string) => churchToday(new Date(iso))

/** invariant: the server's order, latest decision first, is kept. */
function byDay(requests: ChangeRequest[]): Array<[string, Decided[]]> {
  const days = new Map<string, Decided[]>()
  for (const request of requests.filter(isDecided)) {
    const day = dayOf(request.decisao.decididaEm)
    days.set(day, [...(days.get(day) ?? []), request])
  }
  return [...days]
}

function Decision({
  className,
  decision
}: {
  className: string
  decision: RequestDecision
}) {
  return (
    <span className={className}>
      <span
        className={
          decision.resultado === 'recusada'
            ? 'text-size-50 text-danger'
            : 'text-size-50 text-positive'
        }
      >
        {decisionText(decision)}
      </span>
    </span>
  )
}

type Props = {
  requests: ChangeRequest[]
  total: number
  open: boolean
  now: Date
  onToggle: () => void
  onOpenRequest: (id: string) => void
}

export function RequestHistory({
  now,
  onOpenRequest,
  onToggle,
  open,
  requests,
  total
}: Props) {
  const today = churchToday(now)

  return (
    <section className="flex flex-col gap-3">
      <h3 className="m-0 flex">
        <Button
          aria-expanded={open}
          className="-ml-3"
          endIcon={<Icon name={open ? 'expand_less' : 'expand_more'} />}
          onClick={onToggle}
          size="small"
          variant="transparent"
        >
          {`Histórico · ${total}`}
        </Button>
      </h3>
      {open && requests.length > 0 && (
        <List>
          {byDay(requests).map(([day, items]) => (
            <ListSection
              headingLevel={4}
              key={day}
              title={
                day === today
                  ? 'Hoje'
                  : dayText(items[0]?.decisao.decididaEm ?? day)
              }
            >
              {items.map(request => (
                <ListItem
                  data-request-id={request.idSolicitacao}
                  key={request.idSolicitacao}
                  leading={
                    request.alteracoes[0] && (
                      <Icon name={fieldIcon(request.alteracoes[0])} />
                    )
                  }
                  onClick={() => onOpenRequest(request.idSolicitacao)}
                  subtitle={changesText(request.alteracoes)}
                  title={`${request.titulo} · ${request.alteracoes.map(fieldTag).join(', ')}`}
                  trailing={
                    <Decision
                      className="mobile-only:hidden"
                      decision={request.decisao}
                    />
                  }
                >
                  {/* why: beside the title it would truncate it on Mobile. */}
                  <Decision
                    className="tablet-up:hidden"
                    decision={request.decisao}
                  />
                </ListItem>
              ))}
            </ListSection>
          ))}
        </List>
      )}
    </section>
  )
}
