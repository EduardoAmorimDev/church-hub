'use client'

import { KeyboardEvent, useEffect, useId, useRef } from 'react'
import { Icon } from '@church/ui/atoms/Icon'
import { IconButton } from '@church/ui/atoms/IconButton'
import { tv } from '@church/ui/lib/tailwind-variants'
import {
  focusableIn,
  LAYER,
  useExitPresence,
  useModalLayer
} from '@church/ui/utils'
import {
  CONTENT_FADE,
  DRAWER_EXIT,
  DRAWER_EXIT_MS,
  DRAWER_SLIDE,
  SCRIM_FADE_IN,
  SCRIM_FADE_OUT,
  TEXT_ENTRY
} from './data'
import { DrawerProps } from './Drawer.types'

const drawer = tv({
  slots: {
    scrim: 'fixed inset-0 z-40 bg-scrim',
    panel: [
      'flex w-drawer flex-col overflow-hidden rounded-xl',
      'bg-surface text-primary shadow-elevation-high-left'
    ],
    header: 'flex shrink-0 items-center gap-2 px-6',
    start: 'flex min-w-0 flex-1 items-center gap-3',
    stepper: 'flex shrink-0 items-center gap-1',
    titles: 'flex min-w-0 flex-col',
    title: 'm-0 text-size-75 font-medium',
    description: 'm-0 text-size-50 leading-5 font-normal text-secondary',
    position: 'm-0 shrink-0 text-size-25 font-normal text-secondary',
    separator: 'h-5 w-px shrink-0 bg-border-default',
    body: [
      'flex min-h-30 flex-1 flex-col gap-4 overflow-auto px-6 py-8',
      'scrollbar'
    ],
    content: ['flex flex-col gap-4', CONTENT_FADE],
    footer: 'flex items-center gap-4 px-6 py-4'
  },
  variants: {
    mode: {
      modal: {
        panel: ['fixed top-3 right-3 bottom-3 max-w-drawer-modal', LAYER.drawer]
      },
      inline: { panel: 'max-h-full max-w-full' }
    },
    closing: {
      true: { panel: DRAWER_EXIT, scrim: SCRIM_FADE_OUT },
      false: {}
    },
    described: {
      true: { header: 'min-h-16 py-3' },
      false: { header: 'h-16' }
    },
    divider: {
      true: {
        header: 'border-b border-default',
        footer: 'border-t border-default'
      },
      false: {}
    }
  },
  compoundVariants: [
    {
      mode: 'modal',
      closing: false,
      class: { panel: DRAWER_SLIDE, scrim: SCRIM_FADE_IN }
    }
  ],
  defaultVariants: {
    closing: false,
    described: false,
    divider: true,
    mode: 'modal'
  }
})

export const Drawer = ({
  children,
  className,
  closeLabel = 'Fechar',
  description,
  divider = true,
  footer,
  headerActions,
  mode = 'modal',
  navigation,
  onBack,
  onClose,
  open = true,
  title
}: DrawerProps) => {
  const panelRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const descriptionId = useId()
  const modal = mode === 'modal'
  const presence = useExitPresence(open, DRAWER_EXIT_MS)
  const mounted = modal ? presence.mounted : open
  const position = navigation?.position
  const shownPosition = useRef(position)

  const layer = useModalLayer(open && modal, {
    ref: panelRef,
    onEscape: () => onClose?.(),
    initialFocus: panel => focusableIn(panel)[0]
  })

  // why: the switched content remounts; a focus that left with it goes back
  // to the body, so the next ← → still reaches the panel.
  useEffect(() => {
    if (shownPosition.current === position) return
    shownPosition.current = position
    const panel = panelRef.current
    if (panel && !panel.contains(document.activeElement))
      bodyRef.current?.focus()
  }, [position])

  if (!mounted) return null

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (modal) layer.onKeyDown(event)
    if (!navigation || event.defaultPrevented) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    if (event.target instanceof Element && event.target.closest(TEXT_ENTRY))
      return
    const step =
      event.key === 'ArrowLeft' ? navigation.onPrevious : navigation.onNext
    if (!step) return
    event.preventDefault()
    step()
  }

  const slots = drawer({
    closing: modal && presence.closing,
    described: Boolean(description),
    divider,
    mode
  })
  const panel = (
    <div
      aria-describedby={description ? descriptionId : undefined}
      aria-labelledby={titleId}
      aria-modal={modal ? 'true' : undefined}
      className={slots.panel({ className })}
      onKeyDown={onKeyDown}
      ref={panelRef}
      role={modal ? 'dialog' : 'region'}
      tabIndex={-1}
    >
      <div className={slots.header()}>
        <div className={slots.start()}>
          {onBack && (
            <IconButton
              aria-label="Voltar"
              color="neutral"
              onClick={onBack}
              size="small"
              variant="transparent"
            >
              <Icon name="arrow_back" />
            </IconButton>
          )}
          {navigation && (
            <div className={slots.stepper()}>
              <IconButton
                aria-label={navigation.previousLabel ?? 'Registro anterior'}
                color="neutral"
                disabled={!navigation.onPrevious}
                onClick={navigation.onPrevious}
                size="small"
                variant="ghost"
              >
                <Icon name="chevron_left" />
              </IconButton>
              <IconButton
                aria-label={navigation.nextLabel ?? 'Próximo registro'}
                color="neutral"
                disabled={!navigation.onNext}
                onClick={navigation.onNext}
                size="small"
                variant="ghost"
              >
                <Icon name="chevron_right" />
              </IconButton>
            </div>
          )}
          <div className={slots.titles()}>
            <h2 className={slots.title()} id={titleId}>
              {title}
            </h2>
            {description && (
              <p className={slots.description()} id={descriptionId}>
                {description}
              </p>
            )}
          </div>
          {navigation && (
            <p className={slots.position()}>{navigation.position}</p>
          )}
        </div>
        {headerActions}
        {headerActions && onClose && (
          <span aria-hidden="true" className={slots.separator()} />
        )}
        {onClose && (
          <IconButton
            aria-label={closeLabel}
            color="neutral"
            onClick={onClose}
            size="small"
            variant="transparent"
          >
            <Icon name="close" />
          </IconButton>
        )}
      </div>
      {/* why: a focusable, named scroll area keeps the body reachable by
          keyboard; `group` lets the name apply (a bare div cannot be named). */}
      <div
        aria-label="Conteúdo"
        className={slots.body()}
        ref={bodyRef}
        role="group"
        tabIndex={0}
      >
        {navigation ? (
          <div className={slots.content()} key={navigation.position}>
            {children}
          </div>
        ) : (
          children
        )}
      </div>
      {footer && <div className={slots.footer()}>{footer}</div>}
    </div>
  )

  if (!modal) return panel

  return (
    <>
      <div aria-hidden="true" className={slots.scrim()} onClick={onClose} />
      {panel}
    </>
  )
}
