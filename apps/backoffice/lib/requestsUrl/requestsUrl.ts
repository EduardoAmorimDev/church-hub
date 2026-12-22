'use client'

import { useCallback, useMemo } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { keepSettings } from '~/lib/settingsUrl'

export const REQUESTS_DRAWER = 'requests'

/** invariant: the whole URL state of the requests on `/home`; without
 * `drawer=requests` the other two are ignored (task, Decided). */
export type RequestsUrlState = {
  open: boolean
  search: string
  detail: string | null
}

const CLOSED: RequestsUrlState = { open: false, search: '', detail: null }

type ParamsLike = Pick<URLSearchParams, 'get'>

const nonEmpty = (value: string | null) =>
  value !== null && value.trim() !== '' ? value : null

/** invariant: an invalid value is ignored, as if absent. */
export function readRequestsUrl(params: ParamsLike): RequestsUrlState {
  if (params.get('drawer') !== REQUESTS_DRAWER) return CLOSED
  return {
    open: true,
    search: params.get('search') ?? '',
    detail: nonEmpty(params.get('detail'))
  }
}

/** invariant: starts with `?`; closed, it is empty. */
export function requestsQuery(state: RequestsUrlState): string {
  if (!state.open) return ''
  const query = new URLSearchParams({ drawer: REQUESTS_DRAWER })
  if (state.search !== '') query.set('search', state.search)
  if (state.detail) query.set('detail', state.detail)
  return `?${query.toString()}`
}

export function useRequestsUrl() {
  const params = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()
  const state = useMemo(() => readRequestsUrl(params), [params])

  const update = useCallback(
    (patch: Partial<RequestsUrlState>) => {
      const next = { ...readRequestsUrl(params), ...patch }
      const query = keepSettings(requestsQuery(next), params)
      router.replace(`${pathname}${query}`, { scroll: false })
    },
    [params, pathname, router]
  )

  return { state, update }
}
