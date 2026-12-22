import { act, render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { StepContext, type Step } from '~/app/(panel)/settings/useStep'

/** Renders one step of the settings without its modal; `step()` is what it
 * last published, and `press` runs its primary action. */
export function renderStep(children: ReactNode) {
  let published: Step | null = null
  const publish = (next: Step) => {
    published = next
  }
  const view = render(
    <StepContext.Provider value={publish}>{children}</StepContext.Provider>
  )
  const step = (): Step => {
    if (!published) throw new Error('the step published nothing')
    return published
  }
  const press = () => act(async () => step().primary.onClick?.())
  return { ...view, step, press }
}
