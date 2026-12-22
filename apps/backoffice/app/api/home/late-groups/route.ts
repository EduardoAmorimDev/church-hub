import { NextResponse } from 'next/server'
import {
  GENERIC_ERROR_MESSAGE,
  relayError,
  sessionFetch
} from '~/lib/server/backend'
import type {
  GroupLeader,
  LateGroup,
  LateGroupsResponse,
  NudgedToday
} from '~/types/home'

type Raw = Record<string, unknown>

const DAY = /^\d{4}-\d{2}-\d{2}$/

const isNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value)
const isText = (value: unknown): value is string =>
  typeof value === 'string' && value !== ''
const isDay = (value: unknown): value is string =>
  isText(value) && DAY.test(value) && !Number.isNaN(Date.parse(value))
const asRecord = (value: unknown): Raw =>
  typeof value === 'object' && value !== null ? (value as Raw) : {}

function readLeader(value: unknown): GroupLeader | null {
  const { idPessoa, nome, primeiroNome } = asRecord(value)
  if (!isText(idPessoa) || !isText(nome) || !isText(primeiroNome)) return null
  return { id: idPessoa, name: nome, firstName: primeiroNome }
}

/** invariant: `undefined` is off contract, `null` is not nudged today. */
function readNudged(value: unknown): NudgedToday | null | undefined {
  if (value === null) return null
  const { porNome, em } = asRecord(value)
  if (!isText(porNome) || !isText(em) || Number.isNaN(Date.parse(em)))
    return undefined
  return { by: porNome, at: em }
}

function readGroup(value: unknown): LateGroup | null {
  const item = asRecord(value)
  const { idGrupoCrescimento, nomeGrupoCrescimento, diasAtraso } = item
  if (!isText(idGrupoCrescimento) || !isText(nomeGrupoCrescimento)) return null
  if (!isNumber(diasAtraso)) return null
  if (!Array.isArray(item.lideres) || !Array.isArray(item.relatoriosAtrasados))
    return null

  const leaders = item.lideres.map(readLeader).filter(leader => leader !== null)
  if (leaders.length === 0 || leaders.length !== item.lideres.length)
    return null

  // invariant: the contract sends the reports oldest first (§3).
  const { atrasadoDesde, dataReuniao } = asRecord(item.relatoriosAtrasados[0])
  const nudgedToday = readNudged(item.cobradoHoje)
  if (!isDay(dataReuniao) || !isDay(atrasadoDesde)) return null
  if (nudgedToday === undefined) return null

  return {
    groupId: idGrupoCrescimento,
    groupName: nomeGrupoCrescimento,
    leaders,
    lateDays: diasAtraso,
    reportCount: item.relatoriosAtrasados.length,
    meetingDate: dataReuniao,
    lateSince: atrasadoDesde,
    nudgedToday
  }
}

function readBody(body: unknown): LateGroupsResponse | null {
  const data = asRecord(asRecord(body).data)
  const scopeSize = asRecord(data.escopo).totalGcs
  const { gcsEntregues, gcsQueJaSeReuniram, totalGcs } = asRecord(
    data.semanaAtual
  )
  if (!isNumber(scopeSize) || !isNumber(gcsEntregues) || !isNumber(totalGcs))
    return null
  if (!isNumber(gcsQueJaSeReuniram)) return null
  if (!Array.isArray(data.itens)) return null
  const groups = data.itens.map(readGroup).filter(group => group !== null)
  if (groups.length !== data.itens.length) return null
  return {
    data: {
      kpis: { gcsEntregues, gcsQueJaSeReuniram, totalGcs },
      scopeSize,
      groups
    }
  }
}

export async function GET() {
  const res = await sessionFetch('/admin/inicio/atrasados')
  if (!res.ok) return relayError(res)

  const body =
    res.status === 200 ? readBody(await res.json().catch(() => null)) : null
  if (!body)
    return NextResponse.json(
      { message: GENERIC_ERROR_MESSAGE },
      { status: 502 }
    )
  return NextResponse.json(body)
}
