import { formatIsoDate, formatMobilePhone, formatPhone } from './format'

describe('formatPhone — C9', () => {
  it.each([
    ['11900000000', '(11) 9 0000-0000'],
    ['(11) 90000-0000', '(11) 9 0000-0000'],
    ['1190000000', '1190000000'],
    ['5511900000000', '5511900000000'],
    ['', '']
  ])('formatPhone(%p) → %p', (input, expected) => {
    expect(formatPhone(input)).toBe(expected)
  })
})

describe('formatMobilePhone', () => {
  it.each([
    ['51989309158', '(51) 98930-9158'],
    ['5133334444', '(51) 3333-4444'],
    ['123', '123']
  ])('formatMobilePhone(%p) → %p', (input, expected) => {
    expect(formatMobilePhone(input)).toBe(expected)
  })
})

describe('formatIsoDate', () => {
  it.each([
    ['2026-12-13', '13/12/2026'],
    ['13/12/2026', '13/12/2026']
  ])('formatIsoDate(%p) → %p', (input, expected) => {
    expect(formatIsoDate(input)).toBe(expected)
  })
})
