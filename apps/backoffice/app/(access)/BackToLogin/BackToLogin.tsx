'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@church/ui/atoms/Button'
import { Icon } from '@church/ui/atoms/Icon'

export function BackToLogin() {
  const router = useRouter()
  return (
    <Button
      className="self-start"
      onClick={() => router.push('/login')}
      size="small"
      startIcon={<Icon name="arrow_back" />}
      variant="transparent"
    >
      Voltar ao login
    </Button>
  )
}
