import { formatBannerDate, greetingFor, greetingLine } from './greeting'

describe('formatBannerDate — C6: the date line of the banner', () => {
  it('C6 is the São Paulo day, spelled out in lower case', () => {
    expect(formatBannerDate(new Date('2026-10-05T02:30:00Z'))).toBe(
      'domingo, 4 de outubro'
    )
  })
})

describe('greetingFor — C12: the greeting bands in São Paulo', () => {
  it.each([
    ['04:59', '2026-10-07T07:59:00Z', 'Boa noite'],
    ['05:00', '2026-10-07T08:00:00Z', 'Bom dia'],
    ['11:59', '2026-10-07T14:59:00Z', 'Bom dia'],
    ['12:00', '2026-10-07T15:00:00Z', 'Boa tarde'],
    ['17:59', '2026-10-07T20:59:00Z', 'Boa tarde'],
    ['18:00', '2026-10-07T21:00:00Z', 'Boa noite']
  ])('C12 %s (%s) → %s', (_hour, instant, greeting) => {
    expect(greetingFor(new Date(instant))).toBe(greeting)
  })
})

describe('greetingLine', () => {
  const night = new Date('2026-10-08T00:00:00Z')

  it('adds the first name of the profile', () => {
    expect(greetingLine(night, 'Denis Fictício Teste')).toBe('Boa noite, Denis')
  })

  it.each([null, undefined, '', '   '])(
    'is the greeting alone for %p',
    name => {
      expect(greetingLine(night, name)).toBe('Boa noite')
    }
  )
})
