'use client'

import { useCallback, useRef, useState } from 'react'
import { unstable_rethrow } from 'next/navigation'

const REDIRECT_LIMIT_MS = 10_000

/** invariant: one run at a time; a second click before the first settles is
 * dropped, even inside the same render (criterion 59). */
export function useBusy() {
  const running = useRef(false)
  const [busy, setBusy] = useState(false)

  const run = useCallback(
    async (action: () => Promise<void>, onStuck?: () => void) => {
      if (running.current) return
      running.current = true
      setBusy(true)
      const release = () => {
        running.current = false
        setBusy(false)
      }
      try {
        await action()
      } catch (error) {
        // why: a redirect stays busy until its page replaces this one; one that
        // lands here again (a session cookie refused) must not lock the screen.
        const limit = setTimeout(() => {
          release()
          onStuck?.()
        }, REDIRECT_LIMIT_MS)
        unstable_rethrow(error)
        clearTimeout(limit)
        release()
        throw error
      }
      release()
    },
    []
  )

  return { busy, run }
}
