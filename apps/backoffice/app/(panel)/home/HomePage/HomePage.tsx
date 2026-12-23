'use client'

import { useCallback, useEffect, useState } from 'react'
import { toast } from '@church/ui/molecules/Toast'
import { PageBody } from '@church/ui/organisms/PageBody'
import { formatBannerDate, greetingLine } from '~/lib/greeting'
import {
  isLongLate,
  lateSuffix,
  notNudgedToday,
  toNudgeTarget
} from '~/lib/lateGroups'
import { onNudgesSent, openNudge, useNudgesInFlight } from '~/lib/nudgeStore'
import {
  acceptedHolds,
  onRequestsDecided,
  summaryWithout,
  useRequestHolds
} from '~/lib/requestsStore'
import { onProfileSaved } from '~/lib/profileEvents'
import { useRequestsUrl } from '~/lib/requestsUrl'
import { requestsRole } from '~/lib/requestText'
import { useLatestLoad } from '~/lib/useLatestLoad'
import { homeService } from '~/services/home'
import { profileService } from '~/services/profile'
import { requestsService } from '~/services/requests'
import type { LateGroup, LateGroupsKpis } from '~/types/home'
import type { Profile } from '~/types/profile'
import type { RequestsSummary } from '~/types/requests'
import { UnderConstruction } from '~/app/(panel)/UnderConstruction'
import { HomeBanner } from '../HomeBanner'
import { LATE_GROUPS_TITLE, LateGroupsDrawer } from '../LateGroupsDrawer'
import { RequestsDrawer } from '../requests/RequestsDrawer'
import {
  requestsCard,
  requestsErrorCard,
  requestsLoadingCard
} from '../requests/requestsCard'
import { TaskCard } from '../TaskCard'
import { TaskGrid, type GridCard } from '../TaskGrid'

type LateState =
  | { status: 'loading' }
  | {
      status: 'ready'
      kpis: LateGroupsKpis
      scopeSize: number
      groups: LateGroup[]
    }
  | { status: 'error' }
  | { status: 'forbidden' }

type SummaryState =
  | { status: 'loading' }
  | {
      status: 'ready'
      summary: RequestsSummary
      /** invariant: the holds `summary` already reflects. */
      counted: ReadonlySet<number>
    }
  | { status: 'error' }
  | { status: 'forbidden' }

const STALE_LIST =
  'Não foi possível atualizar a lista de atrasados. Recarregue a página.'

// invariant: a support card previews its first 3 (Figma 831:185094).
const MAX_AVATARS = 3

// why: the skeleton reuses the grid's layout, one hero and two support
// cards as in the loading frame (Figma 831:136206, criterion 17).
const SKELETON_CARDS: GridCard[] = [
  {
    id: 'skeleton-hero',
    kind: 'late',
    render: size => <TaskCard size={size} state="loading" />
  },
  {
    id: 'skeleton-1',
    kind: 'requests',
    render: size => <TaskCard size={size} state="loading" />
  },
  {
    id: 'skeleton-2',
    kind: 'birthdays',
    render: size => <TaskCard size={size} state="loading" />
  }
]

function allClearContext({
  gcsEntregues,
  gcsQueJaSeReuniram,
  totalGcs
}: LateGroupsKpis): string {
  return gcsQueJaSeReuniram === 0
    ? 'Nenhum GC se reuniu ainda nesta semana'
    : `${gcsEntregues} de ${totalGcs} relatórios entregues nesta semana`
}

function lateContext(
  { gcsEntregues, totalGcs }: LateGroupsKpis,
  nudged: number
): string {
  const week = `Esta semana: ${gcsEntregues} de ${totalGcs} entregaram`
  if (nudged === 0) return week
  return `${week} · ${nudged} ${nudged === 1 ? 'cobrado' : 'cobrados'} hoje`
}

export function HomePage() {
  // invariant: the banner needs no API; it renders on the first pass.
  const [now] = useState(() => new Date())
  // invariant: `undefined` while /api/profile has not answered.
  const [profile, setProfile] = useState<Profile | null>()
  const [late, setLate] = useState<LateState>({ status: 'loading' })
  const [summary, setSummary] = useState<SummaryState>({ status: 'loading' })
  const [drawerOpen, setDrawerOpen] = useState(false)
  const latestLateLoad = useLatestLoad()
  const latestLoad = useLatestLoad()
  const holds = useRequestHolds()
  const { update: updateRequestsUrl } = useRequestsUrl()
  const roles = profile?.roles ?? []
  const isAdmin = roles.includes('admin')
  const seesLate = isAdmin || roles.includes('mentor')
  const role = requestsRole(roles)

  useEffect(() => {
    let active = true
    profileService
      .get({ toastErrors: false })
      .then(result => {
        if (active) setProfile(result)
      })
      // why: a failed profile only drops the first name (criterion 3).
      .catch(() => {
        if (active) setProfile(null)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(
    () =>
      onProfileSaved(name =>
        setProfile(current => current && { ...current, name })
      ),
    []
  )

  // invariant: it never sets `loading`, so the drawer a nudge was sent from
  // stays open while the set reloads.
  const loadLate = useCallback(
    (paint: (next: LateState) => void = setLate) =>
      latestLateLoad(
        homeService
          .lateGroups()
          .then(
            (result): LateState =>
              result.kind === 'ok'
                ? {
                    status: 'ready',
                    kpis: result.kpis,
                    scopeSize: result.scopeSize,
                    groups: result.groups
                  }
                : { status: 'forbidden' }
          )
          .catch((): LateState => ({ status: 'error' })),
        paint
      ),
    [latestLateLoad]
  )

  const retryLate = () => {
    setLate({ status: 'loading' })
    void loadLate()
  }

  // invariant: loaded once per mount and after each nudge sent; no polling
  // (Figma note 829:161991).
  useEffect(() => {
    if (!seesLate) return
    let active = true
    void loadLate()
    // why: a failed reload keeps the list it could not replace, and says so,
    // because the GC just nudged still reads as not nudged.
    const unsubscribe = onNudgesSent(() =>
      loadLate(next => {
        if (!active) return
        if (next.status === 'error') toast.warning({ title: STALE_LIST })
        setLate(current =>
          next.status === 'error' && current.status === 'ready' ? current : next
        )
      })
    )
    return () => {
      active = false
      unsubscribe()
    }
  }, [seesLate, loadLate])

  // invariant: it never sets `loading`, so a reload after a decision swaps
  // the numbers with no skeleton.
  const loadSummary = useCallback(() => {
    const counted = acceptedHolds()
    return latestLoad(
      requestsService
        .summary()
        .then(
          (result): SummaryState =>
            result.kind === 'ok'
              ? { status: 'ready', summary: result.summary, counted }
              : { status: 'forbidden' }
        )
        .catch((): SummaryState => ({ status: 'error' })),
      setSummary
    )
  }, [latestLoad])

  const retrySummary = () => {
    setSummary({ status: 'loading' })
    void loadSummary()
  }

  useEffect(() => {
    if (!role) return
    void loadSummary()
    return onRequestsDecided(loadSummary)
  }, [role, loadSummary])

  const inFlight = useNudgesInFlight()
  const groups = late.status === 'ready' ? late.groups : []
  const lateCard = (): GridCard | null => {
    if (late.status === 'error')
      return {
        id: 'late',
        kind: 'late',
        render: size => (
          <TaskCard
            onRetry={retryLate}
            size={size}
            state="error"
            title={LATE_GROUPS_TITLE}
          />
        )
      }
    if (late.status !== 'ready' || groups.length === 0) return null
    const openDrawer = () => setDrawerOpen(true)
    const toNudge = groups.filter(notNudgedToday)
    if (toNudge.length === 0)
      return {
        id: 'late',
        kind: 'nudged',
        render: size => (
          <TaskCard
            context="Todos cobrados hoje"
            count={groups.length}
            iconName="notifications_active"
            linkLabel={`Ver os ${groups.length}`}
            more={groups.length - MAX_AVATARS}
            onOpen={openDrawer}
            people={groups
              .slice(0, MAX_AVATARS)
              .map(({ groupName }) => ({ name: groupName }))}
            size={size}
            title={LATE_GROUPS_TITLE}
          />
        )
      }
    const openAll = () =>
      openNudge({ mode: 'batch', targets: toNudge.map(toNudgeTarget) })
    return {
      id: 'late',
      kind: 'late',
      render: size => (
        <TaskCard
          actionDisabled={toNudge.every(({ groupId }) => inFlight.has(groupId))}
          actionLabel="Cobrar todos"
          chips={groups.map(group => ({
            id: group.groupId,
            label: `${group.groupName} · ${lateSuffix(group)}`,
            danger: isLongLate(group.lateDays)
          }))}
          context={lateContext(late.kpis, groups.length - toNudge.length)}
          count={groups.length}
          linkLabel={`Ver os ${groups.length}`}
          onAction={openAll}
          onOpen={openDrawer}
          size={size}
          title={LATE_GROUPS_TITLE}
          tone="danger"
        />
      )
    }
  }

  const pendingCard = (): GridCard | null => {
    if (!role || summary.status === 'forbidden') return null
    if (summary.status === 'loading') return requestsLoadingCard
    if (summary.status === 'error') return requestsErrorCard(role, retrySummary)
    return requestsCard(
      role,
      summaryWithout(
        summary.summary,
        holds.filter(hold => !summary.counted.has(hold.key))
      ),
      () => updateRequestsUrl({ open: true })
    )
  }

  const content = () => {
    if (profile === undefined || (seesLate && late.status === 'loading'))
      return <TaskGrid allClear={null} cards={SKELETON_CARDS} key="skeleton" />

    const cards = [lateCard(), pendingCard()].filter(card => card !== null)
    // invariant: "Tudo em dia" only for someone whose late GCs were read;
    // nobody else has enough of the picture to be told so (Unresolved 5).
    const allClear = seesLate && late.status === 'ready'
    if (cards.length === 0 && !allClear) return <UnderConstruction />

    return (
      <TaskGrid
        allClear={
          allClear &&
          (!isAdmin && late.scopeSize === 0 ? (
            <TaskCard size="hero" title="Sua carteira ainda não tem GCs" />
          ) : (
            <TaskCard
              context={allClearContext(late.kpis)}
              size="hero"
              title="Tudo em dia"
              tone="positive"
            />
          ))
        }
        cards={cards}
        key="cards"
      />
    )
  }

  return (
    <PageBody>
      <HomeBanner
        date={formatBannerDate(now)}
        greeting={greetingLine(now, profile?.name)}
      />
      {content()}
      {groups.length > 0 && (
        <LateGroupsDrawer
          groups={groups}
          onClose={() => setDrawerOpen(false)}
          open={drawerOpen}
        />
      )}
      {/* invariant: outside the cards' states, so neither a reload nor an
          empty card unmounts it (Unresolved 5). */}
      {role && <RequestsDrawer role={role} />}
    </PageBody>
  )
}
