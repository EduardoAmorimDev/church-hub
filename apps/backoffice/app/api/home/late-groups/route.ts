import { NextResponse } from 'next/server'
import {
  GENERIC_ERROR_MESSAGE,
  relayError,
  sessionFetch
} from '~/lib/server/backend'
import { weekStarts } from '~/lib/lateGroups'
import type { LateGroup, LateGroupsKpis } from '~/types/home'

// invariant: the current week plus K = 4 closed weeks (task Unresolved 3);
// older delays are not counted until the backend's contract C2 exists.
const WEEKS_BACK = 4

type PendingItem = {
  idGrupoCrescimento: string
  nomeGrupoCrescimento: string
  nomeLider: string
  idRelatorio: string | null
  situacao: string
  diasAtraso: number
}

type Week = { kpis: LateGroupsKpis; pendentes: PendingItem[] }

const isNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value)

function isPendingItem(value: unknown): value is PendingItem {
  if (typeof value !== 'object' || value === null) return false
  const item = value as Record<string, unknown>
  return (
    typeof item.idGrupoCrescimento === 'string' &&
    typeof item.nomeGrupoCrescimento === 'string' &&
    typeof item.nomeLider === 'string' &&
    (item.idRelatorio === null || typeof item.idRelatorio === 'string') &&
    typeof item.situacao === 'string' &&
    isNumber(item.diasAtraso)
  )
}

function readWeek(body: unknown): Week | null {
  if (typeof body !== 'object' || body === null || !('data' in body))
    return null
  const data = body.data as Record<string, unknown> | null
  const kpis = data?.kpis as Record<string, unknown> | undefined
  const pendentes = data?.pendentes
  if (!kpis || !isNumber(kpis.gcsEntregues) || !isNumber(kpis.totalGcs))
    return null
  if (!Array.isArray(pendentes) || !pendentes.every(isPendingItem)) return null
  return {
    kpis: { gcsEntregues: kpis.gcsEntregues, totalGcs: kpis.totalGcs },
    pendentes
  }
}

/** invariant: `weeks` is newest first, so the last report seen is the oldest. */
function lateGroupsOf(weeks: Week[]): LateGroup[] {
  const groups = new Map<string, LateGroup>()
  for (const week of weeks) {
    for (const item of week.pendentes) {
      if (item.situacao !== 'atrasado') continue
      const known = groups.get(item.idGrupoCrescimento)
      groups.set(item.idGrupoCrescimento, {
        groupId: item.idGrupoCrescimento,
        groupName: known?.groupName ?? item.nomeGrupoCrescimento,
        leaderName: known?.leaderName ?? item.nomeLider,
        reportId: item.idRelatorio ?? known?.reportId ?? null,
        lateDays: Math.max(known?.lateDays ?? 0, item.diasAtraso),
        reportCount: (known?.reportCount ?? 0) + 1
      })
    }
  }
  return [...groups.values()].sort((a, b) => b.lateDays - a.lateDays)
}

export async function GET() {
  const responses = await Promise.all(
    weekStarts(new Date(), WEEKS_BACK).map(week =>
      sessionFetch(`/admin/conformidade?semana=${week}`)
    )
  )

  const failed = responses.find(res => !res.ok)
  if (failed) return relayError(failed)

  const weeks: Week[] = []
  for (const res of responses) {
    const week =
      res.status === 200 ? readWeek(await res.json().catch(() => null)) : null
    if (!week)
      return NextResponse.json(
        { message: GENERIC_ERROR_MESSAGE },
        { status: 502 }
      )
    weeks.push(week)
  }

  const [current] = weeks
  if (!current)
    return NextResponse.json(
      { message: GENERIC_ERROR_MESSAGE },
      { status: 502 }
    )

  return NextResponse.json({
    data: { kpis: current.kpis, groups: lateGroupsOf(weeks) }
  })
}
