import {
  DEFAULT_NUDGE_TEMPLATE,
  bareGroupName,
  fillNudgeMessage,
  groupLabel,
  lateDaysLabel
} from './nudgeMessage'
import type { NudgeTarget } from '~/types/nudge'

const target = (overrides: Partial<NudgeTarget> = {}): NudgeTarget => ({
  groupId: 'gc-fake-1',
  groupName: 'Farol',
  leaderName: 'Fulano de Teste',
  reportId: 'rel-fake-1',
  lateDays: 2,
  ...overrides
})

describe('nudgeMessage — C12: per-group substitution', () => {
  it('C12 swaps the leader first name and the bare group name', () => {
    expect(fillNudgeMessage(DEFAULT_NUDGE_TEMPLATE, target())).toBe(
      'Oi, Fulano! O relatório do GC Farol ainda não chegou. Consegue enviar até amanhã?'
    )
    expect(
      fillNudgeMessage(
        '{GC} e {GC}: {primeiro nome do líder}',
        target({ groupName: 'GC Vida Nova', leaderName: '  Beltrana  Silva ' })
      )
    ).toBe('Vida Nova e Vida Nova: Beltrana')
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
