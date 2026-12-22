import { unstable_rethrow } from 'next/navigation'

export const OFFLINE_MESSAGE =
  'Não foi possível conectar. Verifique sua internet.'
export const UNAVAILABLE_MESSAGE =
  'Algo deu errado. Tente novamente em instantes.'

/** invariant: the message for a server action that rejected; the redirect of
 * one that worked is rethrown, because Next follows it. */
export function rejectionMessage(error: unknown): string {
  unstable_rethrow(error)
  // why: `fetch` rejects with a TypeError when the request never got out.
  return error instanceof TypeError || !navigator.onLine
    ? OFFLINE_MESSAGE
    : UNAVAILABLE_MESSAGE
}
