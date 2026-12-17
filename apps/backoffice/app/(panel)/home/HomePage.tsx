'use client'

import { useCallback, useEffect, useState } from 'react'
import { PageBody } from '@church/ui/organisms/PageBody'
import { formatBannerDate, greetingLine } from '~/lib/greeting'
import { isLongLate, lateSuffix, toNudgeTarget } from '~/lib/lateGroups'
import { onNudgesSent, openNudge } from '~/lib/nudgeStore'
import {
  acceptedHolds,
  onRequestsDecided,
  summaryWithout,
  useRequestHolds
} from '~/lib/requestsStore'
import { useRequestsUrl } from '~/lib/requestsUrl'
import { seesRequests } from '~/lib/requestText'
import { useLatestLoad } from '~/lib/useLatestLoad'
import { homeService } from '~/services/home'
import { profileService } from '~/services/profile'
import { requestsService } from '~/services/requests'
import type { LateGroup, LateGroupsKpis } from '~/types/home'
import type { Profile } from '~/types/profile'
import type { RequestsSummary } from '~/types/requests'
import { UnderConstruction } from '../UnderConstruction'
import { HomeBanner } from './HomeBanner'
import { LATE_GROUPS_TITLE, LateGroupsDrawer } from './LateGroupsDrawer'
import { RequestsDrawer } from './requests/RequestsDrawer'
import {
  requestsCard,
  requestsErrorCard,
  requestsLoadingCard
} from './requests/requestsCard'
import { TaskCard } from './TaskCard'
import { TaskGrid, type GridCard } from './TaskGrid'

type LateState =
  | { status: 'loading' }
  | { status: 'ready'; kpis: LateGroupsKpis; groups: LateGroup[] }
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

function allClearContext({ gcsEntregues, totalGcs }: LateGroupsKpis): string {
  return gcsEntregues === 0
    ? 'Nenhum GC se reuniu ainda nesta semana'
    : `${gcsEntregues} de ${totalGcs} relatórios entregues nesta semana`
}

export function HomePage() {
  // invariant: the banner needs no API; it renders on the first pass.
  const [now] = useState(() => new Date())
  // invariant: `undefined` while /api/profile has not answered.
  const [profile, setProfile] = useState<Profile | null>()
  const [late, setLate] = useState<LateState>({ status: 'loading' })
  const [summary, setSummary] = useState<SummaryState>({ status: 'loading' })
  const [drawerOpen, setDrawerOpen] = useState(false)
  const latestLoad = useLatestLoad()
  const holds = useRequestHolds()
  const { update: updateRequestsUrl } = useRequestsUrl()
  const isAdmin = profile?.role === 'admin'
  const role = seesRequests(profile?.role) ? profile.role : null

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

  const loadLate = useCallback(() => {
    setLate({ status: 'loading' })
    homeService
      .lateGroups()
      .then(result =>
        setLate(
          result.kind === 'ok'
            ? { status: 'ready', kpis: result.kpis, groups: result.groups }
            : { status: 'forbidden' }
        )
      )
      .catch(() => setLate({ status: 'error' }))
  }, [])

  // invariant: loaded once per mount and after each nudge sent; no polling
  // (Figma note 829:161991).
  useEffect(() => {
    if (!isAdmin) return
    loadLate()
    return onNudgesSent(loadLate)
  }, [isAdmin, loadLate])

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

  const groups = late.status === 'ready' ? late.groups : []
  const lateCard = (): GridCard | null => {
    if (late.status === 'error')
      return {
        id: 'late',
        kind: 'late',
        render: size => (
          <TaskCard
            onRetry={loadLate}
            size={size}
            state="error"
            title={LATE_GROUPS_TITLE}
          />
        )
      }
    if (late.status !== 'ready' || groups.length === 0) return null
    const openAll = () =>
      openNudge({ mode: 'batch', targets: groups.map(toNudgeTarget) })
    return {
      id: 'late',
      kind: 'late',
      render: size => (
        <TaskCard
          actionLabel="Cobrar todos"
          chips={groups.map(group => ({
            id: group.groupId,
            label: `${group.groupName} · ${lateSuffix(group, now)}`,
            danger: isLongLate(group.lateDays)
          }))}
          context={`Esta semana: ${late.kpis.gcsEntregues} de ${late.kpis.totalGcs} entregaram`}
          count={groups.length}
          linkLabel={`Ver os ${groups.length}`}
          onAction={openAll}
          onOpen={() => setDrawerOpen(true)}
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
    if (profile === undefined || (isAdmin && late.status === 'loading'))
      return <TaskGrid allClear={null} cards={SKELETON_CARDS} key="skeleton" />

    const cards = [lateCard(), pendingCard()].filter(card => card !== null)
    // invariant: "Tudo em dia" only for an admin whose late GCs were read;
    // nobody else has enough of the picture to be told so (Unresolved 5).
    const allClear = isAdmin && late.status === 'ready'
    if (cards.length === 0 && !allClear) return <UnderConstruction />

    return (
      <TaskGrid
        allClear={
          allClear && (
            <TaskCard
              context={allClearContext(late.kpis)}
              size="hero"
              title="Tudo em dia"
              tone="positive"
            />
          )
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
          today={now}
        />
      )}
      {/* invariant: outside the cards' states, so neither a reload nor an
          empty card unmounts it (Unresolved 5). */}
      {role && <RequestsDrawer role={role} />}
    </PageBody>
  )
}
