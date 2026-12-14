import type { NudgeTarget } from '~/types/nudge'

export const MAX_NUDGE_LENGTH = 280

export const LEADER_FIRST_NAME_VARIABLE = '{primeiro nome do líder}'
export const GROUP_VARIABLE = '{GC}'
export const NUDGE_VARIABLES = [
  LEADER_FIRST_NAME_VARIABLE,
  GROUP_VARIABLE
] as const

// why: the Figma text without " de {dia da reunião} ({data})", which the
// backend cannot fill yet (task Unresolved 4).
export const DEFAULT_NUDGE_TEMPLATE = `Oi, ${LEADER_FIRST_NAME_VARIABLE}! O relatório do GC ${GROUP_VARIABLE} ainda não chegou. Consegue enviar até amanhã?`

const GROUP_PREFIX = /^GC\s+/

/** invariant: no leading "GC ", so "GC {GC}" never doubles it. */
export function bareGroupName(name: string): string {
  return name.trim().replace(GROUP_PREFIX, '')
}

export function groupLabel(name: string): string {
  return `GC ${bareGroupName(name)}`
}

export function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? ''
}

export function fillNudgeMessage(
  template: string,
  target: NudgeTarget
): string {
  return template
    .replaceAll(LEADER_FIRST_NAME_VARIABLE, firstName(target.leaderName))
    .replaceAll(GROUP_VARIABLE, bareGroupName(target.groupName))
}

export function lateDaysLabel(days: number): string {
  return `Atrasado há ${days} ${days === 1 ? 'dia' : 'dias'}`
}
