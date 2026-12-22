import { apiFetch, type ApiFetchConfig } from '~/lib/http'
import type { VisitorGroup } from '~/types/visitors'

/** The active growth groups, by name; an empty answer is an empty list. */
async function listGroups(config?: ApiFetchConfig): Promise<VisitorGroup[]> {
  const result = await apiFetch<{ data: VisitorGroup[] }>(
    '/api/groups',
    {},
    config
  )
  return result?.data ?? []
}

export const groupsService = { list: listGroups }
