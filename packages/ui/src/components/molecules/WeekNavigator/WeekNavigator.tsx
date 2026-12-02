import { ComponentProps } from 'react'
import { Button } from '@church/ui/atoms/Button'
import { Icon } from '@church/ui/atoms/Icon'
import { IconButton } from '@church/ui/atoms/IconButton'
import { TYPOGRAPHY_VARIANTS } from '@church/ui/atoms/Typography/data'
import { tv } from '@church/ui/lib/tailwind-variants'

// why: Figma `mol_painel_week_navigator` (14243:239): "O rótulo tem largura
// fixa de 184", so the arrows never move; "Nunca deixe avançar para o
// futuro", so the current week disables the next arrow.
const weekNavigator = tv({
  slots: {
    root: 'flex items-center gap-2',
    label: [
      TYPOGRAPHY_VARIANTS.f3,
      'm-0 w-46 shrink-0 text-center text-primary'
    ]
  }
})

export type WeekNavigatorProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** invariant: the full range, ready to read ("Semana de 28/09 a 04/10"). */
  label: string
  current?: boolean
  onPrevious?: () => void
  onNext?: () => void
  onCurrentWeek?: () => void
}

export const WeekNavigator = ({
  className,
  current = true,
  label,
  onCurrentWeek,
  onNext,
  onPrevious,
  ...props
}: WeekNavigatorProps) => {
  const slots = weekNavigator()

  return (
    <div {...props} className={slots.root({ className })}>
      <IconButton
        aria-label="Semana anterior"
        color="neutral"
        onClick={onPrevious}
        size="small"
        variant="ghost"
      >
        <Icon name="chevron_left" />
      </IconButton>
      <p aria-live="polite" className={slots.label()}>
        {label}
      </p>
      <IconButton
        aria-label="Próxima semana"
        color="neutral"
        disabled={current}
        onClick={onNext}
        size="small"
        variant="ghost"
      >
        <Icon name="chevron_right" />
      </IconButton>
      {!current && (
        <Button
          color="neutral"
          onClick={onCurrentWeek}
          size="small"
          variant="transparent"
        >
          Esta semana
        </Button>
      )}
    </div>
  )
}
