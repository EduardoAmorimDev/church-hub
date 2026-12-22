'use client'

import type { Control, FieldValues } from 'react-hook-form'
import { TextField } from '@church/ui/molecules/TextField'
import { PASSWORD_HINT } from '~/lib/passwordPolicy'

type NewPassword = FieldValues & { password: string; confirmation: string }

type Props<T extends NewPassword> = { control: Control<T> }

export function NewPasswordFields<T extends NewPassword>({
  control
}: Props<T>) {
  return (
    <>
      <TextField
        autoComplete="new-password"
        control={control}
        helperText={PASSWORD_HINT}
        label="Senha"
        name="password"
        placeholder="Mínimo de 8 caracteres"
        size="small"
        type="password"
      />
      <TextField
        autoComplete="new-password"
        control={control}
        label="Confirmar senha"
        name="confirmation"
        placeholder="Repita a senha"
        size="small"
        type="password"
      />
    </>
  )
}
