'use client'

import { useRef, useState } from 'react'
import { Button } from '@church/ui/atoms/Button'
import { Chip } from '@church/ui/atoms/Chip'
import { Typography } from '@church/ui/atoms/Typography'
import { TextField } from '@church/ui/molecules/TextField'
import { BottomSheet } from '@church/ui/organisms/BottomSheet'
import { Modal } from '@church/ui/organisms/Modal'
import type { Viewport } from '@church/ui/utils'
import { firstName, refuseTitle } from '~/lib/requestText'
import type { ChangeRequest, RequestChange } from '~/types/requests'

/** invariant: the contract's limit (§5; Unresolved 16). */
export const MAX_REASON_LENGTH = 280

const REASONS = [
  'O dado informado não existe',
  'Pedido duplicado',
  'Precisa falar com a secretaria'
]
const REASON_PROMPT = 'Escreva o motivo'

type Props = {
  request: ChangeRequest
  /** invariant: the fields this reason refuses, one or more. */
  changes: RequestChange[]
  /** invariant: resolved at the click that opened it, kept until it closes. */
  viewport: Viewport
  onClose: () => void
  onConfirm: (reason: string) => void
}

export function RefuseRequest({
  changes,
  onClose,
  onConfirm,
  request,
  viewport
}: Props) {
  const [reason, setReason] = useState('')
  const [missing, setMissing] = useState(false)
  const fieldRef = useRef<HTMLInputElement>(null)

  const write = (text: string) => {
    setReason(text)
    setMissing(false)
  }

  const confirm = () => {
    const text = reason.trim()
    if (text === '') {
      setMissing(true)
      fieldRef.current?.focus()
      return
    }
    onConfirm(text)
  }

  const title = refuseTitle(changes)
  const body = (
    <form
      className="flex flex-col gap-4"
      noValidate
      onSubmit={event => {
        event.preventDefault()
        confirm()
      }}
    >
      {/* why: the one who asked is the one who reads it (RN-05). */}
      <Typography className="text-secondary m-0" variant="p1">
        {`${firstName(request.solicitante.nome)} vê o motivo no app.`}
      </Typography>
      <TextField
        autoComplete="off"
        helperText={missing ? REASON_PROMPT : undefined}
        label="Motivo"
        maxLength={MAX_REASON_LENGTH}
        onChange={event => write(event.target.value)}
        placeholder={REASON_PROMPT}
        ref={fieldRef}
        state={missing ? 'error' : 'default'}
        value={reason}
      />
      <div className="flex flex-wrap gap-2">
        {REASONS.map(text => (
          <Chip key={text} onClick={() => write(text)}>
            {text}
          </Chip>
        ))}
      </div>
    </form>
  )

  if (viewport === 'mobile')
    return (
      <BottomSheet
        footer={
          <>
            <Button onClick={confirm}>Confirmar</Button>
            <Button onClick={onClose} variant="ghost">
              Voltar
            </Button>
          </>
        }
        onClose={onClose}
        open
        title={title}
      >
        {body}
      </BottomSheet>
    )

  return (
    <Modal
      onClose={onClose}
      open
      primaryAction={{ label: 'Recusar', onClick: confirm }}
      secondaryAction={{ label: 'Cancelar', onClick: onClose }}
      size="medium"
      title={title}
    >
      {body}
    </Modal>
  )
}
