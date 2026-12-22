import { apiFetch, HttpError, notifyForbidden } from '~/lib/http'
import type {
  AccessInput,
  InviteInput,
  MyProfile,
  PanelAccess,
  PanelInvite,
  PanelUser,
  PasswordInput
} from '~/types/settings'

/** invariant: the 403 toasts here; every other failure is the screen's to
 * word, in the field, in the modal or in its own toast. */
async function call<T>(
  path: string,
  method = 'GET',
  body?: unknown
): Promise<T | null> {
  try {
    const result = await apiFetch<{ data: T }>(
      `/api/settings/${path}`,
      { method, body: body === undefined ? undefined : JSON.stringify(body) },
      { toastErrors: false }
    )
    return result?.data ?? null
  } catch (error) {
    if (isForbidden(error)) notifyForbidden()
    throw error
  }
}

/** why: the 403 is already toasted here, so a caller that toasts its own
 * failure leaves this one out. */
export const isForbidden = (error: unknown): boolean =>
  error instanceof HttpError && error.status === 403

async function required<T>(result: Promise<T | null>): Promise<T> {
  const data = await result
  if (data === null) throw new Error('The answer has no body')
  return data
}

const userPath = (id: string) => `users/${encodeURIComponent(id)}`
const invitePath = (id: string) => `invites/${encodeURIComponent(id)}`

export type Refusal = { code: string; message: string }

const REFUSED: ReadonlySet<number> = new Set([409, 422, 423])

/** invariant: `null` unless the backend refused with a message of its own. */
export function refusalOf(error: unknown): Refusal | null {
  if (!(error instanceof HttpError) || !REFUSED.has(error.status)) return null
  const { body } = error
  if (typeof body !== 'object' || body === null) return null
  if (!('error' in body) || !('message' in body)) return null
  return typeof body.error === 'string' && typeof body.message === 'string'
    ? { code: body.error, message: body.message }
    : null
}

/** invariant: the four changes of one user or invite resolve `null` when it
 * no longer exists (204). */
export const settingsService = {
  getProfile: () => required(call<MyProfile>('profile')),
  updateProfile: (input: MyProfile) =>
    required(call<MyProfile>('profile', 'PATCH', input)),
  changePassword: async (input: PasswordInput): Promise<void> => {
    await call('password', 'POST', input)
  },
  getAccess: () => required(call<PanelAccess>('users')),
  updateAccess: (id: string, input: AccessInput) =>
    call<PanelUser>(userPath(id), 'PUT', input),
  deactivate: (id: string) => call<object>(userPath(id), 'DELETE'),
  invite: (input: InviteInput) =>
    required(call<PanelInvite>('invites', 'POST', input)),
  resendInvite: (id: string) =>
    call<PanelInvite>(`${invitePath(id)}/resend`, 'POST'),
  revokeInvite: (id: string) => call<object>(invitePath(id), 'DELETE')
}
