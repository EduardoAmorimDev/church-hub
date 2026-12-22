'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { Avatar } from '@church/ui/atoms/Avatar'
import { Badge, type BadgeProps } from '@church/ui/atoms/Badge'
import { Button } from '@church/ui/atoms/Button'
import { Checkbox } from '@church/ui/atoms/Checkbox'
import { Chip } from '@church/ui/atoms/Chip'
import { Icon, type IconName } from '@church/ui/atoms/Icon'
import { Tag } from '@church/ui/atoms/Tag'
import { Typography } from '@church/ui/atoms/Typography'
import { tv } from '@church/ui/lib/tailwind-variants'
import { dateTimeText, fieldTag, OUTCOME_TEXT } from '~/lib/requestText'
import type {
  ChangeRequest,
  ChangeRequestDetail,
  RequestChange,
  RequestField,
  RequestKind,
  RequestOutcome
} from '~/types/requests'
import { ChangeValue } from '../ChangeValue'
import { fieldIcon } from '../fieldIcon'

/** invariant: how long a chip keeps its block outlined (criterion 37). */
export const BLOCK_HIGHLIGHT_MS = 1000

const KIND_TEXT: Record<RequestKind, string> = {
  perfil: 'Alteração de perfil',
  gc: 'Edição de GC'
}

const OUTCOME_COLOR: Record<RequestOutcome, BadgeProps['color']> = {
  aprovada: 'green',
  recusada: 'red',
  parcial: 'yellow'
}

const detail = tv({
  slots: {
    block: [
      'flex items-start gap-3 rounded-xl border bg-surface p-4',
      'transition duration-150 ease-out'
    ],
    // why: Figma `_org_painel_drawer_identity` (829:66642) splits it 5 to 6.
    identity: [
      'grid gap-x-3 rounded-2xl border border-default bg-surface p-2',
      'tablet-up:grid-cols-11'
    ],
    person: [
      'flex min-w-0 flex-col gap-3 rounded-xl bg-hover p-4',
      'tablet-up:col-span-5'
    ],
    attributes: [
      'm-0 flex min-w-0 flex-col justify-center px-4 py-2',
      'tablet-up:col-span-6'
    ],
    attribute: 'flex items-start gap-2 py-2',
    attributeLabel: [
      'flex w-32 shrink-0 items-center gap-2',
      'text-size-50 text-secondary'
    ],
    attributeValue: [
      'm-0 min-w-0 flex-1 wrap-break-word',
      'text-size-50 text-primary'
    ],
    footer: 'flex w-full flex-col gap-3',
    // why: on Mobile the primary, last in the DOM, goes on top (criterion 60).
    actions: [
      'flex justify-center gap-4',
      'mobile-only:flex-col-reverse mobile-only:items-stretch mobile-only:gap-2'
    ]
  },
  variants: {
    highlighted: {
      true: { block: 'border-accent-solid' },
      false: { block: 'border-default' }
    },
    refused: { true: { block: 'opacity-55' }, false: {} }
  },
  defaultVariants: { highlighted: false, refused: false }
})

type BlockProps = {
  change: RequestChange
  name: string
  /** invariant: absent when the block has no checkbox (one field, decided). */
  checked?: boolean
  decided: boolean
  highlighted: boolean
  onToggle: (checked: boolean) => void
}

function ChangeBlock({
  change,
  checked,
  decided,
  highlighted,
  name,
  onToggle
}: BlockProps) {
  const noteId = useId()
  const refused = checked === false
  const slots = detail({ highlighted, refused })
  const label = fieldTag(change)

  return (
    <div className={slots.block()} data-field={change.campo}>
      {checked !== undefined && (
        <Checkbox
          aria-describedby={refused ? noteId : undefined}
          aria-label={`${label} de ${name}`}
          checked={checked}
          onCheckedChange={onToggle}
          size="medium"
        />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-1">
          <h4 className="m-0 flex">
            <Tag startIcon={<Icon name={fieldIcon(change)} />}>{label}</Tag>
          </h4>
          {refused && (
            <span className="text-size-50 text-secondary" id={noteId}>
              · não será aprovado
            </span>
          )}
        </div>
        <ChangeValue change={change} decided={decided} />
      </div>
    </div>
  )
}

type Attribute = { icon: IconName; label: string; value: string }

// why: Figma 829:66371 leaves the member's glyphs in this panel, and its note
// 10 says the code differs there, so each attribute has an icon of its own.
function attributesOf({
  decisao,
  enviadaEm,
  tipo
}: ChangeRequestDetail): Attribute[] {
  const attributes: Attribute[] = [
    { icon: 'edit', label: 'Tipo', value: KIND_TEXT[tipo] },
    { icon: 'event', label: 'Enviada em', value: dateTimeText(enviadaEm) },
    // invariant: the contract's only `origem` is `app` (§4).
    { icon: 'mobile', label: 'Origem', value: 'App IBFC' }
  ]
  if (!decisao) return attributes
  attributes.push(
    { icon: 'person', label: 'Decidida por', value: decisao.decididaPor },
    {
      icon: 'event',
      label: 'Decidida em',
      value: dateTimeText(decisao.decididaEm)
    }
  )
  if (decisao.motivo)
    attributes.push({ icon: 'chat', label: 'Motivo', value: decisao.motivo })
  return attributes
}

export type RequestDetailProps = {
  request: ChangeRequestDetail
  /** invariant: the fields the reviewer left unmarked; ignored when decided. */
  unchecked: ReadonlySet<RequestField>
  onToggle: (field: RequestField, checked: boolean) => void
}

export function RequestDetail({
  onToggle,
  request,
  unchecked
}: RequestDetailProps) {
  const { alteracoes, decisao, subtitulo, tipo, titulo } = request
  const slots = detail()
  const [highlighted, setHighlighted] = useState<RequestField | null>(null)
  const blocksRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout>>()
  const reviewable = decisao === null && alteracoes.length > 1

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const isApproved = (field: RequestField) =>
    decisao ? decisao.camposAprovados.includes(field) : !unchecked.has(field)

  const showBlock = (field: RequestField) => {
    blocksRef.current
      ?.querySelector(`[data-field="${field}"]`)
      ?.scrollIntoView({ block: 'start' })
    clearTimeout(timerRef.current)
    setHighlighted(field)
    timerRef.current = setTimeout(
      () => setHighlighted(null),
      BLOCK_HIGHLIGHT_MS
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <section aria-label="Identificação" className={slots.identity()}>
        <div className={slots.person()}>
          <Avatar
            alt={titulo}
            decorative
            shape={tipo === 'gc' ? 'square' : 'circle'}
            size="large"
            src=""
          />
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <Typography
                as="h3"
                className="text-primary m-0 min-w-0 wrap-break-word"
                variant="f1"
              >
                {titulo}
              </Typography>
              <Badge
                color={decisao ? OUTCOME_COLOR[decisao.resultado] : 'green'}
                size="medium"
              >
                {decisao ? OUTCOME_TEXT[decisao.resultado] : 'Pendente'}
              </Badge>
            </div>
            {subtitulo && (
              <Typography className="text-secondary m-0" variant="p2">
                {subtitulo}
              </Typography>
            )}
          </div>
        </div>
        <dl className={slots.attributes()}>
          {attributesOf(request).map(({ icon, label, value }) => (
            <div className={slots.attribute()} key={label}>
              <dt className={slots.attributeLabel()}>
                <Icon name={icon} size="small" />
                {label}
              </dt>
              <dd className={slots.attributeValue()}>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section aria-label="Alterações" className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Typography as="h3" className="text-primary m-0" variant="h4">
            Alterações
          </Typography>
          <span className="text-size-50 text-secondary">
            {alteracoes.length}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {alteracoes.map(change => (
            <Chip
              key={change.campo}
              onClick={() => showBlock(change.campo)}
              startIcon={
                <Icon name={isApproved(change.campo) ? 'check' : 'close'} />
              }
            >
              {fieldTag(change)}
            </Chip>
          ))}
        </div>
        <div className="flex flex-col gap-3" ref={blocksRef}>
          {alteracoes.map(change => (
            <ChangeBlock
              change={change}
              checked={reviewable ? !unchecked.has(change.campo) : undefined}
              decided={decisao !== null}
              highlighted={highlighted === change.campo}
              key={change.campo}
              name={titulo}
              onToggle={checked => onToggle(change.campo, checked)}
            />
          ))}
        </div>
      </section>
    </div>
  )
}

export type RequestDetailFooterProps = {
  request: ChangeRequest
  unchecked: ReadonlySet<RequestField>
  /** invariant: the clicked element, for the viewport check of the refusal. */
  onApprove: (element: HTMLElement) => void
  onRefuse: (element: HTMLElement) => void
}

function approveLabel(total: number, marked: number): string {
  if (marked === 0) return 'Marque um campo'
  return marked === total
    ? `Aprovar ${total} alterações`
    : `Aprovar ${marked} de ${total}`
}

export function RequestDetailFooter({
  onApprove,
  onRefuse,
  request,
  unchecked
}: RequestDetailFooterProps) {
  const slots = detail()
  const total = request.alteracoes.length
  const single = total === 1
  const marked = request.alteracoes.filter(
    ({ campo }) => !unchecked.has(campo)
  ).length

  return (
    <div className={slots.footer()}>
      {single && (
        <Typography className="text-secondary m-0" variant="p2">
          A pessoa recebe um aviso no app com o resultado.
        </Typography>
      )}
      <div className={slots.actions()}>
        <Button
          className="mobile-only:w-full"
          onClick={event => onRefuse(event.currentTarget)}
          size="large"
          variant="ghost"
        >
          {single ? 'Recusar' : 'Recusar tudo'}
        </Button>
        <Button
          className="mobile-only:w-full"
          disabled={marked === 0}
          onClick={event => onApprove(event.currentTarget)}
          size="large"
          startIcon={<Icon name="check" />}
        >
          {single ? 'Aprovar' : approveLabel(total, marked)}
        </Button>
      </div>
    </div>
  )
}
