import { useEffect, useRef, useState } from 'react'
import { requestsService } from '~/services/requests'
import type { ChangeRequestDetail } from '~/types/requests'

export type RequestDetailState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; request: ChangeRequestDetail }

const LOADING: RequestDetailState = { status: 'loading' }

/** invariant: `onNotFound` runs on a 204, a request that does not exist. */
export function useRequestDetail(
  id: string | null,
  onNotFound: () => void
): { detail: RequestDetailState; retry: () => void } {
  const [loaded, setLoaded] = useState<{
    id: string
    detail: RequestDetailState
  } | null>(null)
  const [attempt, setAttempt] = useState(0)
  const onNotFoundRef = useRef(onNotFound)

  useEffect(() => {
    onNotFoundRef.current = onNotFound
  })

  useEffect(() => {
    if (id === null) return
    let active = true
    setLoaded({ id, detail: LOADING })
    requestsService
      .get(id)
      .then(request => {
        if (!active) return
        if (request) setLoaded({ id, detail: { status: 'ready', request } })
        else onNotFoundRef.current()
      })
      .catch(() => {
        if (active) setLoaded({ id, detail: { status: 'error' } })
      })
    return () => {
      active = false
    }
  }, [id, attempt])

  return {
    // invariant: never the previous request under the next one's id.
    detail: loaded && loaded.id === id ? loaded.detail : LOADING,
    retry: () => setAttempt(value => value + 1)
  }
}
