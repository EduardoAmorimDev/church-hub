'use client'

import { useCallback, useMemo } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'

export const SETTINGS_STEPS = [
  'profile',
  'password',
  'users',
  'invite',
  'edit',
  'deactivate',
  'revoke'
] as const

export type SettingsStep = (typeof SETTINGS_STEPS)[number]

/** invariant: `id` is the user's or the invite's opaque id, never a name or
 * an e-mail; `step` null keeps the modal closed. */
export type SettingsUrlState = { step: SettingsStep | null; id: string | null }

const STEP_PARAM = 'settings'
const ID_PARAM = 'settings-id'
const STEPS_WITH_ID: ReadonlySet<SettingsStep> = new Set([
  'edit',
  'deactivate',
  'revoke'
])

type ParamsLike = Pick<URLSearchParams, 'get'>

/** invariant: an unknown step is ignored; one that needs an id and has none
 * is the users list. */
export function readSettingsUrl(params: ParamsLike): SettingsUrlState {
  const value = params.get(STEP_PARAM)
  const step = SETTINGS_STEPS.find(item => item === value) ?? null
  if (!step || !STEPS_WITH_ID.has(step)) return { step, id: null }
  const id = params.get(ID_PARAM)?.trim()
  return id ? { step, id } : { step: 'users', id: null }
}

/** The page's own query with the settings replaced; empty or with `?`. */
export function settingsQuery(
  current: string,
  { step, id }: SettingsUrlState
): string {
  const query = new URLSearchParams(current)
  query.delete(STEP_PARAM)
  query.delete(ID_PARAM)
  if (step) query.set(STEP_PARAM, step)
  if (step && id) query.set(ID_PARAM, id)
  const text = query.toString()
  return text ? `?${text}` : ''
}

/** why: a page hook rebuilds its own query; a search still waiting for its
 * debounce must not close the settings opened over it. */
export const keepSettings = (query: string, current: ParamsLike): string =>
  settingsQuery(query, readSettingsUrl(current))

export function useSettingsUrl() {
  const params = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()
  const state = useMemo(() => readSettingsUrl(params), [params])

  const go = useCallback(
    (step: SettingsStep | null, id: string | null = null) => {
      const query = settingsQuery(params.toString(), { step, id })
      router.replace(`${pathname}${query}`, { scroll: false })
    },
    [params, pathname, router]
  )

  return { state, go }
}
