import { apiFetch } from '~/lib/http'
import type { VisitorGroup } from '~/types/visitors'

/** The active growth groups, by name; an empty answer is an empty list. */
async function listGroups(): Promise<VisitorGroup[]> {
  const result = await apiFetch<{ data: VisitorGroup[] }>('/api/groups')
  return result?.data ?? []
}

export const groupsService = { list: listGroups }
