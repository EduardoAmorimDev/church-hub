'use client'

import { useSyncExternalStore } from 'react'

const TICK_MS = 250

function subscribe(onTick: () => void) {
  const timer = setInterval(onTick, TICK_MS)
  return () => clearInterval(timer)
}

/** invariant: whole seconds until `deadline` (epoch ms), 0 once it is past or
 * absent; it reads the clock, so a suspended tab catches up. */
export function useSecondsLeft(deadline: number | null): number {
  return useSyncExternalStore(
    subscribe,
    () =>
      deadline === null
        ? 0
        : Math.max(0, Math.ceil((deadline - Date.now()) / 1000)),
    () => 0
  )
}
