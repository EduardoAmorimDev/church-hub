import { ComponentProps } from 'react'
import { Step, StepState } from '@church/ui/atoms/Step'
import { TYPOGRAPHY_VARIANTS } from '@church/ui/atoms/Typography/data'
import { tv } from '@church/ui/lib/tailwind-variants'

// why: Figma `mol_core_stepper` (14357:270): "o resumo repete a etapa atual
// em texto para leitores de tela", 12px above an ordered list of Steps.
const stepper = tv({
  slots: {
    root: 'flex flex-col gap-3',
    summary: [TYPOGRAPHY_VARIANTS.f3, 'text-primary'],
    list: 'm-0 flex list-none p-0',
    item: 'min-w-0 flex-1'
  }
})

export type StepperProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** invariant: 2 to 6 labels (Figma), in order. */
  steps: string[]
  /** invariant: 1-based; a value outside 1..steps.length is clamped. */
  current: number
  /** invariant: 1-based positions drawn in the error state. */
  errorSteps?: number[]
  size?: 'medium' | 'small'
  summary?: boolean
}

const stateOf = (
  position: number,
  current: number,
  errorSteps: number[]
): StepState =>
  errorSteps.includes(position)
    ? 'error'
    : position < current
      ? 'done'
      : position === current
        ? 'current'
        : 'upcoming'

export const Stepper = ({
  className,
  current,
  errorSteps = [],
  size = 'medium',
  steps,
  summary = true,
  ...props
}: StepperProps) => {
  const slots = stepper()
  const active = Math.min(Math.max(Math.round(current), 1), steps.length)

  return (
    <div {...props} className={slots.root({ className })}>
      {summary && steps.length > 0 && (
        <p className={slots.summary()}>
          {`Etapa ${active} de ${steps.length} · ${steps[active - 1] ?? ''}`}
        </p>
      )}
      <ol className={slots.list()}>
        {steps.map((label, index) => {
          const position = index + 1
          return (
            <li
              aria-current={position === active ? 'step' : undefined}
              className={slots.item()}
              key={`${position}-${label}`}
            >
              <Step
                label={label}
                lineAfter={position < steps.length}
                lineBefore={position > 1}
                number={position}
                size={size}
                state={stateOf(position, active, errorSteps)}
              />
            </li>
          )
        })}
      </ol>
    </div>
  )
}
