import type { NudgeTarget } from '~/types/nudge'

/** invariant: synthetic, obviously fake GCs and leaders only. */
export const farol: NudgeTarget = {
  groupId: 'gc-fake-farol',
  groupName: 'Farol',
  leaderName: 'Fulano de Teste',
  reportId: 'rel-fake-farol',
  lateDays: 1
}

export const vidaNova: NudgeTarget = {
  groupId: 'gc-fake-vida-nova',
  groupName: 'GC Vida Nova',
  leaderName: 'Beltrana Fictícia',
  reportId: 'rel-fake-vida-nova',
  lateDays: 4
}

export const semear: NudgeTarget = {
  groupId: 'gc-fake-semear',
  groupName: 'Semear',
  leaderName: 'Ciclano Exemplo',
  reportId: 'rel-fake-semear',
  lateDays: 2
}

export const semRelatorio: NudgeTarget = {
  groupId: 'gc-fake-sem-relatorio',
  groupName: 'Sem Relatório',
  leaderName: 'Pessoa Fictícia',
  reportId: null,
  lateDays: 9
}
