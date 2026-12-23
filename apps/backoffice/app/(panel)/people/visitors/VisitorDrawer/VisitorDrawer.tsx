'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@church/ui/atoms/Button'
import { Icon } from '@church/ui/atoms/Icon'
import { Spinner } from '@church/ui/atoms/Spinner'
import { EmptyState } from '@church/ui/molecules/EmptyState'
import { toast } from '@church/ui/molecules/Toast'
import { Dialog } from '@church/ui/organisms/Dialog'
import { Drawer, type DrawerNavigation } from '@church/ui/organisms/Drawer'
import { formatMobilePhone } from '~/lib/format'
import {
  emptyVisitorForm,
  visitorResolverFor,
  type VisitorFields,
  type VisitorFormValues
} from '~/lib/visitorSchema'
import { visitorsService } from '~/services/visitors'
import type { VisitorDetail, VisitorGroup } from '~/types/visitors'
import { VisitorDetails } from '../VisitorDetails'
import { NO_GROUP, VisitorFields as VisitorFieldsGroup } from '../VisitorFields'

export type VisitorDrawerMode = 'view' | 'edit'

/** The list page the drawer was opened from, for "N de total" and ‹ ›. */
export type VisitorDrawerList = {
  ids: ReadonlyArray<string>
  page: number
  pageSize: number
  total: number
}

type Props = {
  /** invariant: the `detail` of the URL; `null` keeps the drawer closed. */
  visitorId: string | null
  /** invariant: the mode it opens in; a new visitor or mode resets it. */
  mode: VisitorDrawerMode
  onClose: () => void
  list?: VisitorDrawerList
  /** why: ‹ › may cross into the neighbour page, which only the list knows. */
  onStep?: (direction: -1 | 1) => void
  onOpenVisitor?: (id: string) => void
  /** invariant: the detail answered 204; the drawer must close. */
  onNotFound?: () => void
  /** why: the list reloads after an edit is saved (criterion 49). */
  onSaved?: () => void
}

const TITLE: Record<VisitorDrawerMode, string> = {
  view: 'Detalhes do visitante',
  edit: 'Editar visitante'
}

type DetailState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; visitor: VisitorDetail }

const valuesOf = (visitor: VisitorDetail): VisitorFormValues => ({
  nome: visitor.nome,
  telefone: formatMobilePhone(visitor.telefone),
  email: visitor.email ?? '',
  bairro: visitor.bairro ?? '',
  primeiraVisita: visitor.primeiraVisita,
  idGc: visitor.grupoCrescimento?.id ?? NO_GROUP
})

/** invariant: "N de total" counts across pages of the filtered list; a
 * visitor not on the loaded page has no position and no ‹ ›. */
export function drawerNavigation(
  list: VisitorDrawerList | undefined,
  visitorId: string,
  onStep: (direction: -1 | 1) => void
): DrawerNavigation | undefined {
  if (!list) return undefined
  const index = list.ids.indexOf(visitorId)
  if (index < 0) return undefined
  const position = (list.page - 1) * list.pageSize + index + 1
  return {
    position: `${position} de ${list.total}`,
    previousLabel: 'Visitante anterior',
    nextLabel: 'Próximo visitante',
    onPrevious: position > 1 ? () => onStep(-1) : undefined,
    onNext: position < list.total ? () => onStep(1) : undefined
  }
}

export function VisitorDrawer({
  visitorId,
  mode: initialMode,
  onClose,
  list,
  onStep,
  onOpenVisitor,
  onNotFound,
  onSaved
}: Props) {
  const [mode, setMode] = useState(initialMode)
  const [origin, setOrigin] = useState({ visitorId, initialMode })
  // hazard: the DS Drawer refocuses its body when the position changes; the
  // position must outlive `visitorId` through the exit, or the focus that
  // closing gave back to the row is taken again (criterion 27).
  const [shownId, setShownId] = useState(visitorId)
  const [detail, setDetail] = useState<DetailState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [saving, setSaving] = useState(false)
  const [discarding, setDiscarding] = useState(false)
  const savingRef = useRef(false)
  const onNotFoundRef = useRef(onNotFound)
  const openId = useRef(visitorId)
  const formId = useId()
  // invariant: `null` until the GCs load; without them only the backend knows
  // whether the saved GC closed.
  const [activeGroups, setActiveGroups] = useState<VisitorGroup[] | null>(null)
  const visitor = detail.status === 'ready' ? detail.visitor : null
  const savedGroupId = visitor?.grupoCrescimento?.id ?? null
  const closedGroupId =
    activeGroups && !activeGroups.some(({ id }) => id === savedGroupId)
      ? savedGroupId
      : null
  const { control, formState, handleSubmit, reset } = useForm<
    VisitorFormValues,
    unknown,
    VisitorFields
  >({
    defaultValues: emptyVisitorForm(new Date()),
    resolver: visitorResolverFor(closedGroupId)
  })

  useEffect(() => {
    onNotFoundRef.current = onNotFound
    openId.current = visitorId
  })

  // invariant: another visitor or another requested mode starts over
  // (React's "adjust state on prop change" pattern).
  if (origin.visitorId !== visitorId || origin.initialMode !== initialMode) {
    setOrigin({ visitorId, initialMode })
    setMode(initialMode)
    setDiscarding(false)
  }
  if (visitorId !== null && visitorId !== shownId) setShownId(visitorId)

  useEffect(() => {
    if (visitorId === null) return
    let active = true
    setDetail({ status: 'loading' })
    visitorsService
      .get(visitorId)
      .then(visitor => {
        if (!active) return
        if (!visitor) {
          onNotFoundRef.current?.()
          return
        }
        reset(valuesOf(visitor))
        setDetail({ status: 'ready', visitor })
      })
      .catch(() => {
        if (active) setDetail({ status: 'error' })
      })
    return () => {
      active = false
    }
  }, [visitorId, attempt, reset])

  // hazard: formState is a proxy that only tracks what render reads, so
  // isDirty is read here and not inside the Cancelar handler.
  const { isDirty } = formState

  const backToView = () => {
    if (visitor) reset(valuesOf(visitor))
    setDiscarding(false)
    setMode('view')
  }

  const cancelEdit = () => {
    if (isDirty) setDiscarding(true)
    else backToView()
  }

  const save = handleSubmit(async fields => {
    if (!visitor || savingRef.current) return
    savingRef.current = true
    setSaving(true)
    try {
      const saved = await visitorsService.update(visitor.idPessoa, {
        ...fields,
        aceitarDuplicata: false
      })
      // invariant: an answer that arrives after the drawer moved on never
      // paints over, or closes, the visitor now open.
      const stillOpen = openId.current === visitor.idPessoa
      if (!saved) {
        if (stillOpen) onNotFoundRef.current?.()
        else onSaved?.()
        return
      }
      if (stillOpen) {
        reset(valuesOf(saved))
        setDetail({ status: 'ready', visitor: saved })
        setMode('view')
      }
      toast.success({ title: 'Alterações salvas.' })
      onSaved?.()
    } catch {
      // why: apiFetch already toasted the failure; the edit keeps the values.
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  })

  const body =
    detail.status === 'loading' ? (
      <div className="flex justify-center p-6">
        <Spinner color="neutral" label="Carregando visitante…" size="medium" />
      </div>
    ) : detail.status === 'error' ? (
      <EmptyState
        actions={
          <Button
            color="neutral"
            onClick={() => setAttempt(value => value + 1)}
            variant="filled"
          >
            Tentar de novo
          </Button>
        }
        size="small"
        status="error"
        title="Não foi possível carregar o visitante."
        variant="page"
      />
    ) : mode === 'edit' ? (
      <form
        aria-label="Dados do visitante"
        id={formId}
        noValidate
        onSubmit={event => {
          event.preventDefault()
          void save()
        }}
      >
        <VisitorFieldsGroup
          control={control}
          currentGroup={detail.visitor.grupoCrescimento}
          grouped
          onGroupsLoad={setActiveGroups}
        />
      </form>
    ) : (
      <VisitorDetails onOpenVisitor={onOpenVisitor} visitor={detail.visitor} />
    )

  const editing = mode === 'edit' && visitor !== null

  return (
    <>
      <Drawer
        footer={
          editing ? (
            <>
              <span aria-hidden="true" className="flex-1" />
              <Button
                color="neutral"
                disabled={saving}
                onClick={cancelEdit}
                size="small"
                variant="ghost"
              >
                Cancelar
              </Button>
              <Button
                color="neutral"
                disabled={saving}
                form={formId}
                size="small"
                type="submit"
                variant="filled"
              >
                Salvar alterações
              </Button>
            </>
          ) : undefined
        }
        headerActions={
          mode === 'view' ? (
            <Button
              color="neutral"
              disabled={!visitor}
              onClick={() => setMode('edit')}
              size="small"
              startIcon={<Icon name="edit" />}
              variant="ghost"
            >
              Editar
            </Button>
          ) : undefined
        }
        navigation={
          mode === 'view' && shownId !== null && onStep
            ? drawerNavigation(list, shownId, onStep)
            : undefined
        }
        onClose={onClose}
        open={visitorId !== null}
        title={TITLE[mode]}
      >
        {body}
      </Drawer>
      <Dialog
        color="destructive"
        onClose={() => setDiscarding(false)}
        open={discarding}
        primaryAction={{ label: 'Descartar', onClick: backToView }}
        secondaryAction={{
          label: 'Continuar editando',
          onClick: () => setDiscarding(false)
        }}
        title="Descartar alterações?"
      />
    </>
  )
}
