'use client'

import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Tabs } from '@church/ui/molecules/Tabs'
import { Dialog } from '@church/ui/organisms/Dialog'
import { Modal } from '@church/ui/organisms/Modal'
import { FORM_FIELD } from '@church/ui/utils'
import type { SettingsStep } from '~/lib/settingsUrl'
import { AccessArea } from '../AccessArea'
import { PasswordStep } from '../PasswordStep'
import { ProfileStep } from '../ProfileStep'
import { StepContext, type Step } from '../useStep'

type Props = {
  step: SettingsStep
  id: string | null
  /** invariant: only an administrator sees the tabs and the users. */
  isAdmin: boolean
  /** invariant: `null` closes the modal. */
  go: (step: SettingsStep | null, id?: string | null) => void
}

const sameFooter = (a: Step | null, b: Step) =>
  a !== null &&
  a.primary.label === b.primary.label &&
  a.primary.color === b.primary.color &&
  a.primary.disabled === b.primary.disabled &&
  a.secondary?.label === b.secondary?.label &&
  a.secondary?.disabled === b.secondary?.disabled

/** The settings over the current page: one modal whose body is the step. */
export function SettingsModal({
  step: asked,
  id,
  isAdmin,
  go: navigate
}: Props) {
  const step = isAdmin || asked === 'password' ? asked : 'profile'
  const inAccess = step !== 'profile' && step !== 'password'
  const panelId = useId()
  const contentRef = useRef<HTMLDivElement>(null)
  // invariant: the ref holds the latest step's handlers and state; `footer`
  // only changes when what the footer draws does, so publishing never loops.
  const current = useRef<Step | null>(null)
  const [footer, setFooter] = useState<Step | null>(null)
  const [leaving, setLeaving] = useState<{ to: SettingsStep | null } | null>(
    null
  )

  // why: a call that comes back after the browser's Back must not write the
  // address of the page the person already left.
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])
  const go: Props['go'] = (to, toId) => {
    if (mounted.current) navigate(to, toId)
  }

  const publish = useCallback((next: Step) => {
    current.current = next
    setFooter(previous => (sameFooter(previous, next) ? previous : next))
  }, [])

  const leave = (to: SettingsStep | null) => {
    // why: a click on the scrim takes the focus out of the modal.
    if (current.current?.busy) return contentRef.current?.focus()
    if (current.current?.dirty) setLeaving({ to })
    else go(to)
  }
  const close = () => leave(null)

  // why: a new step removes the control that had the focus; without this it
  // falls to the page behind the modal. The tabs keep it for the arrow keys.
  const shownStep = useRef(step)
  useEffect(() => {
    const content = contentRef.current
    if (!content || shownStep.current === step) return
    shownStep.current = step
    if (document.activeElement?.closest('[role="tablist"]')) return
    const field = content.querySelector<HTMLElement>(FORM_FIELD)
    ;(field ?? content).focus()
  }, [step])

  // why: a button disabled while its call runs drops the focus to the page,
  // and so does the scrim, where the question would give it back.
  useEffect(() => {
    if (leaving) return
    const active = document.activeElement
    if (!active?.closest('[role="dialog"]') || active.matches(':disabled'))
      contentRef.current?.focus()
  }, [footer, leaving])

  return (
    <>
      <Modal
        onClose={close}
        open
        primaryAction={
          footer
            ? {
                ...footer.primary,
                onClick: () => current.current?.primary.onClick?.()
              }
            : undefined
        }
        secondaryAction={
          footer?.secondary && {
            ...footer.secondary,
            onClick: () => current.current?.secondary?.onClick?.()
          }
        }
        size={isAdmin ? 'large' : 'medium'}
        tabs={
          isAdmin && (
            <Tabs
              items={[
                { label: 'Meu perfil', panelId, value: 'profile' },
                { label: 'Usuários e acessos', panelId, value: 'users' }
              ]}
              label="Configurações"
              onChange={value => leave(value === 'users' ? 'users' : 'profile')}
              value={inAccess ? 'users' : 'profile'}
            />
          )
        }
        title="Configurações"
      >
        <div
          aria-label={
            isAdmin
              ? inAccess
                ? 'Usuários e acessos'
                : 'Meu perfil'
              : undefined
          }
          className="flex flex-col gap-4 focus-visible:outline-none"
          id={panelId}
          ref={contentRef}
          role={isAdmin ? 'tabpanel' : undefined}
          tabIndex={-1}
        >
          <StepContext.Provider value={publish}>
            {inAccess ? (
              <AccessArea go={go} id={id} onClose={close} step={step} />
            ) : step === 'password' ? (
              <PasswordStep onBack={() => go('profile')} />
            ) : (
              <ProfileStep
                onChangePassword={() => leave('password')}
                onClose={close}
                onSaved={() => go(null)}
              />
            )}
          </StepContext.Provider>
        </div>
      </Modal>
      <Dialog
        color="destructive"
        onClose={() => setLeaving(null)}
        open={leaving !== null}
        primaryAction={{
          label: 'Descartar',
          onClick: () => {
            setLeaving(null)
            if (leaving) go(leaving.to)
          }
        }}
        secondaryAction={{
          label: 'Continuar editando',
          onClick: () => setLeaving(null)
        }}
        title="Descartar alterações?"
      />
    </>
  )
}
