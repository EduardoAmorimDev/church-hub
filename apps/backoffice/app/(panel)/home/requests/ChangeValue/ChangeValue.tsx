import { ReactNode } from 'react'
import { tv } from '@church/ui/lib/tailwind-variants'
import { currentText, nextSegments } from '~/lib/requestChange'
import { fieldName } from '~/lib/requestText'
import type { RequestChange } from '~/types/requests'
import { ConflictAlert } from '../ConflictAlert'

// why: criterion 15 - side by side only from the desktop up; the list keeps
// the address stacked at every width.
const changeValue = tv({
  slots: {
    values: 'm-0 flex flex-col gap-2',
    side: 'flex min-w-0 flex-1 flex-col gap-0.5',
    label: 'text-size-25 text-secondary',
    current: 'text-size-50 text-secondary m-0 wrap-break-word',
    next: 'text-size-50 text-primary m-0 font-medium wrap-break-word'
  },
  variants: {
    stacked: {
      true: {},
      false: { values: 'desktop-up:flex-row desktop-up:gap-6' }
    }
  }
})

type Props = {
  change: RequestChange
  /** invariant: true keeps Atual above Novo at every width. */
  stacked?: boolean
  /** invariant: true drops the bond note and the conflict alert, which both
   * speak of approving (criterion 91 of the checks). */
  decided?: boolean
}

export function ChangeValue({
  change,
  decided = false,
  stacked = false
}: Props) {
  const slots = changeValue({ stacked })
  const current = currentText(change)
  const next = nextSegments(change)
  const createsBond =
    !decided && change.campo === 'estadoCivil' && Boolean(change.novo?.conjuge)

  const side = (label: string, className: string, value: ReactNode) => (
    <div className={slots.side()}>
      <dt className={slots.label()}>{label}</dt>
      <dd className={className}>{value}</dd>
    </div>
  )

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <dl className={slots.values()}>
        {side(
          'Atual',
          slots.current(),
          current ?? <span className="text-disabled">Não informado</span>
        )}
        {side(
          'Novo',
          slots.next(),
          next ? (
            next.map(({ text, changed }, index) =>
              changed ? (
                <mark
                  className="bg-highlight rounded-lg px-0.5 text-inherit"
                  key={index}
                >
                  {text}
                </mark>
              ) : (
                <span key={index}>{text}</span>
              )
            )
          ) : (
            <span className="text-danger">Remover {fieldName(change)}</span>
          )
        )}
      </dl>
      {!decided && <ConflictAlert change={change} />}
      {createsBond && (
        <p className="text-size-25 text-secondary m-0">
          Aprovar cria o vínculo nos dois cadastros.
        </p>
      )}
    </div>
  )
}
