'use client'

import { useEffect, useState } from 'react'
import { Button } from '@church/ui/atoms/Button'
import { Spinner } from '@church/ui/atoms/Spinner'
import { Alert } from '@church/ui/molecules/Alert'
import { EmptyState } from '@church/ui/molecules/EmptyState'
import { TextField } from '@church/ui/molecules/TextField'
import { SETTINGS_ERRORS } from '~/lib/settingsSchema'
import { groupsService } from '~/services/groups'
import { isForbidden, refusalOf, settingsService } from '~/services/settings'
import type { PanelRole, PanelUser } from '~/types/settings'
import type { VisitorGroup } from '~/types/visitors'
import { RoleFields } from '../RoleFields'
import { StepHeader } from '../StepHeader'
import { useBusy } from '~/lib/useBusy'
import { useStep } from '../useStep'
import { WalletFields } from '../WalletFields'

export const USER_GONE = 'Este acesso não existe mais.'

type Props = {
  /** invariant: the same one while the step is open. */
  user: PanelUser
  onBack: () => void
  /** invariant: both reread the list, toast and go back to it. */
  onDone: (message: string) => Promise<void>
  onRefused: (message: string) => Promise<void>
}

type Groups =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; list: VisitorGroup[] }

const sameItems = (a: ReadonlyArray<string>, b: ReadonlyArray<string>) =>
  a.length === b.length && a.every(item => b.includes(item))

export function EditStep({ user, onBack, onDone, onRefused }: Props) {
  const [roles, setRoles] = useState<PanelRole[]>(user.roles)
  const [groupIds, setGroupIds] = useState<string[]>(user.groupIds)
  const [groups, setGroups] = useState<Groups>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [noRole, setNoRole] = useState(false)
  const [failed, setFailed] = useState(false)
  const { busy, run } = useBusy()
  const isMentor = roles.includes('mentor')

  useEffect(() => {
    let active = true
    setGroups({ status: 'loading' })
    groupsService
      .list({ toastErrors: false })
      .then(list => {
        if (active) setGroups({ status: 'ready', list })
      })
      .catch(() => {
        if (active) setGroups({ status: 'error' })
      })
    return () => {
      active = false
    }
  }, [attempt])

  const save = () =>
    run(async () => {
      setFailed(false)
      if (roles.length === 0) {
        setNoRole(true)
        return
      }
      try {
        const saved = await settingsService.updateAccess(user.id, {
          roles,
          groupIds: isMentor ? groupIds : []
        })
        if (!saved) {
          await onRefused(USER_GONE)
          return
        }
      } catch (error) {
        const refusal = refusalOf(error)
        if (refusal) await onRefused(refusal.message)
        else if (!isForbidden(error)) setFailed(true)
        return
      }
      await onDone('Acesso atualizado.')
    })

  useStep({
    primary: {
      label: 'Salvar',
      disabled: busy || (isMentor && groups.status !== 'ready'),
      onClick: () => void save()
    },
    secondary: { label: 'Cancelar', disabled: busy, onClick: onBack },
    dirty: !sameItems(roles, user.roles) || !sameItems(groupIds, user.groupIds),
    busy
  })

  return (
    <>
      <StepHeader
        disabled={busy}
        onBack={onBack}
        title={`Editar acesso · ${user.name}`}
      />
      {failed && (
        <Alert
          live
          title="Não foi possível salvar. Tente de novo."
          variant="error"
        />
      )}
      <TextField label="E-mail" readOnly size="small" value={user.email} />
      <RoleFields
        disabled={busy}
        error={noRole ? SETTINGS_ERRORS.roles : undefined}
        onChange={next => {
          setRoles(next)
          setNoRole(false)
        }}
        value={roles}
      />
      {isMentor && groups.status === 'loading' && (
        <div className="flex justify-center p-6">
          <Spinner color="neutral" label="Carregando GCs…" size="medium" />
        </div>
      )}
      {isMentor && groups.status === 'error' && (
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
          title="Não foi possível carregar os GCs."
        />
      )}
      {isMentor && groups.status === 'ready' && (
        <WalletFields
          disabled={busy}
          groups={groups.list}
          onChange={setGroupIds}
          value={groupIds}
        />
      )}
    </>
  )
}
