'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@church/ui/atoms/Button'
import { Icon } from '@church/ui/atoms/Icon'
import { Spinner } from '@church/ui/atoms/Spinner'
import { Typography } from '@church/ui/atoms/Typography'
import { Alert } from '@church/ui/molecules/Alert'
import { EmptyState } from '@church/ui/molecules/EmptyState'
import { TextField } from '@church/ui/molecules/TextField'
import { toast } from '@church/ui/molecules/Toast'
import { formatMobilePhone } from '~/lib/format'
import { profileSaved } from '~/lib/profileEvents'
import { profileSchema, type ProfileValues } from '~/lib/settingsSchema'
import { isForbidden, refusalOf, settingsService } from '~/services/settings'
import type { MyProfile } from '~/types/settings'
import { useBusy } from '~/lib/useBusy'
import { useStep } from '../useStep'

type Props = {
  /** invariant: both ask before discarding what was typed. */
  onClose: () => void
  onChangePassword: () => void
  onSaved: () => void
}

type LoadStatus = 'loading' | 'error' | 'ready'

export function ProfileStep({ onClose, onChangePassword, onSaved }: Props) {
  const [status, setStatus] = useState<LoadStatus>('loading')
  const [attempt, setAttempt] = useState(0)
  const [failed, setFailed] = useState(false)
  const { busy, run } = useBusy()
  const { control, formState, handleSubmit, reset, setError } = useForm<
    ProfileValues,
    unknown,
    MyProfile
  >({
    defaultValues: { name: '', phone: '', email: '' },
    resolver: zodResolver(profileSchema)
  })
  const { isDirty } = formState

  useEffect(() => {
    let active = true
    setStatus('loading')
    settingsService
      .getProfile()
      .then(profile => {
        if (!active) return
        reset({ ...profile, phone: formatMobilePhone(profile.phone) })
        setStatus('ready')
      })
      .catch(() => {
        if (active) setStatus('error')
      })
    return () => {
      active = false
    }
  }, [attempt, reset])

  const save = handleSubmit(input =>
    run(async () => {
      setFailed(false)
      try {
        const saved = await settingsService.updateProfile(input)
        profileSaved(saved.name)
        toast.success({ title: 'Perfil atualizado.' })
        onSaved()
      } catch (error) {
        const refusal = refusalOf(error)
        if (refusal?.code === 'EmailEmUsoException')
          setError('email', { message: refusal.message }, { shouldFocus: true })
        else if (!isForbidden(error)) setFailed(true)
      }
    })
  )

  useStep({
    primary: {
      label: 'Salvar',
      disabled: busy || status !== 'ready',
      onClick: () => void save()
    },
    secondary: { label: 'Fechar', disabled: busy, onClick: onClose },
    dirty: isDirty,
    busy
  })

  if (status === 'loading')
    return (
      <div className="flex justify-center p-6">
        <Spinner color="neutral" label="Carregando perfil…" size="medium" />
      </div>
    )

  if (status === 'error')
    return (
      <EmptyState
        actions={
          <Button
            color="neutral"
            onClick={() => setAttempt(value => value + 1)}
            variant="filled"
          >
            Tentar de novo
          </Button>
        }
        size="small"
        status="error"
        title="Não foi possível carregar o seu perfil."
      />
    )

  return (
    <form
      aria-label="Meu perfil"
      className="flex flex-col gap-4"
      noValidate
      onSubmit={event => {
        event.preventDefault()
        void save()
      }}
    >
      {failed && (
        <Alert
          live
          title="Não foi possível salvar. Tente de novo."
          variant="error"
        />
      )}
      <TextField
        autoComplete="name"
        control={control}
        label="Nome"
        name="name"
        size="small"
      />
      <TextField
        autoComplete="tel"
        control={control}
        label="Telefone"
        name="phone"
        size="small"
        type="tel"
      />
      <TextField
        autoComplete="email"
        control={control}
        helperText="É o e-mail de entrada no Painel."
        label="E-mail"
        name="email"
        size="small"
        type="email"
      />
      <div className="flex flex-col items-start gap-1">
        <Typography as="h3" className="text-primary m-0" variant="f3l">
          Senha
        </Typography>
        <Typography className="text-secondary m-0" variant="p2l">
          Troque a senha de entrada no Painel.
        </Typography>
        <Button
          className="mt-1"
          color="neutral"
          disabled={busy}
          onClick={onChangePassword}
          size="small"
          startIcon={<Icon name="lock_reset" />}
          type="button"
          variant="ghost"
        >
          Alterar senha
        </Button>
      </div>
      {/* why: the visible button lives in the modal's footer; Enter in a field
          needs a submit button inside the form. */}
      <button hidden type="submit" />
    </form>
  )
}
