'use client'

import { useCallback, useEffect, useState } from 'react'
import { PageBody } from '@church/ui/organisms/PageBody'
import { formatBannerDate, greetingLine } from '~/lib/greeting'
import { isLongLate, lateSuffix, toNudgeTarget } from '~/lib/lateGroups'
import { onNudgesSent, openNudge } from '~/lib/nudgeStore'
import { homeService } from '~/services/home'
import { profileService } from '~/services/profile'
import type { LateGroup, LateGroupsKpis } from '~/types/home'
import type { Profile } from '~/types/profile'
import { UnderConstruction } from '../UnderConstruction'
import { HomeBanner } from './HomeBanner'
import { LATE_GROUPS_TITLE, LateGroupsDrawer } from './LateGroupsDrawer'
import { TaskCard } from './TaskCard'
import { TaskGrid, type GridCard } from './TaskGrid'

type LateState =
  | { status: 'loading' }
  | { status: 'ready'; kpis: LateGroupsKpis; groups: LateGroup[] }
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
  const [drawerOpen, setDrawerOpen] = useState(false)
  const isAdmin = profile?.role === 'admin'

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

  const banner = (
    <HomeBanner
      date={formatBannerDate(now)}
      greeting={greetingLine(now, profile?.name)}
    />
  )

  if (profile !== undefined && (!isAdmin || late.status === 'forbidden')) {
    return (
      <PageBody>
        {banner}
        <UnderConstruction />
      </PageBody>
    )
  }

  if (profile === undefined || late.status === 'loading') {
    return (
      <PageBody>
        {banner}
        <TaskGrid allClear={null} cards={SKELETON_CARDS} key="skeleton" />
      </PageBody>
    )
  }

  const groups = late.status === 'ready' ? late.groups : []
  const cards: GridCard[] = []
  if (late.status === 'error') {
    cards.push({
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
    })
  } else if (late.status === 'ready' && groups.length > 0) {
    const openAll = () =>
      openNudge({ mode: 'batch', targets: groups.map(toNudgeTarget) })
    cards.push({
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
    })
  }

  return (
    <PageBody>
      {banner}
      <TaskGrid
        allClear={
          late.status === 'ready' && (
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
      {groups.length > 0 && (
        <LateGroupsDrawer
          groups={groups}
          onClose={() => setDrawerOpen(false)}
          open={drawerOpen}
          today={now}
        />
      )}
    </PageBody>
  )
}
