import { churchTime, churchToday, daysBefore } from './churchDate'

describe('churchToday', () => {
  it('reads the calendar day in São Paulo, not in UTC', () => {
    expect(churchToday(new Date('2026-12-15T02:30:00Z'))).toBe('2026-12-14')
    expect(churchToday(new Date('2026-12-15T03:00:00Z'))).toBe('2026-12-15')
  })
})

describe('daysBefore', () => {
  it.each([
    ['2026-12-15', 0, '2026-12-15'],
    ['2026-12-15', 30, '2026-11-15'],
    ['2026-03-01', 1, '2026-02-28']
  ])('daysBefore(%p, %p) → %p', (day, days, expected) => {
    expect(daysBefore(day, days)).toBe(expected)
  })
})

describe('churchTime', () => {
  it.each([
    ['2026-12-15T00:14:00Z', '21:14'],
    ['2026-12-15T03:00:00Z', '00:00']
  ])('reads %s as %s in São Paulo', (iso, expected) => {
    expect(churchTime(new Date(iso))).toBe(expected)
  })
})
