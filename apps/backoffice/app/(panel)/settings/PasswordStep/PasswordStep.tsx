'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Alert } from '@church/ui/molecules/Alert'
import { TextField } from '@church/ui/molecules/TextField'
import { toast } from '@church/ui/molecules/Toast'
import { passwordSchema, type PasswordValues } from '~/lib/settingsSchema'
import { isForbidden, refusalOf, settingsService } from '~/services/settings'
import { StepHeader } from '../StepHeader'
import { useBusy } from '~/lib/useBusy'
import { useStep } from '../useStep'

const FAILED = 'Não foi possível alterar a senha. Tente de novo.'

type Props = { onBack: () => void }

export function PasswordStep({ onBack }: Props) {
  const [failure, setFailure] = useState<string | null>(null)
  const { busy, run } = useBusy()
  const { control, formState, handleSubmit, setError } =
    useForm<PasswordValues>({
      defaultValues: { currentPassword: '', newPassword: '', confirmation: '' },
      resolver: zodResolver(passwordSchema)
    })
  const { isDirty } = formState

  const showFailure = (error: unknown) => {
    const refusal = refusalOf(error)
    if (refusal?.code === 'SenhaAtualIncorretaException')
      setError(
        'currentPassword',
        { message: refusal.message },
        { shouldFocus: true }
      )
    else if (refusal?.code === 'SenhaFracaException')
      setError(
        'newPassword',
        { message: refusal.message },
        { shouldFocus: true }
      )
    else if (!isForbidden(error)) setFailure(refusal?.message ?? FAILED)
  }

  const save = handleSubmit(({ currentPassword, newPassword }) =>
    run(async () => {
      setFailure(null)
      try {
        await settingsService.changePassword({ currentPassword, newPassword })
        toast.success({ title: 'Senha alterada.' })
        onBack()
      } catch (error) {
        showFailure(error)
      }
    })
  )

  useStep({
    primary: {
      label: 'Alterar senha',
      disabled: busy,
      onClick: () => void save()
    },
    secondary: { label: 'Cancelar', disabled: busy, onClick: onBack },
    dirty: isDirty,
    busy
  })

  return (
    <>
      <StepHeader disabled={busy} onBack={onBack} title="Alterar senha" />
      {failure && <Alert live title={failure} variant="error" />}
      <form
        aria-label="Alterar senha"
        className="flex flex-col gap-4"
        noValidate
        onSubmit={event => {
          event.preventDefault()
          void save()
        }}
      >
        <TextField
          autoComplete="current-password"
          control={control}
          label="Senha atual"
          name="currentPassword"
          placeholder="Sua senha atual"
          size="small"
          type="password"
        />
        <TextField
          autoComplete="new-password"
          control={control}
          helperText="Mínimo de 8 caracteres, com letra e número."
          label="Nova senha"
          name="newPassword"
          placeholder="Mínimo de 8 caracteres"
          size="small"
          type="password"
        />
        <TextField
          autoComplete="new-password"
          control={control}
          label="Confirmar nova senha"
          name="confirmation"
          placeholder="Repita a nova senha"
          size="small"
          type="password"
        />
        <button hidden type="submit" />
      </form>
    </>
  )
}
