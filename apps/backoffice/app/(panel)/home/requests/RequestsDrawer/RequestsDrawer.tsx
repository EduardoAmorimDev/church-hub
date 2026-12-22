'use client'

import { useEffect, useRef, useState } from 'react'
import { Button } from '@church/ui/atoms/Button'
import { Spinner } from '@church/ui/atoms/Spinner'
import { BulkActionBar } from '@church/ui/molecules/BulkActionBar'
import { EmptyState } from '@church/ui/molecules/EmptyState'
import { SearchField } from '@church/ui/molecules/SearchField'
import { toast } from '@church/ui/molecules/Toast'
import { Dialog } from '@church/ui/organisms/Dialog'
import { Drawer, type DrawerNavigation } from '@church/ui/organisms/Drawer'
import { List } from '@church/ui/organisms/List'
import { isDesktopUp, resolveViewport, type Viewport } from '@church/ui/utils'
import {
  approveRequest,
  approveRequests,
  heldIds,
  REQUEST_NOT_FOUND,
  refuseRequest,
  reviewRequest,
  useRequestHolds
} from '~/lib/requestsStore'
import { useRequestsUrl } from '~/lib/requestsUrl'
import {
  fieldSummary,
  REQUESTS_TITLE,
  type RequestsRole
} from '~/lib/requestText'
import type {
  ChangeRequest,
  RequestChange,
  RequestField
} from '~/types/requests'
import { PendingRequests } from '../PendingRequests'
import { RefuseRequest } from '../RefuseRequest'
import { RequestDetail, RequestDetailFooter } from '../RequestDetail'
import { RequestHistory } from '../RequestHistory'
import { useRequestDetail } from '../useRequestDetail'
import { useRequestLists } from '../useRequestLists'

// invariant: Unresolved 13 - one search 300 ms after the last keystroke.
export const SEARCH_DEBOUNCE_MS = 300

const NO_FIELDS: ReadonlySet<RequestField> = new Set()

type Refusal = {
  request: ChangeRequest
  /** invariant: the fields to refuse; the others of `request` are approved. */
  changes: RequestChange[]
  viewport: Viewport
}

const isSingle = ({ alteracoes }: ChangeRequest) => alteracoes.length === 1

const LoadError = ({ onRetry }: { onRetry: () => void }) => (
  <EmptyState
    actions={
      <Button onClick={onRetry} size="small" variant="ghost">
        Tentar novamente
      </Button>
    }
    iconName="cloud_off"
    role="status"
    size="small"
    title="Não foi possível carregar"
  />
)

export function RequestsDrawer({ role }: { role: RequestsRole }) {
  const { state: url, update } = useRequestsUrl()
  // why: a search or a 204 writes the URL after later renders; it must start
  // from the URL as it is then.
  const updateRef = useRef(update)
  // invariant: the drawer keeps its content through the exit, although
  // closing clears the URL at once.
  const [view, setView] = useState(url)
  if (url.open && view !== url) setView(url)

  const [searchInput, setSearchInput] = useState(url.search)
  const writtenSearch = useRef(url.search)
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(new Set())
  const [historyOpen, setHistoryOpen] = useState<boolean | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [refusal, setRefusal] = useState<Refusal | null>(null)
  const [unmarked, setUnmarked] = useState<{
    id: string
    fields: ReadonlySet<RequestField>
  } | null>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  // why: the request whose row takes the focus on the next list render.
  const focusRequest = useRef<string | null>(null)

  const holds = useRequestHolds()
  const { lists, reload } = useRequestLists(url.open, url.search)
  const { detail, retry } = useRequestDetail(view.detail, () => {
    updateRef.current({ detail: null })
    toast.error({ id: 'request-not-found', title: REQUEST_NOT_FOUND })
  })

  useEffect(() => {
    updateRef.current = update
  }, [update])

  useEffect(() => {
    if (url.open) return
    setHistoryOpen(null)
    setSelectedIds(new Set())
    setConfirming(false)
    setRefusal(null)
    setUnmarked(null)
  }, [url.open])

  // invariant: a search written elsewhere reaches the field; the one this
  // field wrote does not echo back.
  useEffect(() => {
    if (url.open && url.search === writtenSearch.current) return
    writtenSearch.current = url.search
    setSearchInput(url.search)
  }, [url.open, url.search])

  useEffect(() => {
    if (!url.open || searchInput === writtenSearch.current) return
    const timer = setTimeout(() => {
      writtenSearch.current = searchInput
      updateRef.current({ search: searchInput })
    }, SEARCH_DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [searchInput, url.open])

  // why: the drawer's scroll area is shared by the list and the detail.
  useEffect(() => {
    const scroller = contentRef.current?.closest('[role="group"]')
    if (scroller) scroller.scrollTop = 0
  }, [view.detail])

  // invariant: a row that leaves or a switch of content never drops the focus
  // on the page behind; it goes to the row's control, else to the content.
  useEffect(() => {
    const content = contentRef.current
    if (!url.open || !content) return
    const id = focusRequest.current
    if (id !== null && url.detail === null) {
      const row = [
        ...content.querySelectorAll<HTMLElement>('[data-request-id]')
      ].find(node => node.dataset.requestId === id)
      const control =
        row?.querySelector<HTMLElement>('[data-row-main]') ??
        row?.querySelector<HTMLElement>('button')
      focusRequest.current = null
      if (control) {
        control.focus()
        return
      }
    }
    if (document.activeElement === document.body) content.focus()
  })

  const held = heldIds(holds)
  const loaded = lists.status === 'ready' ? lists.pending.data : []
  const pending = loaded.filter(request => !held.has(request.idSolicitacao))
  const pendingTotal =
    lists.status === 'ready'
      ? lists.pending.total - (loaded.length - pending.length)
      : 0
  const alerts = new Map(
    holds
      .filter(hold => hold.rowAlert !== null && hold.status === 'waiting')
      .flatMap(hold =>
        hold.requests.map(request => [request.idSolicitacao, hold] as const)
      )
  )
  const rows = loaded.filter(
    ({ idSolicitacao }) => !held.has(idSolicitacao) || alerts.has(idSolicitacao)
  )
  const selectable = pending.filter(isSingle)
  const selected = selectable.filter(({ idSolicitacao }) =>
    selectedIds.has(idSolicitacao)
  )

  const select = (ids: string[], isSelected: boolean) =>
    setSelectedIds(current => {
      const next = new Set(current)
      for (const id of ids) {
        if (isSelected) next.add(id)
        else next.delete(id)
      }
      return next
    })

  const clearSearch = () => {
    writtenSearch.current = ''
    setSearchInput('')
    update({ search: '' })
  }

  const approveRow = (request: ChangeRequest, element: HTMLElement) => {
    focusRequest.current = request.idSolicitacao
    select([request.idSolicitacao], false)
    approveRequest(request, isDesktopUp(element) ? 'inline' : 'stacked')
  }

  const approveSelected = () => {
    setConfirming(false)
    setSelectedIds(new Set())
    approveRequests(selected)
  }

  // invariant: the open request stays in ‹ › while the URL still names it,
  // even on hold; any other one on hold is out (Unresolved 19).
  const ring = loaded.filter(
    ({ idSolicitacao }) =>
      !held.has(idSolicitacao) || idSolicitacao === view.detail
  )
  const index = ring.findIndex(
    ({ idSolicitacao }) => idSolicitacao === view.detail
  )
  const previous = ring[index - 1]
  const next = ring[index + 1]
  const navigation: DrawerNavigation | undefined =
    index < 0
      ? undefined
      : {
          position: `${index + 1} de ${pendingTotal + ring.length - pending.length}`,
          previousLabel: 'Solicitação anterior',
          nextLabel: 'Próxima solicitação',
          onPrevious: previous
            ? () => update({ detail: previous.idSolicitacao })
            : undefined,
          onNext: next
            ? () => update({ detail: next.idSolicitacao })
            : undefined
        }

  const unchecked =
    unmarked && unmarked.id === view.detail ? unmarked.fields : NO_FIELDS

  const toggleField = (id: string, field: RequestField, checked: boolean) =>
    setUnmarked(current => {
      const fields = new Set(current?.id === id ? current.fields : [])
      if (checked) fields.delete(field)
      else fields.add(field)
      return { id, fields }
    })

  const review = (
    request: ChangeRequest,
    refused: RequestChange[],
    reason: string | null
  ) => {
    select([request.idSolicitacao], false)
    reviewRequest(
      request,
      request.alteracoes
        .filter(change => !refused.includes(change))
        .map(({ campo }) => campo),
      reason
    )
    // invariant: after the last one the drawer goes back to the list
    // (Unresolved 17).
    update({ detail: next?.idSolicitacao ?? null })
  }

  const openRefusal = (
    request: ChangeRequest,
    changes: RequestChange[],
    element: HTMLElement
  ) => setRefusal({ request, changes, viewport: resolveViewport(element) })

  const confirmRefusal = (reason: string) => {
    if (!refusal) return
    setRefusal(null)
    if (view.detail !== null) {
      review(refusal.request, refusal.changes, reason)
      return
    }
    select([refusal.request.idSolicitacao], false)
    refuseRequest(refusal.request, reason)
  }

  const showHistory = historyOpen ?? rows.length === 0
  const open = detail.status === 'ready' ? detail.request : null
  const decidable =
    open !== null && open.decisao === null && !held.has(open.idSolicitacao)

  const list =
    lists.status === 'loading' ? (
      <List loading skeletonCount={3} />
    ) : lists.status === 'error' ? (
      <LoadError onRetry={reload} />
    ) : view.search.trim() !== '' &&
      lists.pending.total === 0 &&
      lists.decided.total === 0 ? (
      <EmptyState
        actions={
          <Button onClick={clearSearch} size="small" variant="ghost">
            Limpar busca
          </Button>
        }
        iconName="search_off"
        size="small"
        title={`Nada encontrado para "${view.search}"`}
      />
    ) : (
      <>
        <PendingRequests
          alerts={alerts}
          now={lists.loadedAt}
          onApprove={approveRow}
          onRefuse={(request, element) =>
            openRefusal(request, request.alteracoes, element)
          }
          onReview={({ idSolicitacao }) => update({ detail: idSolicitacao })}
          onSelect={select}
          onUndo={({ idSolicitacao }) => {
            focusRequest.current = idSolicitacao
          }}
          rows={rows}
          selectable={selectable}
          selected={selected}
          total={pendingTotal}
        />
        <RequestHistory
          now={lists.loadedAt}
          onOpenRequest={id => update({ detail: id })}
          onToggle={() => setHistoryOpen(!showHistory)}
          open={showHistory}
          requests={lists.decided.data}
          total={lists.decided.total}
        />
      </>
    )

  const openRequest = (
    <>
      {detail.status === 'loading' && (
        <div className="flex justify-center p-6">
          <Spinner
            color="neutral"
            label="Carregando solicitação…"
            size="medium"
          />
        </div>
      )}
      {detail.status === 'error' && <LoadError onRetry={retry} />}
      {open && (
        <RequestDetail
          onToggle={(field, checked) =>
            toggleField(open.idSolicitacao, field, checked)
          }
          request={open}
          unchecked={unchecked}
        />
      )}
    </>
  )

  // invariant: the footer is the panel's only fixed place outside the scroll
  // area, so the selection bar lives there (Screens, 829:49062).
  const bar = selected.length > 0 && (
    <div className="flex w-full flex-col items-center">
      <BulkActionBar
        actions={[
          {
            iconName: 'check',
            label: `Aprovar ${selected.length}`,
            onClick: () => setConfirming(true)
          }
        ]}
        className="mobile-only:w-full"
        count={selected.length}
        label={
          selected.length === 1
            ? '1 selecionada'
            : `${selected.length} selecionadas`
        }
        onClear={() => setSelectedIds(new Set())}
      />
      <span aria-hidden="true" className="h-safe-area tablet-up:hidden" />
    </div>
  )

  const detailFooter = open && decidable && (
    <RequestDetailFooter
      onApprove={element => {
        const refused = open.alteracoes.filter(({ campo }) =>
          unchecked.has(campo)
        )
        if (refused.length === 0) review(open, [], null)
        else openRefusal(open, refused, element)
      }}
      onRefuse={element => openRefusal(open, open.alteracoes, element)}
      request={open}
      unchecked={unchecked}
    />
  )

  const inDetail = view.detail !== null
  const many = selected.length !== 1

  return (
    <>
      <Drawer
        footer={(inDetail ? detailFooter : bar) || undefined}
        navigation={navigation}
        onBack={
          inDetail
            ? () => {
                focusRequest.current = view.detail
                update({ detail: null })
              }
            : undefined
        }
        onClose={() => update({ open: false })}
        open={url.open}
        title={
          inDetail ? 'Detalhes da solicitação' : REQUESTS_TITLE[role].drawer
        }
      >
        <div
          className="flex flex-col gap-6 outline-none"
          ref={contentRef}
          tabIndex={-1}
        >
          {inDetail ? (
            openRequest
          ) : (
            <>
              <SearchField
                aria-label="Buscar por nome"
                onChange={event => setSearchInput(event.target.value)}
                onClear={clearSearch}
                placeholder="Buscar por nome"
                size="small"
                value={searchInput}
              />
              {list}
            </>
          )}
        </div>
      </Drawer>
      <Dialog
        description={
          many
            ? 'As pessoas recebem um aviso no app.'
            : 'A pessoa recebe um aviso no app.'
        }
        onClose={() => setConfirming(false)}
        open={url.open && confirming && selected.length > 0}
        primaryAction={{
          label: `Aprovar ${selected.length}`,
          onClick: approveSelected
        }}
        secondaryAction={{
          label: 'Cancelar',
          onClick: () => setConfirming(false)
        }}
        title={`Aprovar ${selected.length} ${many ? 'alterações' : 'alteração'}?`}
      >
        <p className="text-size-75 text-primary m-0">
          {fieldSummary(selected.flatMap(({ alteracoes }) => alteracoes))}
        </p>
      </Dialog>
      {url.open && refusal && (
        <RefuseRequest
          changes={refusal.changes}
          onClose={() => setRefusal(null)}
          onConfirm={confirmRefusal}
          request={refusal.request}
          viewport={refusal.viewport}
        />
      )}
    </>
  )
}
