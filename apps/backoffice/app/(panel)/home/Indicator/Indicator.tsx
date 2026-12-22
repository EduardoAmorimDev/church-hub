import { Button } from '@church/ui/atoms/Button'
import { Icon } from '@church/ui/atoms/Icon'
import { Typography } from '@church/ui/atoms/Typography'
import { tv } from '@church/ui/lib/tailwind-variants'

export type IndicatorProps = {
  label: string
  value?: number | string
  state?: 'default' | 'collecting' | 'error'
  /** invariant: shown only while collecting, e.g. "Coletando dados · 3 de 8 semanas". */
  meta?: string
  /** invariant: every indicator opens the list it counts (Figma 796:40961). */
  onOpen?: () => void
  onRetry?: () => void
  className?: string
}

// why: Figma `inicio/indicador` (796:40961): 16 padding, 12 radius on the
// grey surface; at least 80 high, the collecting state grows a third line.
const indicator = tv({
  base: [
    'flex min-h-20 w-full flex-col items-start gap-1 rounded-xl bg-subtle p-4 text-left'
  ],
  variants: {
    interactive: {
      true: 'cursor-pointer hover:bg-subtle-hover focus-visible:outline-2 focus-visible:outline-focus-ring',
      false: ''
    }
  },
  defaultVariants: { interactive: false }
})

export function Indicator({
  className,
  label,
  meta,
  onOpen,
  onRetry,
  state = 'default',
  value
}: IndicatorProps) {
  if (state === 'error') {
    return (
      <div className={indicator({ className })}>
        <Typography className="text-secondary" variant="f3">
          Indisponível
        </Typography>
        <Button
          onClick={onRetry}
          size="small"
          startIcon={<Icon name="refresh" />}
          variant="transparent"
        >
          Tentar novamente
        </Button>
      </div>
    )
  }

  const content = (
    <>
      <Typography as="span" className="text-primary" variant="h3">
        {state === 'collecting' ? '—' : value}
      </Typography>
      <Typography as="span" className="text-secondary" variant="p3">
        {label}
      </Typography>
      {state === 'collecting' && meta && (
        <Typography as="span" className="text-secondary" variant="p3">
          {meta}
        </Typography>
      )}
    </>
  )

  if (state === 'collecting')
    return <div className={indicator({ className })}>{content}</div>

  return (
    <button
      className={indicator({ className, interactive: true })}
      onClick={onOpen}
      type="button"
    >
      {content}
    </button>
  )
}
