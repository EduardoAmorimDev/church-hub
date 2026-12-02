'use client'

import { ComponentProps, useEffect, useRef, useState } from 'react'
import { Icon } from '@church/ui/atoms/Icon'
import { IconButton } from '@church/ui/atoms/IconButton'
import { TYPOGRAPHY_VARIANTS } from '@church/ui/atoms/Typography/data'
import { tv } from '@church/ui/lib/tailwind-variants'
import { SKELETON_PULSE } from '@church/ui/utils'

// why: Figma `mol_core_value_action` (14250:205): the p2 value with 40px
// transparent icon buttons 4px away; "Mostrar dado sensível aberto por
// padrão" is a Don't, so a masked value starts hidden.
const valueAction = tv({
  slots: {
    root: 'flex h-10 items-center gap-1',
    value: [TYPOGRAPHY_VARIANTS.p2, 'min-w-0 text-primary'],
    skeleton: ['block h-2.5 w-25.75 rounded-lg bg-hover', SKELETON_PULSE]
  }
})

// invariant: "Copiado mostra o check verde por 2 s", counted from the last copy.
export const COPIED_MS = 2000

export type ValueActionProps = Omit<
  ComponentProps<'div'>,
  'children' | 'onCopy'
> & {
  /** invariant: names the buttons ("Mostrar CPF", "Copiar CPF"). */
  label: string
  value: string
  maskedValue?: string
  mask?: boolean
  copy?: boolean
  onCopy?: () => void
  onCopyError?: (error: unknown) => void
  loading?: boolean
}

export const ValueAction = ({
  className,
  copy = true,
  label,
  loading = false,
  mask = true,
  maskedValue = '••••••',
  onCopy,
  onCopyError,
  value,
  ...props
}: ValueActionProps) => {
  const [masked, setMasked] = useState(mask)
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const slots = valueAction()

  useEffect(() => () => clearTimeout(timer.current), [])

  const copyValue = async () => {
    try {
      await navigator.clipboard.writeText(value)
    } catch (error) {
      onCopyError?.(error)
      return
    }
    clearTimeout(timer.current)
    setCopied(true)
    timer.current = setTimeout(() => setCopied(false), COPIED_MS)
    onCopy?.()
  }

  if (loading)
    return (
      <div {...props} aria-busy="true" className={slots.root({ className })}>
        <span className={slots.skeleton()} />
      </div>
    )

  const hidden = mask && masked

  return (
    <div {...props} className={slots.root({ className })}>
      <span className={slots.value()}>{hidden ? maskedValue : value}</span>
      {mask && (
        <IconButton
          aria-label={`${hidden ? 'Mostrar' : 'Ocultar'} ${label}`}
          aria-pressed={!hidden}
          color="neutral"
          onClick={() => setMasked(current => !current)}
          size="small"
          variant="transparent"
        >
          <Icon name={hidden ? 'visibility' : 'visibility_off'} />
        </IconButton>
      )}
      {copy && (
        <IconButton
          aria-label={`Copiar ${label}`}
          color="neutral"
          onClick={copyValue}
          size="small"
          variant="transparent"
        >
          <Icon
            className={copied ? 'text-positive' : undefined}
            name={copied ? 'check' : 'content_copy'}
          />
        </IconButton>
      )}
    </div>
  )
}
