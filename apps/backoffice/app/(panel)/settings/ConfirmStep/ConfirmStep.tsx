'use client'

import { Typography } from '@church/ui/atoms/Typography'
import { toast } from '@church/ui/molecules/Toast'
import { isForbidden, refusalOf } from '~/services/settings'
import { StepHeader } from '../StepHeader'
import { useBusy } from '~/lib/useBusy'
import { useStep } from '../useStep'

type Props = {
  title: string
  description: string
  actionLabel: string
  /** invariant: resolves `null` when there was nothing left to change. */
  action: () => Promise<object | null>
  messages: { done: string; gone: string; failed: string }
  onBack: () => void
  /** invariant: both reread the list, toast and go back to it. */
  onDone: (message: string) => Promise<void>
  onRefused: (message: string) => Promise<void>
}

/** The question inside the modal, before an access or an invite is removed. */
export function ConfirmStep({
  title,
  description,
  actionLabel,
  action,
  messages,
  onBack,
  onDone,
  onRefused
}: Props) {
  const { busy, run } = useBusy()

  const confirm = () =>
    run(async () => {
      try {
        const removed = await action()
        if (!removed) {
          await onRefused(messages.gone)
          return
        }
      } catch (error) {
        const refusal = refusalOf(error)
        if (refusal) await onRefused(refusal.message)
        else if (!isForbidden(error)) toast.error({ title: messages.failed })
        return
      }
      await onDone(messages.done)
    })

  useStep({
    primary: {
      color: 'accent',
      label: actionLabel,
      disabled: busy,
      onClick: () => void confirm()
    },
    secondary: { label: 'Cancelar', disabled: busy, onClick: onBack },
    busy
  })

  return (
    <>
      <StepHeader disabled={busy} onBack={onBack} title={title} />
      <Typography className="text-secondary m-0" variant="p2l">
        {description}
      </Typography>
    </>
  )
}
