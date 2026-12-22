'use client'

import { createContext, useContext, useEffect } from 'react'
import type { DialogAction } from '@church/ui/organisms/Dialog'
import type { ModalPrimaryAction } from '@church/ui/organisms/Modal'

/** What a step tells the modal that frames it. */
export type Step = {
  primary: ModalPrimaryAction
  secondary?: DialogAction
  /** invariant: leaving a dirty step asks before discarding. */
  dirty?: boolean
  /** invariant: a busy step cannot be left until its call comes back. */
  busy?: boolean
}

export const StepContext = createContext<(step: Step) => void>(() => undefined)

/** why: one Modal frames every step, so focus stays trapped and the tabs keep
 * the arrow keys; each step only publishes its footer and its state. */
export function useStep(step: Step): void {
  const publish = useContext(StepContext)
  useEffect(() => {
    publish(step)
  })
}
