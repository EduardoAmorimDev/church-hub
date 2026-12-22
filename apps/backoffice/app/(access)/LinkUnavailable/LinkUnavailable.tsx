'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@church/ui/atoms/Button'
import { UNAVAILABLE_MESSAGE } from '~/lib/accessAlert'
import { AccessPage } from '../AccessPage'

/** The link could not be checked; "Tentar de novo" asks the server again. */
export function LinkUnavailable() {
  const router = useRouter()
  const [checking, startChecking] = useTransition()
  return (
    <AccessPage
      description={UNAVAILABLE_MESSAGE}
      title="Não foi possível abrir este link."
    >
      <Button
        // why: not `disabled`, which would drop the focus if it fails again.
        aria-busy={checking}
        onClick={() => {
          if (!checking) startChecking(() => router.refresh())
        }}
      >
        Tentar de novo
      </Button>
    </AccessPage>
  )
}
