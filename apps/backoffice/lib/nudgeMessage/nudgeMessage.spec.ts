import {
  DEFAULT_NUDGE_TEMPLATE,
  NUDGE_VARIABLES,
  bareGroupName,
  fillNudgeMessage,
  firstNames,
  fullNames,
  groupLabel,
  lateDaysLabel
} from './nudgeMessage'
import { fakeLeader, farol } from '~/test/nudge'
import type { NudgeTarget } from '~/types/nudge'

const target = (overrides: Partial<NudgeTarget> = {}): NudgeTarget => ({
  ...farol,
  ...overrides
})

const ana = fakeLeader('1', 'Ana Fictícia')
const marcos = fakeLeader('2', 'Marcos Fictício')
const rui = fakeLeader('3', 'Rui Fictício')

describe('nudgeMessage — every leader of the GC', () => {
  it.each([
    [[ana], 'Ana', 'Ana Fictícia'],
    [[ana, marcos], 'Ana e Marcos', 'Ana Fictícia e Marcos Fictício'],
    [
      [ana, marcos, rui],
      'Ana, Marcos e Rui',
      'Ana Fictícia, Marcos Fictício e Rui Fictício'
    ]
  ])('N7 joins the leaders of %#', (leaders, first, full) => {
    expect(firstNames({ leaders })).toBe(first)
    expect(fullNames({ leaders })).toBe(full)
    expect(
      fillNudgeMessage('Oi, {primeiro nome do líder}!', target({ leaders }))
    ).toBe(`Oi, ${first}!`)
  })
})

describe('nudgeMessage — C12: per-group substitution', () => {
  it('N13 the default text is the one in Figma, and fills with the GC', () => {
    expect(DEFAULT_NUDGE_TEMPLATE).toBe(
      'Oi, {primeiro nome do líder}! O relatório do GC {GC} de {dia da reunião} ({data}) ainda não chegou. Consegue enviar até amanhã?'
    )
    expect(fillNudgeMessage(DEFAULT_NUDGE_TEMPLATE, target())).toBe(
      'Oi, Fulano! O relatório do GC Farol de terça (06/10) ainda não chegou. Consegue enviar até amanhã?'
    )
  })

  it.each([
    ['2026-10-04', 'domingo', '04/10'],
    ['2026-10-05', 'segunda', '05/10'],
    ['2026-10-06', 'terça', '06/10'],
    ['2026-10-07', 'quarta', '07/10'],
    ['2026-10-08', 'quinta', '08/10'],
    ['2026-10-09', 'sexta', '09/10'],
    ['2026-01-31', 'sábado', '31/01']
  ])('N14 %s reads "%s" and "%s"', (meetingDate, day, date) => {
    expect(
      fillNudgeMessage('{dia da reunião}|{data}', target({ meetingDate }))
    ).toBe(`${day}|${date}`)
  })

  it('N15 lists the four variables in the order of the design', () => {
    expect(NUDGE_VARIABLES).toEqual([
      '{primeiro nome do líder}',
      '{GC}',
      '{dia da reunião}',
      '{data}'
    ])
  })

  it('C12 swaps every occurrence, a "$&" in a name included', () => {
    expect(
      fillNudgeMessage('{GC} e {GC}', target({ groupName: 'GC Vida $& Nova' }))
    ).toBe('Vida $& Nova e Vida $& Nova')
  })

  it('C12 adds the "GC " prefix only when the name lacks it', () => {
    expect(groupLabel('Farol')).toBe('GC Farol')
    expect(groupLabel('GC Farol')).toBe('GC Farol')
    expect(bareGroupName('GC Farol')).toBe('Farol')
    expect(groupLabel('GCelestial')).toBe('GC GCelestial')
  })

  it('labels the late days in singular and plural', () => {
    expect(lateDaysLabel(1)).toBe('Atrasado há 1 dia')
    expect(lateDaysLabel(4)).toBe('Atrasado há 4 dias')
  })
})
