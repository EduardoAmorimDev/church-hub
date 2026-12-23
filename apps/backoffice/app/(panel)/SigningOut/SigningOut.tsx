'use client'

import { useRef } from 'react'
import { Spinner } from '@church/ui/atoms/Spinner'
import { Typography } from '@church/ui/atoms/Typography'
import { useModalLayer } from '@church/ui/utils'

/**
 * Covers the panel while the session ends.
 * invariant: above the toasts (60), whose "Tentar novamente" would start a
 * send that the logout drops; it takes the focus and has no way to close.
 */
export function SigningOut() {
  const ref = useRef<HTMLDivElement>(null)
  const layer = useModalLayer(true, { ref })

  return (
    <div
      aria-label="Saindo…"
      aria-modal="true"
      className="bg-scrim fixed inset-0 z-70 grid place-items-center p-4 focus-visible:outline-none"
      onKeyDown={layer.onKeyDown}
      ref={ref}
      role="dialog"
      tabIndex={-1}
    >
      <div className="bg-surface text-primary shadow-elevation-deep-high-bottom flex items-center gap-3 rounded-2xl p-6">
        <Spinner aria-hidden size="medium" />
        <Typography as="p" className="m-0" role="status" variant="p2">
          Saindo…
        </Typography>
      </div>
    </div>
  )
}
