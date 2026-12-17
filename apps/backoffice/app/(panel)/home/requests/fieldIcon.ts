import type { IconName } from '@church/ui/atoms/Icon'
import type { RequestChange } from '~/types/requests'

const FIELD_ICON: Record<
  Exclude<RequestChange['campo'], 'diaHorario'>,
  IconName
> = {
  telefone: 'call',
  email: 'mail',
  profissao: 'work',
  endereco: 'home',
  dataNascimento: 'cake',
  estadoCivil: 'favorite'
}

/** why: Figma 828:33743 gives "Dia e horário" a calendar and "Horário da
 * reunião" a clock, though both are the same field (Unresolved 15). */
export function fieldIcon(change: RequestChange): IconName {
  if (change.campo !== 'diaHorario') return FIELD_ICON[change.campo]
  return change.atual.diaSemana === change.novo.diaSemana ? 'schedule' : 'event'
}
