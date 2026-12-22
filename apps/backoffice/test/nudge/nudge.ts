import type { GroupLeader } from '~/types/home'
import type { NudgeTarget } from '~/types/nudge'

/** invariant: synthetic, obviously fake GCs and leaders only. */
export const fakeLeader = (id: string, name: string): GroupLeader => ({
  id: `lider-fake-${id}`,
  name,
  firstName: name.split(' ')[0] ?? ''
})

export const farol: NudgeTarget = {
  groupId: 'gc-fake-farol',
  groupName: 'Farol',
  leaders: [fakeLeader('fulano', 'Fulano de Teste')],
  lateDays: 1,
  // why: a Tuesday.
  meetingDate: '2026-10-06',
  nudgedToday: null
}

export const vidaNova: NudgeTarget = {
  groupId: 'gc-fake-vida-nova',
  groupName: 'GC Vida Nova',
  leaders: [
    fakeLeader('beltrana', 'Beltrana Fictícia'),
    fakeLeader('sicrano', 'Sicrano Fictício')
  ],
  lateDays: 4,
  // why: a Saturday.
  meetingDate: '2026-10-03',
  nudgedToday: null
}

export const semear: NudgeTarget = {
  groupId: 'gc-fake-semear',
  groupName: 'Semear',
  leaders: [fakeLeader('ciclano', 'Ciclano Exemplo')],
  lateDays: 2,
  // why: a Monday.
  meetingDate: '2026-10-05',
  nudgedToday: null
}
