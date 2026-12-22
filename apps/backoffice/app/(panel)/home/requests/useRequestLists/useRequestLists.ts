import { useCallback, useEffect, useState } from 'react'
import { onRequestsDecided } from '~/lib/requestsStore'
import { useLatestLoad } from '~/lib/useLatestLoad'
import { requestsService } from '~/services/requests'
import type { RequestsResponse } from '~/types/requests'

export type RequestLists =
  | { status: 'loading' }
  | { status: 'error' }
  | {
      status: 'ready'
      pending: RequestsResponse
      decided: RequestsResponse
      /** why: the ages count from when the list was read. */
      loadedAt: Date
    }

/** invariant: a decision reloads both lists in place, with no skeleton, and
 * the request it decided is on hold until they arrive. */
export function useRequestLists(open: boolean, search: string) {
  const [lists, setLists] = useState<RequestLists>({ status: 'loading' })
  const latestLoad = useLatestLoad()

  const load = useCallback(
    () =>
      latestLoad(
        Promise.all([
          requestsService.list('pending', search),
          requestsService.list('decided', search)
        ])
          .then(
            ([pending, decided]): RequestLists => ({
              status: 'ready',
              pending,
              decided,
              loadedAt: new Date()
            })
          )
          .catch((): RequestLists => ({ status: 'error' })),
        setLists
      ),
    [latestLoad, search]
  )

  const reload = useCallback(() => {
    setLists({ status: 'loading' })
    void load()
  }, [load])

  useEffect(() => {
    if (!open) return
    reload()
    return onRequestsDecided(load)
  }, [open, load, reload])

  return { lists, reload }
}
