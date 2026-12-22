import { churchTime, churchToday } from '~/lib/churchDate'
import { formatIsoDate } from '~/lib/format'
import { currentText, formatHour, nextText } from '~/lib/requestChange'
import type { Role } from '~/types/profile'
import type {
  ChangeRequest,
  RequestChange,
  RequestDecision,
  RequestOutcome,
  RequestsSummary
} from '~/types/requests'

const HOUR_MS = 3_600_000
const DAY_MS = 24 * HOUR_MS

/** invariant: a request older than this reads in attention (RN-03). */
const OLD_AFTER_DAYS = 7

type FieldText = { label: string; feminine: boolean }

const FIELD_TEXT: Record<
  Exclude<RequestChange['campo'], 'diaHorario'>,
  FieldText
> = {
  telefone: { label: 'Telefone', feminine: false },
  email: { label: 'E-mail', feminine: false },
  profissao: { label: 'Profissão', feminine: true },
  endereco: { label: 'Endereço', feminine: false },
  dataNascimento: { label: 'Data de nascimento', feminine: true },
  estadoCivil: { label: 'Estado civil', feminine: false }
}

// why: Unresolved 15, the GC's day and time are one field with two names.
function fieldText(change: RequestChange): FieldText {
  if (change.campo !== 'diaHorario') return FIELD_TEXT[change.campo]
  const sameDay = change.atual.diaSemana === change.novo.diaSemana
  return {
    label: sameDay ? 'Horário da reunião' : 'Dia e horário',
    feminine: false
  }
}

export const fieldLabel = (change: RequestChange): string =>
  fieldText(change).label

/** why: the list's tag shortens the birth date to "Nascimento" (Figma); a
 * sentence keeps the full name. */
export const fieldTag = (change: RequestChange): string =>
  change.campo === 'dataNascimento' ? 'Nascimento' : fieldLabel(change)

export const fieldName = (change: RequestChange): string =>
  fieldLabel(change).toLowerCase()

/** invariant: the verb agrees with the field (Unresolved 11). */
export function approvedText(change: RequestChange, name: string): string {
  const { label, feminine } = fieldText(change)
  return `${label} de ${name} ${feminine ? 'aprovada' : 'aprovado'}`
}

/** invariant: `null` without a change in the Painel (criterion 21). */
export function conflictText(change: RequestChange): string | null {
  if (!change.alteradoNoPainelEm) return null
  const { feminine } = fieldText(change)
  const [, month, day] = churchToday(new Date(change.alteradoNoPainelEm)).split(
    '-'
  )
  const subject = `${feminine ? 'A' : 'O'} ${fieldName(change)}`
  const verb = feminine ? 'foi alterada' : 'foi alterado'
  return `${subject} ${verb} no Painel em ${day}/${month}, depois do pedido. Aprovar substitui o valor atual.`
}

const elapsed = (sentAt: string, now: Date) =>
  now.getTime() - Date.parse(sentAt)

export const ageInDays = (sentAt: string, now: Date): number =>
  Math.floor(elapsed(sentAt, now) / DAY_MS)

/** invariant: hours below 24 h, then whole days (criterion 13). */
export function ageText(sentAt: string, now: Date): string {
  const days = ageInDays(sentAt, now)
  if (days >= 1) return `há ${days} ${days === 1 ? 'dia' : 'dias'}`
  const hours = Math.floor(elapsed(sentAt, now) / HOUR_MS)
  return hours >= 1 ? `há ${hours} h` : 'há menos de 1 h'
}

/** invariant: 7 days is not old, 8 is. */
export const isOldAge = (days: number): boolean => days > OLD_AFTER_DAYS

/** invariant: the roles the contract gives requests to (RN-01). */
export type RequestsRole = Exclude<Role, 'lider'>

/** invariant: accumulated roles add up, so secretaria with mentor covers both
 * kinds and reads them as the admin does; `null` sees no request. */
export function requestsRole(roles: readonly Role[]): RequestsRole | null {
  const secretaria = roles.includes('secretaria')
  const mentor = roles.includes('mentor')
  if (roles.includes('admin') || (secretaria && mentor)) return 'admin'
  if (secretaria) return 'secretaria'
  return mentor ? 'mentor' : null
}

export const REQUESTS_TITLE: Record<
  RequestsRole,
  { card: string; drawer: string }
> = {
  admin: { card: 'Solicitações para aprovar', drawer: 'Solicitações' },
  secretaria: {
    card: 'Alterações de perfil para aprovar',
    drawer: 'Alterações de perfil'
  },
  mentor: { card: 'Edições de GC para aprovar', drawer: 'Edições de GC' }
}

const count = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`

/** invariant: criteria 1 and 2 - only the admin reads the split by kind. */
export function summaryContext(
  role: RequestsRole,
  { aprovaveisEmLote, deGc, dePerfil, maisAntigaHaDias }: RequestsSummary
): string {
  const age =
    maisAntigaHaDias === null
      ? null
      : maisAntigaHaDias < 1
        ? 'há menos de 1 dia'
        : `há ${count(maisAntigaHaDias, 'dia', 'dias')}`
  const oldest = role === 'admin' ? 'a mais antiga' : 'A mais antiga'
  return [
    ...(role === 'admin' ? [`${dePerfil} de perfil`, `${deGc} de GC`] : []),
    ...(age ? [`${oldest} ${age}`] : []),
    `${count(aprovaveisEmLote, 'pode ser aprovada', 'podem ser aprovadas')} em lote`
  ].join(' · ')
}

export const firstName = (name: string): string =>
  name.trim().split(/\s+/)[0] ?? ''

/** invariant: `null` when the person asked for their own profile (criterion 12). */
export const requestedBy = ({
  solicitante,
  tipo
}: ChangeRequest): string | null =>
  tipo === 'gc' || !solicitante.propriaPessoa
    ? `pedido por ${solicitante.nome}`
    : null

/** invariant: `21h14` in the church's time zone, `17h` on the hour. */
const clockText = (iso: string) => formatHour(churchTime(new Date(iso)))

export const dayText = (iso: string): string =>
  formatIsoDate(churchToday(new Date(iso)))

export const dateTimeText = (iso: string): string =>
  `${dayText(iso)} às ${clockText(iso)}`

const PLURAL: Record<Exclude<RequestChange['campo'], 'diaHorario'>, string> = {
  telefone: 'telefones',
  email: 'e-mails',
  profissao: 'profissões',
  endereco: 'endereços',
  dataNascimento: 'datas de nascimento',
  estadoCivil: 'estados civis'
}

function summaryName(changes: RequestChange[]): [string, string] {
  const names = new Set(changes.map(fieldName))
  const [first] = changes
  if (first && first.campo !== 'diaHorario')
    return [fieldName(first), PLURAL[first.campo]]
  // why: the GC's day and time are one field with two names (Unresolved 15);
  // a mixed batch takes the wider one.
  return names.size === 1 && names.has('horário da reunião')
    ? ['horário da reunião', 'horários da reunião']
    : ['dia e horário', 'dias e horários']
}

/** invariant: by field, as in "2 telefones · 1 profissão" (criterion 32). */
export function fieldSummary(changes: RequestChange[]): string {
  const byField = new Map<RequestChange['campo'], RequestChange[]>()
  for (const change of changes)
    byField.set(change.campo, [...(byField.get(change.campo) ?? []), change])
  return [...byField.values()]
    .map(group => count(group.length, ...summaryName(group)))
    .join(' · ')
}

export const bulkApprovedText = (n: number): string =>
  count(n, 'alteração aprovada', 'alterações aprovadas')

export const bulkFailedText = (n: number): string =>
  `Não foi possível aprovar ${count(n, 'alteração', 'alterações')}. Tente de novo.`

export const refusedText = (change: RequestChange): string =>
  `Alteração de ${fieldName(change)} recusada`

export const reviewedText = (
  name: string,
  approved: number,
  refused: number
): string =>
  `${name}: ${count(approved, 'aprovado', 'aprovados')}, ${count(refused, 'recusado', 'recusados')}`

export const refuseTitle = (changes: RequestChange[]): string => {
  const [first] = changes
  return first && changes.length === 1
    ? `Recusar alteração de ${fieldName(first)}?`
    : `Recusar ${changes.length} alterações?`
}

export const OUTCOME_TEXT: Record<RequestOutcome, string> = {
  aprovada: 'Aprovada',
  recusada: 'Recusada',
  parcial: 'Aprovada em parte'
}

/** invariant: "Aprovada por {primeiro nome} · {hora}" (criterion 52). */
export const decisionText = ({
  decididaEm,
  decididaPor,
  resultado
}: RequestDecision): string =>
  `${OUTCOME_TEXT[resultado]} por ${firstName(decididaPor)} · ${clockText(decididaEm)}`

export const changesText = (changes: RequestChange[]): string =>
  changes
    .map(
      change =>
        `${currentText(change) ?? 'Não informado'} → ${nextText(change) ?? `Remover ${fieldName(change)}`}`
    )
    .join('; ')
