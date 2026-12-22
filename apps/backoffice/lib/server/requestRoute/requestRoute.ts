import 'server-only'

import { NextResponse } from 'next/server'
import { GENERIC_ERROR_MESSAGE } from '~/lib/server/backend'
import { relayData } from '~/lib/server/visitorRoute'
import type {
  BulkApproval,
  ChangeRequest,
  ChangeRequestDetail,
  RequestAddress,
  RequestChange,
  RequestDecision,
  RequestField,
  RequestsSummary,
  WeekDay
} from '~/types/requests'

// invariant: `Record` keeps these lists complete when a type gains a member.
const FIELDS: Record<RequestField, true> = {
  telefone: true,
  email: true,
  profissao: true,
  endereco: true,
  dataNascimento: true,
  estadoCivil: true,
  diaHorario: true
}
const WEEK_DAYS: Record<WeekDay, true> = {
  domingo: true,
  segunda: true,
  terca: true,
  quarta: true,
  quinta: true,
  sexta: true,
  sabado: true
}
const ADDRESS_KEYS: ReadonlyArray<keyof RequestAddress> = [
  'rua',
  'numero',
  'complemento',
  'bairro',
  'cidade',
  'estado',
  'pais',
  'cep'
]

type Fields = Record<string, unknown>
type Check = (value: unknown) => boolean

const isRecord = (value: unknown): value is Fields =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const isText = (value: unknown): value is string => typeof value === 'string'
const isCount: Check = value =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0
const isInstant: Check = value =>
  isText(value) && !Number.isNaN(Date.parse(value))
const isKind: Check = value => value === 'perfil' || value === 'gc'
const isField: Check = value => isText(value) && Object.hasOwn(FIELDS, value)
const isWeekDay: Check = value =>
  isText(value) && Object.hasOwn(WEEK_DAYS, value)
const orNull =
  (check: Check): Check =>
  value =>
    value === null || check(value)
const listOf =
  (check: Check): Check =>
  value =>
    Array.isArray(value) && value.every(check)

const isAddress: Check = value =>
  isRecord(value) && ADDRESS_KEYS.every(key => isText(value[key]))
const isSpouse: Check = value =>
  isRecord(value) && isText(value.idPessoa) && isText(value.nome)
const isMaritalStatus: Check = value =>
  isRecord(value) && isText(value.estado) && orNull(isSpouse)(value.conjuge)
const isMeetingTime: Check = value =>
  isRecord(value) && isWeekDay(value.diaSemana) && isText(value.hora)

// invariant: one check per field of the contract's union (§2); the GC's day
// and time are never empty nor removed.
const VALUE_CHECK: Record<RequestField, Check> = {
  telefone: orNull(isText),
  email: orNull(isText),
  profissao: orNull(isText),
  dataNascimento: orNull(isText),
  endereco: orNull(isAddress),
  estadoCivil: orNull(isMaritalStatus),
  diaHorario: isMeetingTime
}

function isChange(value: unknown): value is RequestChange {
  if (!isRecord(value)) return false
  const { campo, atual, novo, alteradoNoPainelEm } = value
  const check = Object.entries(VALUE_CHECK).find(([name]) => name === campo)
  return (
    check !== undefined &&
    check[1](atual) &&
    check[1](novo) &&
    orNull(isInstant)(alteradoNoPainelEm)
  )
}

const isDecision = (value: unknown): value is RequestDecision =>
  isRecord(value) &&
  (value.resultado === 'aprovada' ||
    value.resultado === 'recusada' ||
    value.resultado === 'parcial') &&
  listOf(isField)(value.camposAprovados) &&
  orNull(isText)(value.motivo) &&
  isText(value.decididaPor) &&
  isInstant(value.decididaEm)

export const isChangeRequest = (value: unknown): value is ChangeRequest =>
  isRecord(value) &&
  isText(value.idSolicitacao) &&
  isKind(value.tipo) &&
  isText(value.titulo) &&
  isRecord(value.solicitante) &&
  isText(value.solicitante.nome) &&
  typeof value.solicitante.propriaPessoa === 'boolean' &&
  isInstant(value.enviadaEm) &&
  listOf(isChange)(value.alteracoes) &&
  Array.isArray(value.alteracoes) &&
  value.alteracoes.length > 0 &&
  orNull(isDecision)(value.decisao)

export const isRequestList = (value: unknown): value is ChangeRequest[] =>
  listOf(isChangeRequest)(value)

export const isChangeRequestDetail = (
  value: unknown
): value is ChangeRequestDetail =>
  isRecord(value) &&
  isChangeRequest(value) &&
  'subtitulo' in value &&
  orNull(isText)(value.subtitulo) &&
  'origem' in value &&
  value.origem === 'app'

export const isRequestsSummary = (value: unknown): value is RequestsSummary =>
  isRecord(value) &&
  isCount(value.total) &&
  isCount(value.dePerfil) &&
  isCount(value.deGc) &&
  orNull(isCount)(value.maisAntigaHaDias) &&
  isCount(value.aprovaveisEmLote) &&
  listOf(
    item =>
      isRecord(item) &&
      isText(item.idSolicitacao) &&
      isKind(item.tipo) &&
      isText(item.titulo) &&
      isText(item.campo)
  )(value.primeiras)

export const isBulkApproval = (value: unknown): value is BulkApproval =>
  isRecord(value) &&
  listOf(isText)(value.aprovadas) &&
  listOf(
    item =>
      isRecord(item) && isText(item.idSolicitacao) && isText(item.mensagem)
  )(value.falhas)

export const outOfContract = () =>
  NextResponse.json({ message: GENERIC_ERROR_MESSAGE }, { status: 502 })

/** invariant: `null` when the `{ data }` body is off contract. */
export async function readContract<T>(
  res: Response,
  accepts: (value: unknown) => value is T
): Promise<T | null> {
  const body: unknown = await res.json().catch(() => null)
  const data = isRecord(body) ? body.data : undefined
  return accepts(data) ? data : null
}

/** invariant: the body must be the contract's; a 204 and an error pass
 * as they are, and anything else is the 502 the screen shows. */
export async function relayContract<T>(
  res: Response,
  accepts: (value: unknown) => value is T
): Promise<NextResponse> {
  if (res.status === 204 || !res.ok) return relayData(res)
  const data = await readContract(res, accepts)
  return data === null ? outOfContract() : NextResponse.json({ data })
}

export async function readObject(request: Request): Promise<Fields | null> {
  const body: unknown = await request.json().catch(() => null)
  return isRecord(body) ? body : null
}

export const isTextList = (value: unknown): value is string[] =>
  listOf(isText)(value)
