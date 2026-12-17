import { ComponentProps, ReactNode } from 'react'
import { Icon, IconName } from '@church/ui/atoms/Icon'
import { TYPOGRAPHY_VARIANTS } from '@church/ui/atoms/Typography/data'
import { tv } from '@church/ui/lib/tailwind-variants'
import { feedbackButton } from '@church/ui/utils'

// why: Figma `mol_core_alert` (185:4475) binds the border and the status
// glyph to the generic ramps (no semantic exists for them), while the title
// takes the status text colour and the description `text-secondary`.
const alert = tv({
  slots: {
    root: 'flex w-full gap-3 rounded-10 border p-3 text-primary',
    icon: 'shrink-0',
    body: 'flex min-w-0 flex-1',
    text: 'flex min-w-0 flex-col gap-1',
    title: ['m-0', TYPOGRAPHY_VARIANTS.f2],
    description: ['text-secondary', TYPOGRAPHY_VARIANTS.p2l],
    actions: 'flex shrink-0 flex-wrap gap-2',
    close: [
      '-mt-1.5 -mr-1.5 inline-flex size-8.5 shrink-0 items-center justify-center p-2',
      'rounded-lg text-secondary transition-colors hover:bg-hover'
    ]
  },
  variants: {
    variant: {
      info: {
        root: 'border-default bg-surface',
        icon: 'text-primary',
        title: 'text-primary'
      },
      success: {
        root: 'border-green-17 bg-positive-subtle',
        icon: 'text-green-83',
        title: 'text-positive'
      },
      warning: {
        root: 'border-yellow-17 bg-attention-subtle',
        icon: 'text-yellow-83',
        title: 'text-attention'
      },
      error: {
        root: 'border-red-17 bg-danger-subtle',
        icon: 'text-red-67',
        title: 'text-danger'
      }
    },
    layout: {
      stacked: { root: 'max-w-112', body: 'flex-col gap-3' },
      inline: {
        root: 'max-w-180 items-center',
        body: 'flex-row items-center gap-4',
        text: 'flex-1'
      }
    }
  },
  defaultVariants: { layout: 'stacked', variant: 'success' }
})

type AlertVariant = 'info' | 'success' | 'warning' | 'error'

const VARIANT_ICON: Record<AlertVariant, IconName> = {
  info: 'circle',
  success: 'check_circle',
  warning: 'warning_amber',
  error: 'report'
}

// why: the colour alone carries the status, so the title opens with the
// status word for assistive technology (Lamb `STATUS_WORD`).
const VARIANT_WORD: Record<AlertVariant, string> = {
  info: 'Informação',
  success: 'Sucesso',
  warning: 'Atenção',
  error: 'Erro'
}

export type AlertAction = {
  label: string
  onClick: () => void
  // invariant: starts with `label`, or voice control cannot match the visible text.
  'aria-label'?: string
}

export type AlertProps = Omit<ComponentProps<'div'>, 'title' | 'role'> & {
  variant?: AlertVariant
  layout?: 'stacked' | 'inline'
  title: ReactNode
  iconName?: IconName
  // invariant: Figma draws at most two actions: Primary, then Secondary.
  actions?: readonly [AlertAction, AlertAction?]
  onClose?: () => void
  closeLabel?: string
  /** invariant: announces the alert: `role="alert"` for `error`,
   * `role="status"` otherwise; without it the alert has no role. */
  live?: boolean
}

export const Alert = ({
  actions,
  children,
  className,
  closeLabel = 'Fechar aviso',
  iconName,
  layout = 'stacked',
  live = false,
  onClose,
  title,
  variant = 'success',
  ...props
}: AlertProps) => {
  const slots = alert({ layout, variant })
  const role = live ? (variant === 'error' ? 'alert' : 'status') : undefined
  const buttons: AlertAction[] = actions
    ? actions.flatMap(action => (action ? [action] : []))
    : []

  return (
    <div {...props} className={slots.root({ className })} role={role}>
      <Icon
        className={slots.icon()}
        name={iconName ?? VARIANT_ICON[variant]}
        size="medium"
      />
      <div className={slots.body()}>
        <div className={slots.text()}>
          <p className={slots.title()}>
            <span className="sr-only">{VARIANT_WORD[variant]}: </span>
            {title}
          </p>
          {children != null && children !== false && (
            <div className={slots.description()}>{children}</div>
          )}
        </div>
        {buttons.length > 0 && (
          <div className={slots.actions()}>
            {buttons.map((action, index) => (
              <button
                aria-label={action['aria-label']}
                className={feedbackButton({
                  variant: index === 0 ? 'primary' : 'secondary'
                })}
                key={action.label}
                onClick={action.onClick}
                type="button"
              >
                {action.label}
              </button>
            ))}
          </div>
        )}
      </div>
      {onClose && (
        <button
          aria-label={closeLabel}
          className={slots.close()}
          onClick={onClose}
          type="button"
        >
          <Icon
            className="text-icon-18! text-current"
            name="close"
            size="medium"
          />
        </button>
      )}
    </div>
  )
}
