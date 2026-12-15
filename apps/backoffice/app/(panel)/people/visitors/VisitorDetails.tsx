'use client'

import { ReactNode, useId, useState } from 'react'
import { Avatar } from '@church/ui/atoms/Avatar'
import { Badge } from '@church/ui/atoms/Badge'
import { Button, buttonBase } from '@church/ui/atoms/Button'
import { Icon } from '@church/ui/atoms/Icon'
import { Alert } from '@church/ui/molecules/Alert'
import { KeyValue, KeyValueList } from '@church/ui/molecules/KeyValue'
import { Table, type ColumnDefinition } from '@church/ui/organisms/Table'
import { formatIsoDate } from '~/lib/format'
import type { Visit, VisitorDetail, VisitPlace } from '~/types/visitors'

const HISTORY_COLUMNS: ReadonlyArray<ColumnDefinition> = [
  { id: 'date', header: 'Data', reorderable: false },
  { id: 'place', header: 'Onde', reorderable: false },
  { id: 'registeredBy', header: 'Registrado por', reorderable: false }
]

// invariant: criterion 24 — a GC visit reads as the GC's own name.
const PLACE_LABEL: Record<Exclude<VisitPlace, 'gc'>, string> = {
  culto: 'Culto',
  app: 'Registrada pelo App'
}

const placeOf = (visit: Visit) =>
  visit.local === 'gc'
    ? (visit.nomeGrupoCrescimento ?? 'GC')
    : PLACE_LABEL[visit.local]

// why: an `<a>` that opens a new tab cannot be the DS `Button`, so it takes
// the small ghost Button's look from the same variants.
const LINK_CLASS = buttonBase({
  color: 'neutral',
  variant: 'ghost',
  className: 'h-10 gap-1 rounded-lg px-3 py-2 text-size-50 font-medium'
})

type SectionProps = {
  title: string
  count: number
  collapsible?: boolean
  children: ReactNode
}

function DetailSection({
  title,
  count,
  collapsible = false,
  children
}: SectionProps) {
  const [open, setOpen] = useState(true)
  const titleId = useId()
  const contentId = useId()

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <h3 className="text-size-75 m-0 font-semibold" id={titleId}>
          {title}
        </h3>
        <Badge color="neutral">{String(count)}</Badge>
        {collapsible && (
          <Button
            aria-controls={contentId}
            aria-expanded={open}
            className="ml-auto"
            color="neutral"
            onClick={() => setOpen(value => !value)}
            size="small"
            variant="transparent"
          >
            {open ? 'Recolher' : 'Expandir'}
          </Button>
        )}
      </div>
      {open && <div id={contentId}>{children}</div>}
    </section>
  )
}

type Props = {
  visitor: VisitorDetail
  /** why: "Abrir cadastro" of a possible duplicate swaps the drawer to it. */
  onOpenVisitor?: (id: string) => void
}

/** The drawer's read view (criteria 22–26). */
export function VisitorDetails({ visitor, onOpenVisitor }: Props) {
  const place = [visitor.bairro, visitor.cidade]
    .filter((part): part is string => Boolean(part))
    .join(' · ')
  const duplicateOf = visitor.possivelDuplicataDe

  return (
    <>
      <div className="flex items-center gap-4">
        <Avatar alt={visitor.nome} decorative size="large" src="" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-size-200 m-0 font-semibold">{visitor.nome}</p>
            {visitor.novo && <Badge color="blue">Novo</Badge>}
          </div>
          {place && <p className="text-size-50 text-secondary m-0">{place}</p>}
        </div>
        {visitor.whatsappUrl && (
          <a
            className={LINK_CLASS}
            href={visitor.whatsappUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            <Icon className="text-current" name="chat" size="small" />
            WhatsApp
          </a>
        )}
      </div>
      {duplicateOf && (
        <Alert
          actions={
            duplicateOf.tipo === 'visitante' && onOpenVisitor
              ? [
                  {
                    label: 'Abrir cadastro',
                    onClick: () => onOpenVisitor(duplicateOf.idPessoa)
                  }
                ]
              : undefined
          }
          layout="inline"
          title={`Possível duplicata de ${duplicateOf.nome}`}
          variant="warning"
        />
      )}
      <KeyValueList className="m-0 flex flex-col gap-2">
        <KeyValue
          label="Primeira visita"
          value={formatIsoDate(visitor.primeiraVisita)}
        />
        <KeyValue label="Visitas" value={String(visitor.totalVisitas)} />
        <KeyValue
          label="Chegou por"
          value={
            visitor.origem === 'app' ? 'Registro pelo App' : 'Sem registro'
          }
        />
        <KeyValue
          label="GC de interesse"
          value={
            visitor.grupoCrescimento ? (
              visitor.grupoCrescimento.nome
            ) : (
              <span className="text-secondary">Sem GC</span>
            )
          }
        />
      </KeyValueList>
      <DetailSection
        collapsible
        count={visitor.historico.length}
        title="Histórico de visitas"
      >
        <Table
          caption="Histórico de visitas"
          captionHidden
          columns={HISTORY_COLUMNS}
          rows={visitor.historico.map((visit, index) => ({
            id: `${visit.data}-${index}`,
            cells: {
              date: { type: 'default', label: formatIsoDate(visit.data) },
              place: { type: 'default', label: placeOf(visit) },
              registeredBy: {
                type: 'default',
                label: visit.registradoPor ?? '—'
              }
            }
          }))}
        />
      </DetailSection>
      <DetailSection count={0} title="Observações">
        <p className="text-size-50 text-secondary m-0">Sem observações.</p>
      </DetailSection>
      <DetailSection count={0} title="Arquivos">
        <p className="text-size-50 text-secondary m-0">
          Nenhum arquivo anexado.
        </p>
      </DetailSection>
    </>
  )
}
