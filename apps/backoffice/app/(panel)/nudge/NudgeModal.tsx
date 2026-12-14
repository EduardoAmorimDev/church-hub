'use client'

import { useRef, useState, type ReactNode } from 'react'
import { Avatar } from '@church/ui/atoms/Avatar'
import { Checkbox } from '@church/ui/atoms/Checkbox'
import { Chip } from '@church/ui/atoms/Chip'
import { Typography } from '@church/ui/atoms/Typography'
import { Alert } from '@church/ui/molecules/Alert'
import { TextArea } from '@church/ui/molecules/TextArea'
import { Modal } from '@church/ui/organisms/Modal'
import {
  MAX_NUDGE_LENGTH,
  NUDGE_VARIABLES,
  fillNudgeMessage,
  groupLabel,
  lateDaysLabel
} from '~/lib/nudgeMessage'
import type { NudgeDraft, NudgeSubmission } from '~/lib/nudgeStore'

type Props = {
  draft: NudgeDraft
  onClose: () => void
  onSubmit: (submission: NudgeSubmission) => void
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <Typography as="legend" variant="f2" className="mb-2">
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

export function NudgeModal({ draft, onClose, onSubmit }: Props) {
  const [message, setMessage] = useState(draft.message)
  const [checked, setChecked] = useState<ReadonlySet<string>>(
    () => new Set(draft.targets.map(target => target.groupId))
  )
  const textAreaRef = useRef<HTMLTextAreaElement>(null)

  const single = draft.mode === 'single'
  const selected = draft.targets.filter(target => checked.has(target.groupId))
  const firstSelected = selected[0]
  const blank = message.trim() === ''
  const failure = failureText(draft)

  const toggle = (groupId: string, isChecked: boolean) =>
    setChecked(previous => {
      const next = new Set(previous)
      if (isChecked) next.add(groupId)
      else next.delete(groupId)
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

  const count = selected.length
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
          onSubmit({ mode: draft.mode, targets: selected, message })
      }}
      secondaryAction={{ label: 'Cancelar', onClick: onClose }}
    >
      <div className="flex flex-col gap-6">
        {failure && <Alert variant="error" title={failure} live />}

        {single ? (
          <Group title="Para">
            {draft.targets.map(target => (
              <Checkbox
                key={target.groupId}
                checked={checked.has(target.groupId)}
                onCheckedChange={isChecked => toggle(target.groupId, isChecked)}
                label={
                  <span className="flex items-center gap-2">
                    <Avatar
                      alt={target.leaderName}
                      decorative
                      size="small"
                      src=""
                    />
                    {target.leaderName}
                  </span>
                }
              />
            ))}
          </Group>
        ) : (
          <Group title="GCs">
            {draft.targets.map(target => (
              <Checkbox
                key={target.groupId}
                checked={checked.has(target.groupId)}
                onCheckedChange={isChecked => toggle(target.groupId, isChecked)}
                // why: the DS row puts the description inside the <label>, so
                // without this the GC's name would carry the late-days text.
                aria-label={groupLabel(target.groupName)}
                label={groupLabel(target.groupName)}
                description={`${lateDaysLabel(target.lateDays)} · ${target.leaderName}`}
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
          <Group title="Variáveis">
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
            className="bg-subtle flex flex-col gap-1 rounded-lg p-4"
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
