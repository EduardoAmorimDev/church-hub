'use client'

import { useCallback, useEffect, useRef } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'

/**
 * The query to write over, and the way to write it without scrolling.
 * hazard: `useSearchParams` stays behind until the navigation commits; a second
 * write built on it would undo the first (reopen a drawer just closed).
 */
export function useLatestParams() {
  const params = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()
  const shown = params.toString()
  /** invariant: the queries written here and not yet shown, oldest first. */
  const written = useRef<string[]>([])

  // why: a query not written here (a link, "back") wins over what was pending.
  useEffect(() => {
    const at = written.current.lastIndexOf(shown)
    written.current = at < 0 ? [] : written.current.slice(at + 1)
  }, [shown])

  const latest = useCallback(
    () => new URLSearchParams(written.current.at(-1) ?? shown),
    [shown]
  )

  const write = useCallback(
    (query: string) => {
      written.current.push(new URLSearchParams(query).toString())
      router.replace(`${pathname}${query}`, { scroll: false })
    },
    [pathname, router]
  )

  return { params, latest, write }
}
