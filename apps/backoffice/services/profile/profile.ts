import { apiFetch, type ApiFetchConfig } from '~/lib/http'
import type { Profile } from '~/types/profile'

/** The signed-in user's name and roles; `null` when the backend has no person. */
function get(config?: ApiFetchConfig): Promise<Profile | null> {
  return apiFetch<Profile>('/api/profile', {}, config)
}

export const profileService = { get }
