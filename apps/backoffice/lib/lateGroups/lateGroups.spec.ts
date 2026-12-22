import { isLongLate, lateSuffix, toNudgeTarget, weekStarts } from './lateGroups'
import { fakeLateGroup } from '~/test/home'

// why: Wednesday, 7 October 2026, in São Paulo.
const WEDNESDAY = new Date('2026-10-07T15:00:00Z')

describe('lateSuffix — C41: the suffix of a late GC', () => {
  it.each([
    [2, 20, '2026-09-18', '2 relatórios'],
    [1, 7, '2026-10-01', 'há 1 semana'],
    [1, 15, '2026-09-23', 'há 2 semanas'],
    [1, 6, '2026-10-02', 'desde sex'],
    [1, 5, '2026-10-03', 'desde sáb'],
    [1, 4, '2026-10-04', 'desde dom'],
    [1, 2, '2026-10-06', 'desde ter'],
    [1, 1, '2026-10-07', 'desde qua']
  ])(
    'N5 reportCount %i, lateDays %i, lateSince %s → "%s"',
    (reportCount, lateDays, lateSince, suffix) => {
      expect(lateSuffix({ reportCount, lateDays, lateSince })).toBe(suffix)
    }
  )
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
    const { lateSince, reportCount, ...target } = fakeLateGroup(
      'farol',
      ['Fulano de Teste'],
      { groupName: 'GC Farol', lateDays: 3 }
    )

    expect(toNudgeTarget({ ...target, lateSince, reportCount })).toEqual(target)
  })
})
