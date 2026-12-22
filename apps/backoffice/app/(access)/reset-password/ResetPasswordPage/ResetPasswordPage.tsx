'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Alert } from '@church/ui/molecules/Alert'
import { resetPassword, type LinkFailure } from '~/app/actions/access'
import { rejectionMessage, UNAVAILABLE_MESSAGE } from '~/lib/accessAlert'
import {
  resetPasswordSchema,
  type ResetPasswordValues
} from '~/lib/accessSchema'
import { useBusy } from '~/lib/useBusy'
import type { LinkProblem } from '~/types/access'
import { AccessForm } from '../../AccessForm'
import { AccessPage } from '../../AccessPage'
import { NewPasswordFields } from '../../NewPasswordFields'
import { ResetLinkProblem } from '../ResetLinkProblem'

type Props = { token: string }

export function ResetPasswordPage({ token }: Props) {
  const { busy, run } = useBusy()
  const [message, setMessage] = useState<string | null>(null)
  const [problem, setProblem] = useState<LinkProblem | null>(null)
  const [focusName, setFocusName] = useState<string>()
  const { control, handleSubmit, setError } = useForm<ResetPasswordValues>({
    defaultValues: { password: '', confirmation: '' },
    resolver: zodResolver(resetPasswordSchema)
  })

  const showFailure = (failure: LinkFailure) => {
    if (failure.kind === 'problem') setProblem(failure.problem)
    else if (failure.kind === 'password') {
      setError('password', { message: failure.message })
      setFocusName('password')
    } else
      setMessage(
        failure.kind === 'refused' ? failure.message : UNAVAILABLE_MESSAGE
      )
  }

  const save = handleSubmit(({ password }) =>
    run(async () => {
      setMessage(null)
      setFocusName(undefined)
      let failure: LinkFailure
      try {
        failure = await resetPassword({ token, password })
      } catch (error) {
        setMessage(rejectionMessage(error))
        return
      }
      showFailure(failure)
    })
  )

  if (problem) return <ResetLinkProblem focusTitle problem={problem} />

  return (
    <AccessPage
      description="Crie a senha que você vai usar para entrar no Painel."
      title="Nova senha"
    >
      <AccessForm
        alert={message && <Alert live title={message} variant="error" />}
        busy={busy}
        busyLabel="Salvando…"
        focusName={focusName}
        label="Nova senha"
        onSubmit={() => void save()}
        submitLabel="Salvar nova senha"
      >
        <NewPasswordFields control={control} />
      </AccessForm>
    </AccessPage>
  )
}
