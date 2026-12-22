'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Spinner } from '@church/ui/atoms/Spinner'
import { toast } from '@church/ui/molecules/Toast'
import type { SettingsStep } from '~/lib/settingsUrl'
import { useLatestLoad } from '~/lib/useLatestLoad'
import { isForbidden, refusalOf, settingsService } from '~/services/settings'
import type { PanelAccess } from '~/types/settings'
import { ConfirmStep } from '../ConfirmStep'
import { EditStep, USER_GONE } from '../EditStep'
import { InviteStep } from '../InviteStep'
import { UsersStep, type AccessState } from '../UsersStep'
import { useStep } from '../useStep'

const INVITE_GONE = 'Este convite não existe mais.'
const STALE_LIST = 'Não foi possível atualizar a lista de usuários.'

type Props = {
  step: Exclude<SettingsStep, 'profile' | 'password'>
  id: string | null
  go: (step: SettingsStep | null, id?: string | null) => void
  onClose: () => void
}

/** why: a link to one user waits for the list, or finds nobody in it. */
function Waiting({ onClose }: { onClose: () => void }) {
  useStep({ primary: { label: 'Fechar', onClick: onClose } })
  return (
    <div className="flex justify-center p-6">
      <Spinner color="neutral" label="Carregando usuários…" size="medium" />
    </div>
  )
}

function Gone({ message, onGone }: { message: string; onGone: () => void }) {
  const onGoneRef = useRef(onGone)
  useEffect(() => {
    // why: the id dedupes the second run of effects in development.
    toast.error({ id: message, title: message })
    onGoneRef.current()
  }, [message])
  return null
}

type TargetProps = {
  step: 'edit' | 'deactivate' | 'revoke'
  id: string | null
  access: PanelAccess
  onBack: () => void
  onDone: (message: string) => Promise<void>
  onRefused: (message: string) => Promise<void>
}

/** invariant: the user or invite is the one the step opened with. The list is
 * reread before the address changes, and by then the item may be gone. */
function TargetStep({ step, id, access, ...actions }: TargetProps) {
  const [user] = useState(() =>
    access.users.find(item => item.id === id && !item.isSelf)
  )
  const [invite] = useState(() =>
    access.invites.find(item => item.id === id && item.status === 'pending')
  )

  if (step === 'revoke')
    return invite ? (
      <ConfirmStep
        {...actions}
        action={() => settingsService.revokeInvite(invite.id)}
        actionLabel="Revogar convite"
        description="O link enviado deixa de funcionar."
        messages={{
          done: 'Convite revogado.',
          gone: INVITE_GONE,
          failed: 'Não foi possível revogar o convite. Tente de novo.'
        }}
        title={`Revogar o convite de ${invite.email}?`}
      />
    ) : (
      <Gone message={INVITE_GONE} onGone={actions.onBack} />
    )

  if (!user) return <Gone message={USER_GONE} onGone={actions.onBack} />

  return step === 'edit' ? (
    <EditStep {...actions} user={user} />
  ) : (
    <ConfirmStep
      {...actions}
      action={() => settingsService.deactivate(user.id)}
      actionLabel="Desativar acesso"
      description="Esta pessoa não consegue mais entrar no Painel. O cadastro de pessoa continua."
      messages={{
        done: 'Acesso desativado.',
        gone: USER_GONE,
        failed: 'Não foi possível desativar o acesso. Tente de novo.'
      }}
      title={`Desativar o acesso de ${user.name}?`}
    />
  )
}

/** The list of users and invites and the steps that change one of them; it
 * stays mounted between them, so the list and the search survive. */
export function AccessArea({ step, id, go, onClose }: Props) {
  const [state, setState] = useState<AccessState>({ status: 'loading' })
  const [search, setSearch] = useState('')
  const [resending, setResending] = useState<ReadonlySet<string>>(new Set())
  const resendingRef = useRef(new Set<string>())
  const loadLatest = useLatestLoad()

  const load = useCallback(
    () =>
      loadLatest(
        settingsService.getAccess().catch(() => null),
        access =>
          setState(previous => {
            if (access) return { status: 'ready', access }
            return previous.status === 'ready' ? previous : { status: 'error' }
          })
      ),
    [loadLatest]
  )

  // invariant: criterion 31; after an action the previous list stays when the
  // reread fails, and a toast says so.
  const reload = useCallback(
    () =>
      loadLatest(
        settingsService.getAccess().catch(() => null),
        access => {
          if (access) return setState({ status: 'ready', access })
          // why: this read replaced a first load still running, whose own
          // error, with its retry, would otherwise never show.
          setState(previous =>
            previous.status === 'loading' ? { status: 'error' } : previous
          )
          toast.error({ id: STALE_LIST, title: STALE_LIST })
        }
      ),
    [loadLatest]
  )

  useEffect(() => {
    void load()
  }, [load])

  const toList = () => go('users')
  const done = async (message: string) => {
    await reload()
    toast.success({ title: message })
    toList()
  }
  const refused = async (message: string) => {
    await reload()
    toast.error({ title: message })
    toList()
  }

  const resend = async (inviteId: string) => {
    if (resendingRef.current.has(inviteId)) return
    const mark = () => setResending(new Set(resendingRef.current))
    resendingRef.current.add(inviteId)
    mark()
    try {
      const sent = await settingsService.resendInvite(inviteId)
      await reload()
      if (sent) toast.success({ title: 'Convite reenviado.' })
      else toast.error({ title: INVITE_GONE })
    } catch (error) {
      const refusal = refusalOf(error)
      if (refusal) {
        await reload()
        toast.error({ title: refusal.message })
      } else if (!isForbidden(error))
        toast.error({
          title: 'Não foi possível reenviar o convite. Tente de novo.'
        })
    } finally {
      resendingRef.current.delete(inviteId)
      mark()
    }
  }

  if (step === 'invite') return <InviteStep onBack={toList} onDone={done} />

  if (step === 'users' || state.status === 'error')
    return (
      <UsersStep
        onClose={onClose}
        onDeactivate={userId => go('deactivate', userId)}
        onEdit={userId => go('edit', userId)}
        onInvite={() => go('invite')}
        onResend={inviteId => void resend(inviteId)}
        onRetry={() => {
          setState({ status: 'loading' })
          void load()
        }}
        onRevoke={inviteId => go('revoke', inviteId)}
        onSearch={setSearch}
        resending={resending}
        search={search}
        state={state}
      />
    )

  if (state.status === 'loading') return <Waiting onClose={onClose} />

  return (
    <TargetStep
      access={state.access}
      id={id}
      key={`${step}:${id}`}
      onBack={toList}
      onDone={done}
      onRefused={refused}
      step={step}
    />
  )
}
