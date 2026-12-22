'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@church/ui/atoms/Button'
import type { LinkProblem } from '~/types/access'
import { AccessPage } from '../../AccessPage'

type Copy = { title: string; description: string; button: string }

const GO_TO_LOGIN = 'Ir para o login'

const COPY: Record<LinkProblem, Copy> = {
  expired: {
    title: 'Convite expirado',
    description:
      'Este convite expirou. Peça um novo convite a quem convidou você.',
    button: GO_TO_LOGIN
  },
  used: {
    title: 'Convite já usado',
    description: 'Este convite já foi usado. Entre com seu e-mail e senha.',
    button: 'Entrar'
  },
  cancelled: {
    title: 'Convite cancelado',
    description: 'Este convite foi cancelado.',
    button: GO_TO_LOGIN
  },
  invalid: {
    title: 'Convite inválido',
    description:
      'Este link não é válido. Peça um novo convite a quem convidou você.',
    button: GO_TO_LOGIN
  }
}

type Props = { problem: LinkProblem; focusTitle?: boolean }

export function InviteProblem({ focusTitle, problem }: Props) {
  const router = useRouter()
  const { button, description, title } = COPY[problem]
  return (
    <AccessPage description={description} focusTitle={focusTitle} title={title}>
      <Button onClick={() => router.push('/login')}>{button}</Button>
    </AccessPage>
  )
}
