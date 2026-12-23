'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Button } from '@church/ui/atoms/Button'
import { Filter } from '@church/ui/atoms/Filter'
import { FloatingButton } from '@church/ui/atoms/FloatingButton'
import { Icon } from '@church/ui/atoms/Icon'
import type { EmptyStateProps } from '@church/ui/molecules/EmptyState'
import { MenuDropdown } from '@church/ui/molecules/MenuDropdown'
import { Paginator } from '@church/ui/molecules/Paginator'
import { SearchField } from '@church/ui/molecules/SearchField'
import { toast } from '@church/ui/molecules/Toast'
import { Drawer } from '@church/ui/organisms/Drawer'
import { PageBody } from '@church/ui/organisms/PageBody'
import { Section, type SectionState } from '@church/ui/organisms/Section'
import { Select } from '@church/ui/organisms/Select'
import { Table } from '@church/ui/organisms/Table'
import { TableCardList } from '@church/ui/organisms/TableCardList'
import {
  ADD_VISITOR_MODAL,
  firstVisitFrom,
  useVisitorsUrl,
  type FirstVisitRange
} from '~/lib/visitorsUrl'
import { groupsService } from '~/services/groups'
import { visitorsService } from '~/services/visitors'
import type { VisitorGroup, VisitorsResponse } from '~/types/visitors'
import { AddVisitorModal } from '../AddVisitorModal'
import { VisitorDrawer, type VisitorDrawerMode } from '../VisitorDrawer'
import { VISITOR_COLUMNS, visitorCards, visitorRows } from '../visitorRows'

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

// invariant: criterion 52 — the label filters show from desktop up; tablet
// gathers them behind "Filtros", and mobile behind its icon-only form (53).
const LABEL_FILTER_CLASS = 'hidden desktop-up:inline-flex'
const TABLET_FILTER_CLASS = 'hidden tablet-up:inline-flex desktop-up:hidden'
const MOBILE_FILTER_CLASS = 'tablet-up:hidden'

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
  const [filtersOpen, setFiltersOpen] = useState(false)
  // invariant: a ‹ › that crosses into the neighbour page opens its first
  // (›) or last (‹) visitor once that page has loaded (criterion 21).
  const pendingStep = useRef<'first' | 'last' | null>(null)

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

  useEffect(() => {
    if (list.status === 'loading' || !pendingStep.current) return
    const edge = pendingStep.current
    pendingStep.current = null
    if (list.status !== 'ready') return
    const target =
      edge === 'first' ? list.result.data.at(0) : list.result.data.at(-1)
    if (target) updateRef.current({ detail: target.idPessoa })
  }, [list])

  // why: a page past the end (an old link, a list that shrank) has no rows to
  // show, so it moves to the last one that has.
  const lastPage =
    list.status === 'ready' ? Math.ceil(list.result.total / pageSize) : 0
  const pastEnd =
    list.status === 'ready' &&
    list.result.data.length === 0 &&
    lastPage > 0 &&
    url.page > lastPage
  useEffect(() => {
    if (pastEnd) updateRef.current({ page: lastPage })
  }, [lastPage, pastEnd])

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

  const step = (direction: -1 | 1) => {
    if (list.status !== 'ready' || url.detail === null) return
    const ids = list.result.data.map(visitor => visitor.idPessoa)
    const index = ids.indexOf(url.detail)
    const target = index < 0 ? undefined : ids[index + direction]
    setDrawerMode('view')
    if (target) {
      update({ detail: target })
      return
    }
    pendingStep.current = direction === 1 ? 'first' : 'last'
    update({ page: url.page + direction })
  }

  const notFound = useCallback(() => {
    updateRef.current({ detail: null })
    toast.error({
      id: 'visitor-not-found',
      title: 'Visitante não encontrado.'
    })
  }, [])

  // hazard: after "Cancelar" the save may still land, with another modal open
  // or another screen on; only the modal that asked may touch the URL.
  const created = (stillOpen: boolean) => {
    if (stillOpen) update({ modal: null })
    toast.success({ title: 'Visitante cadastrado.', autoClose: 4000 })
    setVersion(v => v + 1)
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
    list.status === 'loading' || pastEnd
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
  const activeFilters =
    Number(url.group !== null) + Number(url.firstVisit !== null)
  const rowHandlers = {
    onView: (id: string) => openDetail(id, 'view'),
    onEdit: (id: string) => openDetail(id, 'edit')
  }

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
              trigger={
                <Filter
                  className={LABEL_FILTER_CLASS}
                  label="GC:"
                  value={groupName ?? 'Todos'}
                />
              }
            />
            <MenuDropdown
              items={DATE_OPTIONS.map(option => ({
                label: option.label,
                active: option.range === url.firstVisit,
                onSelect: () => update({ firstVisit: option.range })
              }))}
              label="Data"
              trigger={
                <Filter
                  className={LABEL_FILTER_CLASS}
                  label="Data:"
                  value={dateLabel}
                />
              }
            />
            <Filter
              aria-haspopup="dialog"
              className={TABLET_FILTER_CLASS}
              count={activeFilters}
              onClick={() => setFiltersOpen(true)}
              open={filtersOpen}
              variant="icon"
            />
            <Filter
              aria-haspopup="dialog"
              className={MOBILE_FILTER_CLASS}
              count={activeFilters}
              onClick={() => setFiltersOpen(true)}
              open={filtersOpen}
              variant="iconOnly"
            />
            <Button
              className="mobile-only:hidden"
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
          className="mobile-only:hidden"
          columns={VISITOR_COLUMNS}
          onRowClick={id => openDetail(id, 'view')}
          rows={visitorRows(result?.data ?? [], rowHandlers)}
        />
        <TableCardList
          aria-label="Lista de visitantes"
          className="mobile-only:flex hidden"
          items={visitorCards(result?.data ?? [], rowHandlers)}
        />
      </Section>
      <FloatingButton
        icon={<Icon name="person_add" />}
        label="Adicionar visitante"
        onClick={openAdd}
      />
      <Drawer
        onClose={() => setFiltersOpen(false)}
        open={filtersOpen}
        title="Filtros"
      >
        <Select
          label="GC"
          onChange={value => update({ group: value ? value : null })}
          options={[
            { value: '', label: 'Todos' },
            ...groups.map(group => ({
              value: group.id,
              label: group.nome,
              description: group.rede ?? undefined
            }))
          ]}
          size="medium"
          value={url.group ?? ''}
        />
        <Select
          label="Data"
          onChange={value =>
            update({
              firstVisit:
                DATE_OPTIONS.find(option => option.range === value)?.range ??
                null
            })
          }
          options={DATE_OPTIONS.map(option => ({
            value: option.range ?? '',
            label: option.label
          }))}
          size="medium"
          value={url.firstVisit ?? ''}
        />
      </Drawer>
      <VisitorDrawer
        list={
          result
            ? {
                ids: result.data.map(visitor => visitor.idPessoa),
                page: url.page,
                pageSize,
                total: result.total
              }
            : undefined
        }
        mode={drawerMode}
        onClose={() => update({ detail: null })}
        onNotFound={notFound}
        onOpenVisitor={id => openDetail(id, 'view')}
        onSaved={() => setVersion(v => v + 1)}
        onStep={step}
        visitorId={url.detail}
      />
      {url.modal === ADD_VISITOR_MODAL && (
        <AddVisitorModal
          onClose={() => update({ modal: null })}
          onCreated={created}
          onOpenVisitor={id => {
            setDrawerMode('view')
            update({ modal: null, detail: id })
          }}
        />
      )}
    </PageBody>
  )
}
