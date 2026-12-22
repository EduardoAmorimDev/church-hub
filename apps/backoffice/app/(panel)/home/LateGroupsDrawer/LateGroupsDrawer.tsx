'use client'

import { useState } from 'react'
import { Button } from '@church/ui/atoms/Button'
import { Icon } from '@church/ui/atoms/Icon'
import { EmptyState } from '@church/ui/molecules/EmptyState'
import { ListItem } from '@church/ui/molecules/ListItem'
import { SearchField } from '@church/ui/molecules/SearchField'
import { Drawer } from '@church/ui/organisms/Drawer'
import {
  isLongLate,
  lateSuffix,
  notNudgedToday,
  toNudgeTarget
} from '~/lib/lateGroups'
import { firstNames } from '~/lib/nudgeMessage'
import { openNudge } from '~/lib/nudgeStore'
import type { LateGroup } from '~/types/home'

export const LATE_GROUPS_TITLE = 'GCs com relatório atrasado'

export type LateGroupsDrawerProps = {
  open: boolean
  onClose: () => void
  /** invariant: exactly the set the card counted, in the backend's order. */
  groups: LateGroup[]
}

function matches(group: LateGroup, query: string): boolean {
  const needle = query.trim().toLocaleLowerCase('pt-BR')
  return (
    group.groupName.toLocaleLowerCase('pt-BR').includes(needle) ||
    group.leaders.some(({ name }) =>
      name.toLocaleLowerCase('pt-BR').includes(needle)
    )
  )
}

function Subtitle({ group }: { group: LateGroup }) {
  const names = firstNames(group)
  if (group.nudgedToday)
    return (
      <span>
        {`${names} · `}
        <span className="text-positive">
          {`Cobrado hoje por ${group.nudgedToday.by}`}
        </span>
      </span>
    )
  return (
    <span className={isLongLate(group.lateDays) ? 'text-danger' : undefined}>
      {`${names} · ${lateSuffix(group)}`}
    </span>
  )
}

// why: Figma drawer 831:92341 (list mode of the card); the count in the
// header shows from Tablet up only (Figma note 831:95300, Unresolved 7).
export function LateGroupsDrawer({
  groups,
  onClose,
  open
}: LateGroupsDrawerProps) {
  const [query, setQuery] = useState('')
  const rows = groups.filter(group => matches(group, query))
  const toNudge = groups.filter(notNudgedToday)

  return (
    <Drawer
      footer={
        toNudge.length > 0 && (
          <Button
            className="mx-auto"
            onClick={() =>
              openNudge({ mode: 'batch', targets: toNudge.map(toNudgeTarget) })
            }
            size="large"
          >
            Cobrar todos
          </Button>
        )
      }
      headerActions={
        <span className="text-size-50 text-secondary tablet-up:inline-flex hidden font-medium">
          {groups.length}
        </span>
      }
      mode="modal"
      onClose={onClose}
      open={open}
      title={LATE_GROUPS_TITLE}
    >
      <SearchField
        aria-label="Buscar por nome"
        onChange={event => setQuery(event.target.value)}
        placeholder="Buscar por nome"
        size="small"
        value={query}
      />
      {rows.length === 0 ? (
        <EmptyState iconName="search_off" title="Nenhum GC encontrado" />
      ) : (
        <ul className="m-0 flex list-none flex-col p-0">
          {rows.map(group => (
            <ListItem
              action={
                <Button
                  onClick={() =>
                    openNudge({
                      mode: 'single',
                      targets: [toNudgeTarget(group)]
                    })
                  }
                  size="small"
                  variant="ghost"
                >
                  Cobrar
                </Button>
              }
              density="default"
              key={group.groupId}
              leading={<Icon name="diversity_3" />}
              subtitle={<Subtitle group={group} />}
              title={group.groupName}
            />
          ))}
        </ul>
      )}
    </Drawer>
  )
}
