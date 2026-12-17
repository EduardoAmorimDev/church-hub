import { useCallback, useRef } from 'react'

/** invariant: only the latest read paints, and a superseded one resolves with
 * the read that replaced it, so whoever awaits any of them sees its data.
 * hazard: `read` must not reject; turn a failure into a value first. */
export function useLatestLoad() {
  const latest = useRef<Promise<void> | null>(null)

  return useCallback(
    <T>(read: Promise<T>, paint: (value: T) => void): Promise<void> => {
      const run: Promise<void> = read.then(async value => {
        if (latest.current === run) paint(value)
        else await latest.current
      })
      latest.current = run
      return run
    },
    []
  )
}
