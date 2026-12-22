'use client'

import { useCallback, useMemo } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { churchToday, daysBefore } from '~/lib/churchDate'
import { keepSettings } from '~/lib/settingsUrl'

export const FIRST_VISIT_RANGES = ['7d', '30d', '90d'] as const
export type FirstVisitRange = (typeof FIRST_VISIT_RANGES)[number]

export const ADD_VISITOR_MODAL = 'add-visitor'

/** invariant: the visitors tab's whole URL state (`.checks/visitors.md`,
 * Landing); `page` 1 and empty values are never written. */
export type VisitorsUrlState = {
  search: string
  group: string | null
  firstVisit: FirstVisitRange | null
  page: number
  detail: string | null
  modal: typeof ADD_VISITOR_MODAL | null
}

type ParamsLike = Pick<URLSearchParams, 'get'>

const RANGE_DAYS: Record<FirstVisitRange, number> = {
  '7d': 7,
  '30d': 30,
  '90d': 90
}

const isRange = (value: unknown): value is FirstVisitRange =>
  FIRST_VISIT_RANGES.some(range => range === value)

const nonEmpty = (value: string | null) =>
  value !== null && value.trim() !== '' ? value : null

/** invariant: an invalid value is ignored, as if absent. */
export function readVisitorsUrl(params: ParamsLike): VisitorsUrlState {
  const firstVisit = params.get('first-visit')
  const page = Number(params.get('page'))
  return {
    search: params.get('search') ?? '',
    group: nonEmpty(params.get('group')),
    firstVisit: isRange(firstVisit) ? firstVisit : null,
    page: Number.isInteger(page) && page > 1 ? page : 1,
    detail: nonEmpty(params.get('detail')),
    modal: params.get('modal') === ADD_VISITOR_MODAL ? ADD_VISITOR_MODAL : null
  }
}

/** The query string (with `?`) for `state`, keeping the page's `tab`. */
export function visitorsQuery(
  tab: string | null,
  state: VisitorsUrlState
): string {
  const query = new URLSearchParams()
  if (tab) query.set('tab', tab)
  if (state.search !== '') query.set('search', state.search)
  if (state.group) query.set('group', state.group)
  if (state.firstVisit) query.set('first-visit', state.firstVisit)
  if (state.page > 1) query.set('page', String(state.page))
  if (state.detail) query.set('detail', state.detail)
  if (state.modal) query.set('modal', state.modal)
  const text = query.toString()
  return text ? `?${text}` : ''
}

/** `firstVisitFrom` for a range: the church's today minus its days. */
export function firstVisitFrom(range: FirstVisitRange, now: Date): string {
  return daysBefore(churchToday(now), RANGE_DAYS[range])
}

/**
 * Reads the visitors tab's state from the URL and replaces it without
 * scrolling; a change of search or filter goes back to page 1 (criterion 12).
 */
export function useVisitorsUrl() {
  const params = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()
  const state = useMemo(() => readVisitorsUrl(params), [params])

  const update = useCallback(
    (patch: Partial<VisitorsUrlState>) => {
      const current = readVisitorsUrl(params)
      const narrows =
        ('search' in patch && patch.search !== current.search) ||
        ('group' in patch && patch.group !== current.group) ||
        ('firstVisit' in patch && patch.firstVisit !== current.firstVisit)
      const next = {
        ...current,
        ...patch,
        page: narrows ? 1 : (patch.page ?? current.page)
      }
      const query = visitorsQuery(params.get('tab'), next)
      router.replace(`${pathname}${keepSettings(query, params)}`, {
        scroll: false
      })
    },
    [params, pathname, router]
  )

  return { state, update }
}
