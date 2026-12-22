import { Avatar } from '@church/ui/atoms/Avatar'
import { Button } from '@church/ui/atoms/Button'
import { Checkbox } from '@church/ui/atoms/Checkbox'
import { Icon } from '@church/ui/atoms/Icon'
import { Tag } from '@church/ui/atoms/Tag'
import { Typography } from '@church/ui/atoms/Typography'
import { tv } from '@church/ui/lib/tailwind-variants'
import {
  ageInDays,
  ageText,
  fieldName,
  fieldTag,
  isOldAge,
  requestedBy
} from '~/lib/requestText'
import type { ChangeRequest } from '~/types/requests'
import { ChangeValue } from '../ChangeValue'
import { ConflictAlert } from '../ConflictAlert'
import { fieldIcon } from '../fieldIcon'

// why: Figma `solicitacoes/linha` (827:32470): checkbox, content and, beside
// it, the actions. On Mobile the actions go below the content and stack, with
// Aprovar, the last in the DOM, on top (criterion 60).
const requestRow = tv({
  slots: {
    root: [
      'flex items-start gap-3 rounded-xl border p-4',
      'transition-colors duration-150 ease-out'
    ],
    columns: [
      'flex min-w-0 flex-1 items-start gap-3',
      'mobile-only:flex-col mobile-only:items-stretch mobile-only:gap-2'
    ],
    content: 'flex min-w-0 flex-1 flex-col gap-2',
    who: 'flex flex-wrap items-center gap-x-2 gap-y-1',
    name: 'm-0 min-w-0 wrap-break-word text-primary',
    age: 'text-size-25 text-secondary',
    tags: 'flex flex-wrap gap-2',
    actions: [
      'flex shrink-0 items-center gap-2',
      'mobile-only:flex-col-reverse mobile-only:items-stretch'
    ]
  },
  variants: {
    selected: {
      true: { root: 'border-emphasis bg-subtle' },
      false: { root: 'border-default bg-surface' }
    }
  }
})

const ACTION_CLASS = 'mobile-only:w-full'

export type RequestRowProps = {
  request: ChangeRequest
  now: Date
  selected?: boolean
  onSelect: (selected: boolean) => void
  /** invariant: the clicked element, for the viewport checks at the click. */
  onApprove: (element: HTMLElement) => void
  onRefuse: (element: HTMLElement) => void
  onReview: () => void
}

export function RequestRow({
  now,
  onApprove,
  onRefuse,
  onReview,
  onSelect,
  request,
  selected = false
}: RequestRowProps) {
  const { alteracoes, enviadaEm, tipo, titulo } = request
  const slots = requestRow({ selected })
  // invariant: only a request of one field is decided in the list (RN-07).
  const single = alteracoes.length === 1 ? alteracoes[0] : undefined
  const asker = requestedBy(request)

  return (
    <li className={slots.root()} data-request-id={request.idSolicitacao}>
      {single && (
        <Checkbox
          aria-label={`Selecionar ${titulo}, ${fieldName(single)}`}
          checked={selected}
          onCheckedChange={onSelect}
          size="medium"
        />
      )}
      <div className={slots.columns()}>
        <div className={slots.content()}>
          <div className={slots.who()}>
            <Avatar
              alt={titulo}
              decorative
              shape={tipo === 'gc' ? 'square' : 'circle'}
              size="small"
              src=""
            />
            <Typography as="h4" className={slots.name()} variant="f3">
              {titulo}
            </Typography>
            <span className={slots.age()}>
              {asker && `${asker} · `}
              <span
                className={
                  isOldAge(ageInDays(enviadaEm, now))
                    ? 'text-attention'
                    : undefined
                }
              >
                {ageText(enviadaEm, now)}
              </span>
            </span>
          </div>
          <div className={slots.tags()}>
            {alteracoes.map(change => (
              <Tag
                key={change.campo}
                startIcon={<Icon name={fieldIcon(change)} />}
              >
                {fieldTag(change)}
              </Tag>
            ))}
          </div>
          {single ? (
            <ChangeValue
              change={single}
              stacked={single.campo === 'endereco'}
            />
          ) : (
            alteracoes.map(change => (
              <ConflictAlert change={change} key={change.campo} />
            ))
          )}
        </div>
        {!single && (
          <div className={slots.actions()}>
            <Button
              aria-label={`Revisar ${alteracoes.length} campos de ${titulo}`}
              className={ACTION_CLASS}
              data-row-main=""
              onClick={onReview}
              size="small"
              variant="ghost"
            >
              {`Revisar ${alteracoes.length} campos`}
            </Button>
          </div>
        )}
        {single && !selected && (
          <div className={slots.actions()}>
            <Button
              aria-label={`Recusar ${fieldName(single)} de ${titulo}`}
              className={ACTION_CLASS}
              onClick={event => onRefuse(event.currentTarget)}
              size="small"
              variant="transparent"
            >
              Recusar
            </Button>
            <Button
              aria-label={`Aprovar ${fieldName(single)} de ${titulo}`}
              className={ACTION_CLASS}
              data-row-main=""
              onClick={event => onApprove(event.currentTarget)}
              size="small"
              variant="ghost"
            >
              Aprovar
            </Button>
          </div>
        )}
      </div>
    </li>
  )
}
