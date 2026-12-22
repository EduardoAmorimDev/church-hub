'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@church/ui/atoms/Button'
import { Alert } from '@church/ui/molecules/Alert'
import { TextField } from '@church/ui/molecules/TextField'
import { login, type LoginFailure } from '~/app/actions/auth'
import { rejectionMessage, UNAVAILABLE_MESSAGE } from '~/lib/accessAlert'
import { accessEmail } from '~/lib/accessEmail'
import { loginSchema, type LoginValues } from '~/lib/accessSchema'
import { churchTime } from '~/lib/churchDate'
import { useBusy } from '~/lib/useBusy'
import { useSecondsLeft } from '~/lib/useSecondsLeft'
import { AccessForm } from '../../AccessForm'
import { AccessPage } from '../../AccessPage'

export type LoginNotice = 'session-expired' | 'password-changed'

type Notice = { variant: 'success' | 'warning' | 'error'; title: string }

const NOTICES: Record<LoginNotice, Notice> = {
  'session-expired': {
    variant: 'warning',
    title: 'Sua sessão expirou. Entre de novo para continuar.'
  },
  'password-changed': {
    variant: 'success',
    title: 'Senha alterada. Entre com a nova senha.'
  }
}

const COOKIES_REFUSED: Notice = {
  variant: 'error',
  title:
    'Seu navegador não guardou a sessão. Permita os cookies deste site e entre de novo.'
}

const WRONG = 'E-mail ou senha incorretos.'
const LAST_ATTEMPT = `${WRONG} Mais uma tentativa errada bloqueia o acesso por 15 minutos.`

/** invariant: `until` is on the server's clock, `endsAt` on this computer's. */
type Block = { email: string; until: string | null; endsAt: number | null }

const sameEmail = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase()

function blockTitle({ until }: Block): string {
  const when = until
    ? `às ${churchTime(new Date(until)).replace(':', 'h')}`
    : 'mais tarde'
  return `Acesso bloqueado por segurança. Tente de novo ${when} ou redefina sua senha.`
}

type Props = { notice?: LoginNotice; from?: string }

export function LoginPage({ from, notice }: Props) {
  const router = useRouter()
  const { busy, run } = useBusy()
  const [message, setMessage] = useState<Notice | null>(
    notice ? NOTICES[notice] : null
  )
  const [block, setBlock] = useState<Block | null>(null)
  const [focusName, setFocusName] = useState<string>()
  const { clearErrors, control, getValues, handleSubmit, setValue } =
    useForm<LoginValues>({
      defaultValues: { email: '', password: '' },
      resolver: zodResolver(loginSchema),
      shouldFocusError: false
    })
  const email = useWatch({ control, name: 'email' })
  const secondsLeft = useSecondsLeft(block?.endsAt ?? null)
  // invariant: the block belongs to the e-mail, and ends by itself (10).
  const locked =
    block !== null && secondsLeft > 0 && sameEmail(email, block.email)
  const showBlock = block !== null && (block.endsAt === null || locked)

  const openForgotPassword = () => {
    accessEmail.set(getValues('email'))
    router.push('/forgot-password')
  }

  const showFailure = (failure: LoginFailure, sentEmail: string) => {
    if (failure.kind === 'unavailable') {
      setMessage({ variant: 'error', title: UNAVAILABLE_MESSAGE })
      return
    }
    setValue('password', '')
    if (failure.kind === 'blocked') {
      setBlock({
        email: sentEmail,
        until: failure.until,
        endsAt: failure.until ? Date.now() + failure.waitMs : null
      })
      setFocusName('email')
      return
    }
    setFocusName('password')
    setMessage(
      failure.lastAttempt
        ? { variant: 'warning', title: LAST_ATTEMPT }
        : { variant: 'error', title: WRONG }
    )
  }

  const enter = handleSubmit(values => {
    setMessage(null)
    setBlock(null)
    setFocusName(undefined)
    // why: the session lives in a cookie; without them the password would be
    // sent for nothing.
    if (!navigator.cookieEnabled) {
      setMessage(COOKIES_REFUSED)
      return
    }
    return run(
      async () => {
        let failure: LoginFailure
        try {
          failure = await login({ ...values, from })
        } catch (error) {
          setMessage({ variant: 'error', title: rejectionMessage(error) })
          return
        }
        showFailure(failure, values.email)
      },
      // why: a login that worked and still did not leave this page lost its
      // cookie on the way, and the proxy sent it back.
      () => setMessage(COOKIES_REFUSED)
    )
  })

  const alert = showBlock ? (
    <Alert
      actions={[{ label: 'Redefinir senha', onClick: openForgotPassword }]}
      live
      title={blockTitle(block)}
      variant="error"
    />
  ) : (
    message && <Alert live title={message.title} variant={message.variant} />
  )

  return (
    <AccessPage description="Painel de Gestão da IBFC" title="Entrar no Painel">
      <AccessForm
        alert={alert}
        blocked={locked}
        busy={busy}
        busyLabel="Entrando…"
        focusName={focusName}
        label="Entrar no Painel"
        onSubmit={() => void enter()}
        submitLabel="Entrar"
      >
        <TextField
          autoComplete="email"
          control={control}
          label="E-mail"
          name="email"
          onFocus={() => clearErrors('email')}
          placeholder="nome@ibfc.org.br"
          size="small"
          type="text"
        />
        <TextField
          autoComplete="current-password"
          control={control}
          label="Senha"
          name="password"
          onFocus={() => clearErrors('password')}
          placeholder="Sua senha"
          size="small"
          type="password"
        />
      </AccessForm>
      <Button onClick={openForgotPassword} size="small" variant="transparent">
        Esqueci minha senha
      </Button>
    </AccessPage>
  )
}
