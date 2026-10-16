'use client'

import { useCallback, useMemo, useSyncExternalStore } from 'react'

// why: localStorage can throw (blocked site data, private mode); the order
// still holds for this page load through this in-memory copy.
const memory = new Map<string, string>()
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

function readRaw(key: string): string | null {
  const cached = memory.get(key)
  if (cached !== undefined) return cached
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function parseOrder(raw: string | null): string[] | undefined {
  if (raw === null) return undefined
  try {
    const value: unknown = JSON.parse(raw)
    return Array.isArray(value) && value.every(id => typeof id === 'string')
      ? value
      : undefined
  } catch {
    return undefined
  }
}

/**
 * A table's column order, kept in localStorage under `key` so a reload
 * restores it. `undefined` until a valid order exists, and always on the server.
 */
export function useStoredColumnOrder(
  key: string
): [string[] | undefined, (columnIds: string[]) => void] {
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(key),
    () => null
  )
  const columnOrder = useMemo(() => parseOrder(raw), [raw])

  const setColumnOrder = useCallback(
    (columnIds: string[]) => {
      const next = JSON.stringify(columnIds)
      memory.set(key, next)
      try {
        window.localStorage.setItem(key, next)
      } catch {
        // why: a failed write only loses the order on reload; see `memory`.
      }
      listeners.forEach(listener => listener())
    },
    [key]
  )

  return [columnOrder, setColumnOrder]
}
