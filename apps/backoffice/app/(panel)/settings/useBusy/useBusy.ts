'use client'

import { useCallback, useRef, useState } from 'react'

/** invariant: one run at a time; a second click before the first settles is
 * dropped, even inside the same render (criterion 59). */
export function useBusy() {
  const running = useRef(false)
  const [busy, setBusy] = useState(false)

  const run = useCallback(async (action: () => Promise<void>) => {
    if (running.current) return
    running.current = true
    setBusy(true)
    try {
      await action()
    } finally {
      running.current = false
      setBusy(false)
    }
  }, [])

  return { busy, run }
}
