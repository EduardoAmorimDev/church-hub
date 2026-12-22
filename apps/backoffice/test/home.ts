import { daysBefore } from '~/lib/churchDate'
import { fakeLeader } from '~/test/nudge'
import type { LateGroup } from '~/types/home'

/** why: Wednesday, the church's day the home specs run on. */
const TODAY = '2026-10-07'

/** invariant: a synthetic late GC whose dates follow `lateDays` back from `TODAY`. */
export function fakeLateGroup(
  slug: string,
  leaderNames: string[],
  extra: Partial<LateGroup> & Pick<LateGroup, 'groupName' | 'lateDays'>
): LateGroup {
  return {
    groupId: `gc-fake-${slug}`,
    leaders: leaderNames.map((name, index) =>
      fakeLeader(`${slug}-${index + 1}`, name)
    ),
    reportCount: 1,
    meetingDate: daysBefore(TODAY, extra.lateDays),
    lateSince: daysBefore(TODAY, extra.lateDays - 1),
    nudgedToday: null,
    ...extra
  }
}

export const NUDGED = {
  by: 'Mentor Fictício',
  // why: 14:32 in São Paulo.
  at: '2026-10-07T17:32:00.000Z'
}
