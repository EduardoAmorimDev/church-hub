'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Alert } from '@church/ui/molecules/Alert'
import { TextField } from '@church/ui/molecules/TextField'
import { requestPasswordReset } from '~/app/actions/access'
import { rejectionMessage, UNAVAILABLE_MESSAGE } from '~/lib/accessAlert'
import { accessEmail } from '~/lib/accessEmail'
import {
  forgotPasswordSchema,
  type ForgotPasswordValues
} from '~/lib/accessSchema'
import { useBusy } from '~/lib/useBusy'
import { AccessForm } from '../../AccessForm'
import { AccessPage } from '../../AccessPage'
import { BackToLogin } from '../../BackToLogin'
import { LinkSent } from '../LinkSent'

const RESEND_WAIT_MS = 60_000

export function ForgotPasswordPage() {
  const { busy, run } = useBusy()
  const [failure, setFailure] = useState<string | null>(null)
  const [resendAt, setResendAt] = useState<number | null>(null)
  const { control, handleSubmit } = useForm<ForgotPasswordValues>({
    defaultValues: { email: accessEmail.get() },
    resolver: zodResolver(forgotPasswordSchema)
  })

  const send = handleSubmit(({ email }) =>
    run(async () => {
      setFailure(null)
      try {
        const { kind } = await requestPasswordReset(email)
        if (kind === 'sent') setResendAt(Date.now() + RESEND_WAIT_MS)
        else setFailure(UNAVAILABLE_MESSAGE)
      } catch (error) {
        setFailure(rejectionMessage(error))
      }
    })
  )

  const alert = failure && <Alert live title={failure} variant="error" />

  if (resendAt !== null)
    return (
      <LinkSent
        alert={alert}
        busy={busy}
        onResend={() => void send()}
        resendAt={resendAt}
      />
    )

  return (
    <AccessPage
      description="Mandamos um link para você criar uma senha nova."
      title="Esqueci minha senha"
    >
      <AccessForm
        alert={alert}
        busy={busy}
        busyLabel="Enviando…"
        label="Esqueci minha senha"
        onSubmit={() => void send()}
        submitLabel="Enviar link"
      >
        <TextField
          autoComplete="email"
          control={control}
          label="E-mail"
          name="email"
          placeholder="nome@ibfc.org.br"
          size="small"
          type="text"
        />
      </AccessForm>
      <BackToLogin />
    </AccessPage>
  )
}
