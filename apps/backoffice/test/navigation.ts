import { useSyncExternalStore } from 'react'

/**
 * An in-memory URL behind `useSearchParams`, `usePathname` and
 * `useRouter().replace`, so a screen that keeps its state in the URL can be
 * driven and read in jsdom. Wire it with
 * `jest.mock('next/navigation', () => ({ ...actual, ...fakeNavigation }))`.
 */
let url = new URL('http://localhost/people')
const listeners = new Set<() => void>()
let snapshot = new URLSearchParams(url.search)

function publish(): void {
  snapshot = new URLSearchParams(url.search)
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const replaceSpy = jest.fn<void, [string, { scroll?: boolean }?]>(
  href => {
    url = new URL(href, url)
    publish()
  }
)

const router = {
  replace: (href: string, options?: { scroll?: boolean }) =>
    replaceSpy(href, options),
  push: (href: string) => replaceSpy(href),
  back: jest.fn(),
  forward: jest.fn(),
  refresh: jest.fn(),
  prefetch: jest.fn()
}

export const fakeNavigation = {
  useSearchParams: () => useSyncExternalStore(subscribe, () => snapshot),
  usePathname: () => useSyncExternalStore(subscribe, () => url.pathname),
  useRouter: () => router
}

/** Sets the URL before a render (e.g. `/people?tab=visitors&page=2`). */
export function setUrl(href: string): void {
  url = new URL(href, 'http://localhost')
  snapshot = new URLSearchParams(url.search)
  replaceSpy.mockClear()
}

/** The current query, as the browser would show it. */
export function currentSearch(): URLSearchParams {
  return new URLSearchParams(url.search)
}

export function currentHref(): string {
  return `${url.pathname}${url.search}`
}
