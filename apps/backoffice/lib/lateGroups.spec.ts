import { isLongLate, lateSuffix, toNudgeTarget, weekStarts } from './lateGroups'

// why: Wednesday, 7 October 2026, in São Paulo.
const WEDNESDAY = new Date('2026-10-07T15:00:00Z')

describe('lateSuffix — C41: the suffix of a late GC', () => {
  it.each([
    [2, 20, '2 relatórios'],
    [1, 7, 'há 1 semana'],
    [1, 15, 'há 2 semanas'],
    [1, 2, 'desde ter'],
    [1, 1, 'desde qua']
  ])(
    'C41 reportCount %i, lateDays %i → "%s"',
    (reportCount, lateDays, suffix) => {
      expect(lateSuffix({ reportCount, lateDays }, WEDNESDAY)).toBe(suffix)
    }
  )

  it('C41 reads the first late day in São Paulo, not in UTC', () => {
    // why: 02:30Z on Thursday is still Wednesday 23:30 in São Paulo.
    const lateWednesdayNight = new Date('2026-10-08T02:30:00Z')

    expect(
      lateSuffix({ reportCount: 1, lateDays: 1 }, lateWednesdayNight)
    ).toBe('desde qua')
  })
})

describe('isLongLate', () => {
  it('is true above 14 days only', () => {
    expect(isLongLate(14)).toBe(false)
    expect(isLongLate(15)).toBe(true)
  })
})

describe('weekStarts', () => {
  it('lists the Sunday of this week and of the weeks before it', () => {
    expect(weekStarts(WEDNESDAY, 2)).toEqual([
      '2026-10-04',
      '2026-09-27',
      '2026-09-20'
    ])
  })

  it('a Sunday starts its own week', () => {
    expect(weekStarts(new Date('2026-10-04T12:00:00Z'), 0)).toEqual([
      '2026-10-04'
    ])
  })
})

describe('toNudgeTarget', () => {
  it('keeps the fields the nudge modal reads', () => {
    expect(
      toNudgeTarget({
        groupId: 'gc-fake-farol',
        groupName: 'GC Farol',
        leaderName: 'Denis Fictício Teste',
        reportId: 'rel-fake-farol',
        lateDays: 3,
        reportCount: 1
      })
    ).toEqual({
      groupId: 'gc-fake-farol',
      groupName: 'GC Farol',
      leaderName: 'Denis Fictício Teste',
      reportId: 'rel-fake-farol',
      lateDays: 3
    })
  })
})
