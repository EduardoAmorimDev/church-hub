'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Alert } from '@church/ui/molecules/Alert'
import { TextField } from '@church/ui/molecules/TextField'
import { createAccess, type LinkFailure } from '~/app/actions/access'
import { rejectionMessage, UNAVAILABLE_MESSAGE } from '~/lib/accessAlert'
import { createAccessSchema, type CreateAccessValues } from '~/lib/accessSchema'
import { rolesSummary } from '~/lib/panelRoles'
import { useBusy } from '~/lib/useBusy'
import type { LinkProblem } from '~/types/access'
import type { PanelRole } from '~/types/settings'
import { AccessForm } from '../../AccessForm'
import { AccessPage } from '../../AccessPage'
import { NewPasswordFields } from '../../NewPasswordFields'
import { InviteProblem } from '../InviteProblem'

type Props = {
  token: string
  email: string
  /** invariant: empty when the e-mail has no record in the church yet. */
  name: string
  roles: PanelRole[]
}

export function InvitePage({ email, name, roles, token }: Props) {
  const { busy, run } = useBusy()
  const [message, setMessage] = useState<string | null>(null)
  const [problem, setProblem] = useState<LinkProblem | null>(null)
  const [focusName, setFocusName] = useState<string>()
  const { control, handleSubmit, setError } = useForm<CreateAccessValues>({
    defaultValues: { name, password: '', confirmation: '' },
    resolver: zodResolver(createAccessSchema)
  })
  const { description, names } = rolesSummary(roles)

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

  const create = handleSubmit(values =>
    run(async () => {
      setMessage(null)
      setFocusName(undefined)
      let failure: LinkFailure
      try {
        failure = await createAccess({
          token,
          name: values.name.trim(),
          password: values.password
        })
      } catch (error) {
        setMessage(rejectionMessage(error))
        return
      }
      showFailure(failure)
    })
  )

  if (problem) return <InviteProblem focusTitle problem={problem} />

  return (
    <AccessPage
      description="Seu convite para o Painel de Gestão da IBFC."
      title="Criar acesso"
    >
      <Alert title={`Você entra como ${names}`} variant="info">
        {description}
      </Alert>
      <AccessForm
        alert={message && <Alert live title={message} variant="error" />}
        busy={busy}
        busyLabel="Criando acesso…"
        focusName={focusName}
        label="Criar acesso"
        onSubmit={() => void create()}
        submitLabel="Criar acesso"
      >
        <TextField
          autoComplete="username"
          disabled
          helperText="O convite vale só para este e-mail."
          label="E-mail"
          size="small"
          type="email"
          value={email}
        />
        <TextField
          autoComplete="name"
          control={control}
          label="Nome completo"
          name="name"
          placeholder="Nome e sobrenome"
          size="small"
          type="text"
        />
        <NewPasswordFields control={control} />
      </AccessForm>
    </AccessPage>
  )
}
