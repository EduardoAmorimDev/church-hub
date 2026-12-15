'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Button } from '@church/ui/atoms/Button'
import { Filter } from '@church/ui/atoms/Filter'
import { Icon } from '@church/ui/atoms/Icon'
import type { EmptyStateProps } from '@church/ui/molecules/EmptyState'
import { MenuDropdown } from '@church/ui/molecules/MenuDropdown'
import { Paginator } from '@church/ui/molecules/Paginator'
import { SearchField } from '@church/ui/molecules/SearchField'
import { PageBody } from '@church/ui/organisms/PageBody'
import { Section, type SectionState } from '@church/ui/organisms/Section'
import { Table } from '@church/ui/organisms/Table'
import {
  ADD_VISITOR_MODAL,
  firstVisitFrom,
  useVisitorsUrl,
  type FirstVisitRange
} from '~/lib/visitorsUrl'
import { groupsService } from '~/services/groups'
import { visitorsService } from '~/services/visitors'
import type { VisitorGroup, VisitorsResponse } from '~/types/visitors'
import { VisitorDrawer, type VisitorDrawerMode } from './VisitorDrawer'
import { VISITOR_COLUMNS, visitorRows } from './visitorRows'

// invariant: Unresolved 11 — one request 300 ms after the last keystroke.
export const SEARCH_DEBOUNCE_MS = 300
const DEFAULT_PAGE_SIZE = 10

// invariant: Unresolved 6 — the date filter's options, in this order.
const DATE_OPTIONS: ReadonlyArray<{
  range: FirstVisitRange | null
  label: string
}> = [
  { range: null, label: 'Qualquer data' },
  { range: '7d', label: 'Últimos 7 dias' },
  { range: '30d', label: 'Últimos 30 dias' },
  { range: '90d', label: 'Últimos 90 dias' }
]

type ListState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; result: VisitorsResponse }

export function VisitorsPage() {
  const { state: url, update } = useVisitorsUrl()
  // why: the debounced search runs after later renders; it must write over
  // the URL as it is then, not as it was when the timer started.
  const updateRef = useRef(update)
  useEffect(() => {
    updateRef.current = update
  }, [update])

  const [groups, setGroups] = useState<VisitorGroup[]>([])
  const [list, setList] = useState<ListState>({ status: 'loading' })
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [version, setVersion] = useState(0)
  const [searchInput, setSearchInput] = useState(url.search)
  const writtenSearch = useRef(url.search)
  const latestRequest = useRef(0)
  const [drawerMode, setDrawerMode] = useState<VisitorDrawerMode>('view')

  useEffect(() => {
    void groupsService
      .list()
      .then(setGroups)
      // why: the HTTP layer already toasted; the filter keeps only "Todos".
      .catch(() => {})
  }, [])

  // invariant: a search changed elsewhere (a link, "Limpar busca") reaches
  // the field; the one this field wrote does not echo back.
  useEffect(() => {
    if (url.search === writtenSearch.current) return
    writtenSearch.current = url.search
    setSearchInput(url.search)
  }, [url.search])

  useEffect(() => {
    if (searchInput === writtenSearch.current) return
    const timer = setTimeout(() => {
      writtenSearch.current = searchInput
      updateRef.current({ search: searchInput })
    }, SEARCH_DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [searchInput])

  const from = url.firstVisit
    ? firstVisitFrom(url.firstVisit, new Date())
    : null

  useEffect(() => {
    latestRequest.current += 1
    const request = latestRequest.current
    setList({ status: 'loading' })
    visitorsService
      .list({
        search: url.search,
        group: url.group,
        firstVisitFrom: from,
        page: url.page,
        limit: pageSize
      })
      .then(result => {
        // invariant: only the latest request paints (Unresolved 11).
        if (request === latestRequest.current)
          setList({ status: 'ready', result })
      })
      .catch(() => {
        if (request === latestRequest.current) setList({ status: 'error' })
      })
  }, [url.search, url.group, from, url.page, pageSize, version])

  const openAdd = useCallback(
    () => update({ modal: ADD_VISITOR_MODAL }),
    [update]
  )

  const clearSearch = () => {
    writtenSearch.current = ''
    setSearchInput('')
    update({ search: '' })
  }

  const openDetail = (id: string, mode: VisitorDrawerMode) => {
    setDrawerMode(mode)
    update({ detail: id })
  }

  const searched = url.search.trim() !== ''
  const filtered = url.group !== null || url.firstVisit !== null
  const empty: EmptyStateProps = searched
    ? {
        iconName: 'search_off',
        title: `Nenhum visitante encontrado para '${url.search}'.`,
        actions: (
          <>
            <Button color="neutral" onClick={clearSearch} variant="ghost">
              Limpar busca
            </Button>
            <Button color="neutral" onClick={openAdd} variant="filled">
              Cadastrar pessoa
            </Button>
          </>
        )
      }
    : filtered
      ? {
          iconName: 'filter_alt_off',
          title: 'Nenhum visitante com esses filtros.',
          description: 'Remova o filtro para ver todos os visitantes.',
          actions: (
            <Button
              color="neutral"
              onClick={() => update({ group: null, firstVisit: null })}
              variant="ghost"
            >
              Limpar filtros
            </Button>
          )
        }
      : {
          // invariant: Unresolved 9 — nobody registered yet.
          title: 'Nenhum visitante cadastrado.',
          actions: (
            <Button
              color="neutral"
              onClick={openAdd}
              startIcon={<Icon name="person_add" />}
              variant="filled"
            >
              Adicionar visitante
            </Button>
          )
        }

  const sectionState: SectionState =
    list.status === 'loading'
      ? 'loading'
      : list.status === 'error'
        ? 'error'
        : list.result.total === 0
          ? 'empty'
          : 'default'
  const result = list.status === 'ready' ? list.result : null
  const groupName = groups.find(group => group.id === url.group)?.nome
  const dateLabel =
    DATE_OPTIONS.find(option => option.range === url.firstVisit)?.label ??
    'Qualquer data'

  return (
    <PageBody>
      <Section
        empty={empty}
        error={{
          title: 'Não foi possível carregar os visitantes.',
          description: 'Não foi possível conectar. Verifique sua internet.',
          actions: (
            <Button
              color="neutral"
              onClick={() => setVersion(v => v + 1)}
              variant="filled"
            >
              Tentar de novo
            </Button>
          )
        }}
        filters={
          <>
            <MenuDropdown
              items={[
                {
                  label: 'Todos',
                  active: url.group === null,
                  onSelect: () => update({ group: null })
                },
                ...groups.map(group => ({
                  label: group.nome,
                  active: group.id === url.group,
                  onSelect: () => update({ group: group.id })
                }))
              ]}
              label="GC"
              trigger={<Filter label="GC:" value={groupName ?? 'Todos'} />}
            />
            <MenuDropdown
              items={DATE_OPTIONS.map(option => ({
                label: option.label,
                active: option.range === url.firstVisit,
                onSelect: () => update({ firstVisit: option.range })
              }))}
              label="Data"
              trigger={<Filter label="Data:" value={dateLabel} />}
            />
            <Button
              color="neutral"
              onClick={openAdd}
              startIcon={<Icon name="person_add" />}
              variant="filled"
            >
              Adicionar visitante
            </Button>
          </>
        }
        footer={
          <Paginator
            onPageChange={page => update({ page })}
            onPageSizeChange={size => {
              setPageSize(size)
              update({ page: 1 })
            }}
            page={url.page}
            pageSize={pageSize}
            totalItems={result?.total ?? 0}
          />
        }
        footerType="paginator"
        loadingLabel="Carregando visitantes…"
        search={
          <SearchField
            onChange={event => setSearchInput(event.target.value)}
            placeholder="Nome ou telefone"
            size="small"
            value={searchInput}
          />
        }
        state={sectionState}
        title="Lista de visitantes"
        titleHidden
      >
        <Table
          caption="Lista de visitantes"
          captionHidden
          columns={VISITOR_COLUMNS}
          onRowClick={id => openDetail(id, 'view')}
          rows={visitorRows(result?.data ?? [], {
            onView: id => openDetail(id, 'view'),
            onEdit: id => openDetail(id, 'edit')
          })}
        />
      </Section>
      <VisitorDrawer
        mode={drawerMode}
        onClose={() => update({ detail: null })}
        visitorId={url.detail}
      />
    </PageBody>
  )
}
