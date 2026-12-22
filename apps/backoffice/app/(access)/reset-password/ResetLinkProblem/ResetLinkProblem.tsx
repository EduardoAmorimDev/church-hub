'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@church/ui/atoms/Button'
import type { LinkProblem } from '~/types/access'
import { AccessPage } from '../../AccessPage'
import { BackToLogin } from '../../BackToLogin'

const INVALID = 'Este link não é válido. Peça um novo.'

const DESCRIPTION: Record<LinkProblem, string> = {
  expired: 'Este link expirou. Peça um novo.',
  used: 'Este link já foi usado. Peça um novo.',
  invalid: INVALID,
  // why: only an invite is cancelled; a password link never gets here.
  cancelled: INVALID
}

type Props = { problem: LinkProblem; focusTitle?: boolean }

export function ResetLinkProblem({ focusTitle, problem }: Props) {
  const router = useRouter()
  return (
    <AccessPage
      description={DESCRIPTION[problem]}
      focusTitle={focusTitle}
      title="Link expirado"
    >
      <Button onClick={() => router.push('/forgot-password')}>
        Enviar novo link
      </Button>
      <BackToLogin />
    </AccessPage>
  )
}
