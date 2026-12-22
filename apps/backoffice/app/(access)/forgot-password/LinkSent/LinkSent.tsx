'use client'

import type { ReactNode } from 'react'
import { Button } from '@church/ui/atoms/Button'
import { useSecondsLeft } from '~/lib/useSecondsLeft'
import { AccessPage } from '../../AccessPage'
import { BackToLogin } from '../../BackToLogin'

type Props = {
  alert: ReactNode
  busy: boolean
  /** invariant: epoch ms from which another link can be asked for (RN-07). */
  resendAt: number
  onResend: () => void
}

export function LinkSent({ alert, busy, onResend, resendAt }: Props) {
  const secondsLeft = useSecondsLeft(resendAt)
  const waiting = secondsLeft > 0 ? `Reenviar em ${secondsLeft} s` : null

  return (
    <AccessPage
      description={[
        'Se o e-mail estiver cadastrado, você vai receber um link em instantes.',
        'O link vale por 1 hora.'
      ]}
      focusTitle
      title="Link enviado"
    >
      {alert}
      <Button disabled={busy || waiting !== null} onClick={onResend}>
        {busy ? 'Enviando…' : (waiting ?? 'Reenviar link')}
      </Button>
      <BackToLogin />
    </AccessPage>
  )
}
