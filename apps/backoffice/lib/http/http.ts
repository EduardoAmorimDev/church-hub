'use client'

import { toast } from '@church/ui/molecules/Toast'
import { navigate } from '~/lib/navigate'
import { loginPath } from '~/lib/returnPath'

type ApiError = { error?: string; message?: string; statusCode?: number }

/**
 * invariant: every non-2xx answer rejects with this; the message stays
 * `HTTP <status>`, and `body` is the parsed answer (`{}` when unreadable),
 * so a caller can read a structured failure such as a 409 `duplicata`.
 */
export class HttpError extends Error {
  readonly status: number
  readonly body: unknown

  constructor(status: number, body: unknown) {
    super(`HTTP ${status}`)
    this.name = 'HttpError'
    this.status = status
    this.body = body
  }
}

const GENERIC_ERROR = 'Algo deu errado. Tente novamente em instantes.'
const FORBIDDEN = 'Sem permissão para realizar esta ação.'

// invariant: once the session has expired the page is leaving; every later 401
// must neither navigate again nor toast.
let sessionExpired = false

function notify(message: string): void {
  // why: the id dedupes a burst of identical failures (e.g. Promise.all),
  // and the DS toast draws the status icon (criterion 42).
  toast.error({ id: message, title: message })
}

/** The permission toast, for a caller that shows its other failures inline. */
export function notifyForbidden(): void {
  notify(FORBIDDEN)
}

const apiErrorOf = (body: unknown): ApiError =>
  typeof body === 'object' && body !== null ? body : {}

function messageFor(status: number, body: ApiError): string {
  if (status === 403) return FORBIDDEN
  if (status >= 500) return GENERIC_ERROR
  return body.message ?? GENERIC_ERROR
}

function expireSession(): Promise<never> {
  if (!sessionExpired) {
    sessionExpired = true
    navigate(loginPath(window.location.pathname, { expired: true }))
  }
  // why: the page is unloading; settling would run caller code (and its
  // toasts) against a session that is gone.
  return new Promise<never>(() => {})
}

export type ApiFetchConfig = {
  /** why: a caller that shows the failure inline (a modal alert, a card
   * error) passes `false`; the 401 redirect still happens. */
  toastErrors?: boolean
}

async function send(
  url: string,
  options: RequestInit,
  { toastErrors = true }: ApiFetchConfig = {}
): Promise<Response> {
  const headers = new Headers(options.headers)
  if (options.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  let res: Response
  try {
    res = await fetch(url, { ...options, headers })
  } catch (error) {
    if (toastErrors) notify(GENERIC_ERROR)
    throw error
  }

  if (res.status === 401) return expireSession()

  if (!res.ok) {
    const body: unknown = await res.json().catch(() => ({}))
    if (toastErrors) notify(messageFor(res.status, apiErrorOf(body)))
    throw new HttpError(res.status, body)
  }

  return res
}

/** Same handling as `apiFetch`, but resolves the raw `Response` (e.g. CSV). */
export function apiFetchRaw(
  url: string,
  options: RequestInit = {},
  config?: ApiFetchConfig
): Promise<Response> {
  return send(url, options, config)
}

/**
 * Calls a backoffice route handler. The session travels in the httpOnly
 * cookie; errors are toasted here and then rejected, a 204 resolves `null`,
 * and a 401 sends the user to the login page.
 */
export async function apiFetch<T = unknown>(
  url: string,
  options: RequestInit = {},
  config?: ApiFetchConfig
): Promise<T | null> {
  const res = await send(url, options, config)
  if (res.status === 204) return null
  return (await res.json()) as T
}
