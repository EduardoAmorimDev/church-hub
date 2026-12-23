'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@church/ui/atoms/Button'
import { Alert, type AlertAction } from '@church/ui/molecules/Alert'
import { Modal } from '@church/ui/organisms/Modal'
import { formatIsoDate } from '~/lib/format'
import {
  emptyVisitorForm,
  visitorResolver,
  type VisitorFields as VisitorFieldValues,
  type VisitorFormValues
} from '~/lib/visitorSchema'
import { visitorsService } from '~/services/visitors'
import type { VisitorDuplicate } from '~/types/visitors'
import { VisitorFields } from '../VisitorFields'

const KIND_LABEL = { visitante: 'visitante', membro: 'membro' } as const
const FIELD_LABEL = { telefone: 'telefone', email: 'e-mail' } as const

/**
 * invariant: Unresolved 5 — "Já existe um {visitante|membro} com este
 * {telefone|e-mail}: <nome>", with "(<GC>, primeira visita <data>)" holding
 * only the parts that exist.
 */
export function duplicateMessage(duplicate: VisitorDuplicate): string {
  const details = [
    duplicate.nomeGrupoCrescimento,
    duplicate.primeiraVisita
      ? `primeira visita ${formatIsoDate(duplicate.primeiraVisita)}`
      : null
  ].filter((part): part is string => Boolean(part))
  const suffix = details.length > 0 ? ` (${details.join(', ')})` : ''
  return `Já existe um ${KIND_LABEL[duplicate.tipo]} com este ${FIELD_LABEL[duplicate.campo]}: ${duplicate.nome}${suffix}.`
}

type Matches = Partial<Record<VisitorDuplicate['campo'], VisitorDuplicate>>

type Props = {
  onClose: () => void
  /** why: the page closes the modal, toasts and reloads the list (37).
   * invariant: `stillOpen` is false when it was closed before the answer. */
  onCreated: (stillOpen: boolean) => void
  /** why: "Abrir cadastro" leaves the modal for the existing visitor (43). */
  onOpenVisitor: (id: string) => void
}

/** The "Adicionar visitante" modal (criteria 29–45); mount it only while
 * open, so each opening starts from an empty form. */
export function AddVisitorModal({ onClose, onCreated, onOpenVisitor }: Props) {
  const formId = useId()
  // invariant: one match per field, so leaving one field never drops what the
  // other one found; hidden while either is being edited (criterion 45).
  const [matches, setMatches] = useState<Matches>({})
  const [matchesHidden, setMatchesHidden] = useState(false)
  const duplicate = matchesHidden
    ? null
    : (matches.telefone ?? matches.email ?? null)
  const [failed, setFailed] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const inFlight = useRef(false)
  const mounted = useRef(false)
  // invariant: only the latest check of a field may set its match.
  const latestCheck = useRef({ telefone: 0, email: 0 })
  const { control, getValues, handleSubmit, watch } = useForm<
    VisitorFormValues,
    unknown,
    VisitorFieldValues
  >({ defaultValues: emptyVisitorForm(new Date()), resolver: visitorResolver })

  // invariant: criterion 45 — editing Telefone or E-mail drops the alert
  // until the field is left again with a match.
  useEffect(() => {
    const subscription = watch((_values, { name }) => {
      if (name !== 'telefone' && name !== 'email') return
      latestCheck.current[name] += 1
      setMatches(current => ({ ...current, [name]: undefined }))
      setMatchesHidden(true)
    })
    return () => subscription.unsubscribe()
  }, [watch])

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const checkDuplicate = (field: 'telefone' | 'email') => {
    const value = (getValues(field) ?? '').trim()
    const phone = value.replace(/\D/g, '')
    if (field === 'telefone' ? phone === '' : value === '') {
      setMatchesHidden(false)
      return
    }
    latestCheck.current[field] += 1
    const check = latestCheck.current[field]
    void visitorsService
      .findDuplicate(field === 'telefone' ? { phone } : { email: value })
      .then(found => {
        if (check !== latestCheck.current[field]) return
        setMatches(current => ({ ...current, [field]: found ?? undefined }))
        setMatchesHidden(false)
      })
  }

  const submit = (acceptDuplicate: boolean) =>
    handleSubmit(async fields => {
      if (inFlight.current) return
      inFlight.current = true
      setSubmitting(true)
      setFailed(false)
      try {
        const result = await visitorsService.create({
          ...fields,
          aceitarDuplicata: acceptDuplicate
        })
        if (result.status === 'duplicate') {
          setMatches({ [result.duplicate.campo]: result.duplicate })
          setMatchesHidden(false)
          return
        }
        onCreated(mounted.current)
      } catch {
        // why: criterion 38 — the failure shows in place, with the values.
        setFailed(true)
      } finally {
        inFlight.current = false
        setSubmitting(false)
      }
    })()

  const duplicateActions = (found: VisitorDuplicate) => {
    const acceptAction: AlertAction = {
      label: 'Cadastrar mesmo assim',
      onClick: () => void submit(true)
    }
    // invariant: Unresolved 13 — a member has no visitor record to open.
    return found.tipo === 'visitante'
      ? ([
          {
            label: 'Abrir cadastro',
            onClick: () => onOpenVisitor(found.idPessoa)
          },
          acceptAction
        ] as const)
      : ([acceptAction] as const)
  }

  return (
    <Modal
      footer={
        <>
          <span aria-hidden="true" className="mobile-only:hidden flex-1" />
          <Button
            color="neutral"
            onClick={onClose}
            size="small"
            variant="ghost"
          >
            Cancelar
          </Button>
          <Button
            color="neutral"
            disabled={submitting || duplicate !== null}
            form={formId}
            size="small"
            type="submit"
            variant="filled"
          >
            {submitting ? 'Cadastrando…' : 'Cadastrar visitante'}
          </Button>
        </>
      }
      onClose={onClose}
      open
      size="medium"
      title="Adicionar visitante"
    >
      {failed && (
        <Alert
          live
          title="Não foi possível cadastrar. Tente de novo."
          variant="error"
        />
      )}
      {duplicate && (
        <Alert
          actions={duplicateActions(duplicate)}
          layout="stacked"
          live
          title={duplicateMessage(duplicate)}
          variant="warning"
        />
      )}
      <form
        aria-label="Dados do visitante"
        id={formId}
        noValidate
        onSubmit={event => {
          event.preventDefault()
          void submit(false)
        }}
      >
        <VisitorFields
          control={control}
          onEmailBlur={() => checkDuplicate('email')}
          onPhoneBlur={() => checkDuplicate('telefone')}
        />
      </form>
    </Modal>
  )
}
