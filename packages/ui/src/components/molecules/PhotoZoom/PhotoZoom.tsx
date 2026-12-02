'use client'

import Image from 'next/image'
import { useId, useRef, useState } from 'react'
import { Avatar } from '@church/ui/atoms/Avatar'
import { Icon } from '@church/ui/atoms/Icon'
import { IconButton } from '@church/ui/atoms/IconButton'
import { TYPOGRAPHY_VARIANTS } from '@church/ui/atoms/Typography/data'
import { tv } from '@church/ui/lib/tailwind-variants'
import { LAYER, useModalLayer } from '@church/ui/utils'

// why: Figma `mol_core_photo_zoom` (14254:1016): an 80px avatar with a 24px
// zoom badge (2px inner bg/surface stroke, 14254:1002) that opens the photo
// over the scrim; "Sem foto (iniciais) não há o que ampliar".
const photoZoom = tv({
  slots: {
    trigger: 'relative inline-flex rounded-full border-0 bg-transparent p-0',
    badge: [
      'absolute right-0 bottom-0 flex size-6 items-center justify-center rounded-full',
      'border-2 border-surface bg-action-primary text-on-primary'
    ],
    root: ['fixed inset-0 grid place-items-center p-4', LAYER.dialog],
    overlay: 'absolute inset-0 bg-scrim',
    panel: [
      'relative flex flex-col gap-2 rounded-2xl bg-surface p-4',
      'shadow-elevation-deep-high-bottom focus-visible:outline-none'
    ],
    header: 'flex items-center justify-between gap-2',
    name: [TYPOGRAPHY_VARIANTS.f3, 'm-0 min-w-0 truncate text-primary'],
    photo: 'h-auto max-h-120 w-auto max-w-160 rounded-xl object-contain'
  }
})

export type PhotoZoomProps = {
  /** invariant: the person's name: alt, initials and the zoom names. */
  name: string
  src?: string
  className?: string
}

export const PhotoZoom = ({ className, name, src }: PhotoZoomProps) => {
  const [open, setOpen] = useState(false)
  const [failedSrc, setFailedSrc] = useState<string>()
  const panelRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const slots = photoZoom()
  const close = () => {
    setOpen(false)
    triggerRef.current?.focus()
  }
  const layer = useModalLayer(open, { ref: panelRef, onEscape: close })

  if (!src || failedSrc === src)
    return <Avatar alt={name} className={className} size="xLarge" src="" />

  return (
    <>
      <button
        aria-label={`Ampliar foto de ${name}`}
        className={slots.trigger({ className })}
        onClick={() => setOpen(true)}
        ref={triggerRef}
        type="button"
      >
        <Avatar
          alt={name}
          decorative
          onError={() => setFailedSrc(src)}
          size="xLarge"
          src={src}
        />
        <span aria-hidden className={slots.badge()}>
          <Icon className="text-current" name="search" size="small" />
        </span>
      </button>
      {open && (
        <div className={slots.root()}>
          <div aria-hidden="true" className={slots.overlay()} onClick={close} />
          <div
            aria-labelledby={titleId}
            aria-modal="true"
            className={slots.panel()}
            onKeyDown={layer.onKeyDown}
            ref={panelRef}
            role="dialog"
            tabIndex={-1}
          >
            <div className={slots.header()}>
              <h2 className={slots.name()} id={titleId}>
                {name}
              </h2>
              <IconButton
                aria-label="Fechar"
                color="neutral"
                onClick={close}
                size="small"
                variant="transparent"
              >
                <Icon name="close" />
              </IconButton>
            </div>
            <Image
              alt={`Foto de ${name}`}
              className={slots.photo()}
              height={480}
              src={src}
              width={640}
            />
          </div>
        </div>
      )}
    </>
  )
}
