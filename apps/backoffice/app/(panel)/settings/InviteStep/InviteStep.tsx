'use client'

import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Alert } from '@church/ui/molecules/Alert'
import { TextField } from '@church/ui/molecules/TextField'
import { inviteSchema, type InviteValues } from '~/lib/settingsSchema'
import { isForbidden, refusalOf, settingsService } from '~/services/settings'
import { RoleFields } from '../RoleFields'
import { StepHeader } from '../StepHeader'
import { useBusy } from '~/lib/useBusy'
import { useStep } from '../useStep'

type Props = {
  onBack: () => void
  /** invariant: rereads the list, toasts and goes back to it. */
  onDone: (message: string) => Promise<void>
}

export function InviteStep({ onBack, onDone }: Props) {
  const [failed, setFailed] = useState(false)
  const { busy, run } = useBusy()
  const { control, formState, handleSubmit, setError } = useForm<InviteValues>({
    defaultValues: { email: '', roles: [] },
    resolver: zodResolver(inviteSchema)
  })
  const { isDirty } = formState

  const send = handleSubmit(input =>
    run(async () => {
      setFailed(false)
      try {
        await settingsService.invite(input)
      } catch (error) {
        const refusal = refusalOf(error)
        if (refusal?.code === 'AcessoExistenteException')
          setError('email', { message: refusal.message }, { shouldFocus: true })
        else if (!isForbidden(error)) setFailed(true)
        return
      }
      await onDone('Convite enviado.')
    })
  )

  useStep({
    primary: {
      label: 'Enviar convite',
      disabled: busy,
      onClick: () => void send()
    },
    secondary: { label: 'Cancelar', disabled: busy, onClick: onBack },
    dirty: isDirty,
    busy
  })

  return (
    <>
      <StepHeader disabled={busy} onBack={onBack} title="Convidar usuário" />
      {failed && (
        <Alert
          live
          title="Não foi possível enviar o convite. Tente de novo."
          variant="error"
        />
      )}
      <form
        aria-label="Convidar usuário"
        className="flex flex-col gap-4"
        noValidate
        onSubmit={event => {
          event.preventDefault()
          void send()
        }}
      >
        <TextField
          autoComplete="off"
          control={control}
          label="E-mail"
          name="email"
          placeholder="nome@email.com"
          size="small"
          type="email"
        />
        <Controller
          control={control}
          name="roles"
          render={({ field, fieldState }) => (
            <RoleFields
              disabled={busy}
              error={fieldState.error?.message}
              onChange={field.onChange}
              value={field.value}
            />
          )}
        />
        <button hidden type="submit" />
      </form>
    </>
  )
}
