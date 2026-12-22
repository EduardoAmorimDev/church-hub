import type { NudgeTarget } from '~/types/nudge'

export const MAX_NUDGE_LENGTH = 280

export const LEADER_FIRST_NAME_VARIABLE = '{primeiro nome do líder}'
export const GROUP_VARIABLE = '{GC}'
export const MEETING_DAY_VARIABLE = '{dia da reunião}'
export const MEETING_DATE_VARIABLE = '{data}'
export const NUDGE_VARIABLES = [
  LEADER_FIRST_NAME_VARIABLE,
  GROUP_VARIABLE,
  MEETING_DAY_VARIABLE,
  MEETING_DATE_VARIABLE
] as const

export const DEFAULT_NUDGE_TEMPLATE = `Oi, ${LEADER_FIRST_NAME_VARIABLE}! O relatório do GC ${GROUP_VARIABLE} de ${MEETING_DAY_VARIABLE} (${MEETING_DATE_VARIABLE}) ainda não chegou. Consegue enviar até amanhã?`

const WEEKDAYS = [
  'domingo',
  'segunda',
  'terça',
  'quarta',
  'quinta',
  'sexta',
  'sábado'
] as const

const NAME_LIST = new Intl.ListFormat('pt-BR', { type: 'conjunction' })

/** invariant: "Ana", "Ana e Marcos", "Ana, Marcos e Rui". */
export function joinNames(names: string[]): string {
  return NAME_LIST.format(names)
}

const GROUP_PREFIX = /^GC\s+/

/** invariant: no leading "GC ", so "GC {GC}" never doubles it. */
export function bareGroupName(name: string): string {
  return name.trim().replace(GROUP_PREFIX, '')
}

export function groupLabel(name: string): string {
  return `GC ${bareGroupName(name)}`
}

export const firstNames = ({ leaders }: Pick<NudgeTarget, 'leaders'>): string =>
  joinNames(leaders.map(leader => leader.firstName))

export const fullNames = ({ leaders }: Pick<NudgeTarget, 'leaders'>): string =>
  joinNames(leaders.map(leader => leader.name))

// why: a plain calendar day, read in UTC so no offset moves it.
const meetingDay = (day: string) =>
  WEEKDAYS[new Date(`${day}T00:00:00Z`).getUTCDay()] ?? ''

const dayMonth = (day: string) => `${day.slice(8, 10)}/${day.slice(5, 7)}`

// hazard: replacers are functions because a "$&" in a name would expand.
export function fillNudgeMessage(
  template: string,
  target: NudgeTarget
): string {
  return template
    .replaceAll(LEADER_FIRST_NAME_VARIABLE, () => firstNames(target))
    .replaceAll(GROUP_VARIABLE, () => bareGroupName(target.groupName))
    .replaceAll(MEETING_DAY_VARIABLE, () => meetingDay(target.meetingDate))
    .replaceAll(MEETING_DATE_VARIABLE, () => dayMonth(target.meetingDate))
}

export function lateDaysLabel(days: number): string {
  return `Atrasado há ${days} ${days === 1 ? 'dia' : 'dias'}`
}
