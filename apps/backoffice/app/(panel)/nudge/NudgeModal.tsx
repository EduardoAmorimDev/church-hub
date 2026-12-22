'use client'

import { useRef, useState, type ReactNode } from 'react'
import { Avatar } from '@church/ui/atoms/Avatar'
import { Checkbox } from '@church/ui/atoms/Checkbox'
import { Chip } from '@church/ui/atoms/Chip'
import { Typography } from '@church/ui/atoms/Typography'
import { Alert } from '@church/ui/molecules/Alert'
import { TextArea } from '@church/ui/molecules/TextArea'
import { Modal } from '@church/ui/organisms/Modal'
import { tv } from '@church/ui/lib/tailwind-variants'
import { churchTime } from '~/lib/churchDate'
import {
  MAX_NUDGE_LENGTH,
  NUDGE_VARIABLES,
  fillNudgeMessage,
  fullNames,
  groupLabel,
  lateDaysLabel
} from '~/lib/nudgeMessage'
import type { NudgeDraft, NudgeSubmission } from '~/lib/nudgeStore'

type Props = {
  draft: NudgeDraft
  onClose: () => void
  onSubmit: (submission: NudgeSubmission) => void
}

// why: Figma 831:203066 sets the recipients 8 apart, 831:167892 the GCs 12;
// a legend is not a flex item, so its margin repeats the gap.
const group = tv({
  slots: { root: 'flex flex-col', title: '' },
  variants: {
    gap: {
      small: { root: 'gap-2', title: 'mb-2' },
      medium: { root: 'gap-3', title: 'mb-3' }
    },
    titleHidden: { true: { title: 'sr-only' }, false: {} }
  }
})

function Group({
  children,
  gap = 'small',
  title,
  titleHidden = false
}: {
  children: ReactNode
  gap?: 'small' | 'medium'
  title: string
  titleHidden?: boolean
}) {
  const slots = group({ gap, titleHidden })
  return (
    <fieldset className={slots.root()}>
      <Typography as="legend" variant="f2" className={slots.title()}>
        {title}
      </Typography>
      {children}
    </fieldset>
  )
}

function failureText(draft: NudgeDraft): string | null {
  if (draft.failed === null) return null
  if (draft.mode === 'single' || draft.failed === 1)
    return draft.mode === 'single'
      ? 'Não foi possível enviar a cobrança. Tente de novo.'
      : 'Não foi possível enviar 1 cobrança. Tente de novo.'
  return `Não foi possível enviar ${draft.failed} cobranças. Tente de novo.`
}

/** invariant: the ticked ids are leaders in `single` and GCs in `batch`. */
function initiallyChecked({ mode, recipientIds, targets }: NudgeDraft) {
  if (mode === 'batch') return targets.map(target => target.groupId)
  return (
    recipientIds ??
    targets.flatMap(({ leaders }) => leaders.map(leader => leader.id))
  )
}

export function NudgeModal({ draft, onClose, onSubmit }: Props) {
  const [message, setMessage] = useState(draft.message)
  const [checked, setChecked] = useState<ReadonlySet<string>>(
    () => new Set(initiallyChecked(draft))
  )
  const textAreaRef = useRef<HTMLTextAreaElement>(null)

  const single = draft.mode === 'single'
  const leaders = single ? draft.targets.flatMap(target => target.leaders) : []
  const recipientIds = leaders
    .filter(leader => checked.has(leader.id))
    .map(leader => leader.id)
  const selected = draft.targets.filter(target => checked.has(target.groupId))
  const firstSelected = selected[0]
  const nudgedToday = single ? draft.targets[0]?.nudgedToday : null
  const blank = message.trim() === ''
  const failure = failureText(draft)

  const toggle = (id: string, isChecked: boolean) =>
    setChecked(previous => {
      const next = new Set(previous)
      if (isChecked) next.add(id)
      else next.delete(id)
      return next
    })

  const insertVariable = (variable: string) => {
    const field = textAreaRef.current
    const start = field?.selectionStart ?? message.length
    const end = field?.selectionEnd ?? message.length
    const next = `${message.slice(0, start)}${variable}${message.slice(end)}`
    if (next.length > MAX_NUDGE_LENGTH) return
    setMessage(next)
    const caret = start + variable.length
    requestAnimationFrame(() => {
      field?.focus()
      field?.setSelectionRange(caret, caret)
    })
  }

  const count = single ? recipientIds.length : selected.length
  const title = single
    ? `Cobrar relatório · ${groupLabel(draft.targets[0]?.groupName ?? '')}`
    : `Cobrar ${draft.targets.length} ${draft.targets.length === 1 ? 'GC' : 'GCs'}`
  const primaryLabel = single
    ? 'Enviar cobrança'
    : `Enviar ${count} ${count === 1 ? 'cobrança' : 'cobranças'}`

  return (
    <Modal
      open
      onClose={onClose}
      size="medium"
      title={title}
      primaryAction={{
        label: primaryLabel,
        iconName: 'send',
        disabled: blank || count === 0,
        onClick: () =>
          onSubmit({
            mode: draft.mode,
            targets: single ? draft.targets : selected,
            recipientIds: single ? recipientIds : null,
            message
          })
      }}
      secondaryAction={{ label: 'Cancelar', onClick: onClose }}
    >
      <div className="flex flex-col gap-4">
        {failure && <Alert variant="error" title={failure} live />}
        {nudgedToday && (
          <Alert
            variant="warning"
            title={`Cobrado hoje por ${nudgedToday.by} às ${churchTime(new Date(nudgedToday.at))}`}
          />
        )}

        {single ? (
          <Group title="Para">
            {leaders.map(({ id, name }) => (
              <Checkbox
                key={id}
                checked={checked.has(id)}
                onCheckedChange={isChecked => toggle(id, isChecked)}
                label={
                  <span className="flex items-center gap-2">
                    <Avatar alt={name} decorative size="small" src="" />
                    {name}
                  </span>
                }
              />
            ))}
          </Group>
        ) : (
          <Group gap="medium" title="GCs">
            {draft.targets.map(target => (
              <Checkbox
                key={target.groupId}
                checked={checked.has(target.groupId)}
                onCheckedChange={isChecked => toggle(target.groupId, isChecked)}
                // why: the DS row puts the description inside the <label>, so
                // without this the GC's name would carry the late-days text.
                aria-label={groupLabel(target.groupName)}
                label={groupLabel(target.groupName)}
                description={`${lateDaysLabel(target.lateDays)} · ${fullNames(target)}`}
              />
            ))}
          </Group>
        )}

        <TextArea
          ref={textAreaRef}
          data-autofocus
          label="Mensagem"
          maxLength={MAX_NUDGE_LENGTH}
          helperText={
            single
              ? 'Vai como notificação no app do líder.'
              : 'As variáveis são trocadas pelos dados de cada GC.'
          }
          value={message}
          onChange={event => setMessage(event.target.value)}
        />

        {!single && (
          <Group title="Variáveis" titleHidden>
            <div className="flex flex-wrap gap-2">
              {NUDGE_VARIABLES.map(variable => (
                <Chip key={variable} onClick={() => insertVariable(variable)}>
                  {variable}
                </Chip>
              ))}
            </div>
          </Group>
        )}

        {!single && firstSelected && (
          <section
            aria-label="Prévia"
            className="bg-subtle rounded-10 flex flex-col gap-1 p-3"
          >
            <Typography variant="p3" className="text-secondary">
              {`Prévia para o ${groupLabel(firstSelected.groupName)}`}
            </Typography>
            <Typography variant="p2">
              {fillNudgeMessage(message, firstSelected)}
            </Typography>
          </section>
        )}
      </div>
    </Modal>
  )
}
