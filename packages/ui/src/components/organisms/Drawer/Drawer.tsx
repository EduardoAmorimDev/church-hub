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

// why: Figma Drawer Mobile (14446:4550): below 768 the modal is the whole
// page, with no scrim, radius or shadow (templates criterion 20).
const MOBILE_PAGE = [
  'mobile-only:inset-0 mobile-only:w-auto',
  'mobile-only:rounded-none mobile-only:shadow-none'
]

// why: Figma header 14446:4553: the Mobile controls are Flat Medium (48),
// the Tablet and Desktop ones Small (40) (templates criterion 21).
const MOBILE_CONTROL = [
  'mobile-only:size-12 mobile-only:rounded-xl mobile-only:p-3',
  'mobile-only:bg-transparent mobile-only:not-disabled:hover:bg-action-subtle',
  'mobile-only:not-disabled:active:inset-ring-action-primary'
].join(' ')
const MOBILE_CONTROL_ICON = 'mobile-only:text-icon-24!'

const drawer = tv({
  slots: {
    scrim: 'fixed inset-0 z-40 bg-scrim',
    panel: [
      'flex flex-col overflow-hidden rounded-xl',
      'bg-surface text-primary shadow-elevation-high-left'
    ],
    header: [
      'flex shrink-0 items-center gap-2 px-6',
      'mobile-only:gap-1 mobile-only:px-1'
    ],
    start: 'flex min-w-0 flex-1 items-center gap-3 mobile-only:gap-1',
    // why: Figma header 14446:4553 puts ‹ › after the titles on Mobile and
    // stacks "3 de 120" under the title; titles are not focusable, so the
    // focus order ← ‹ › ⋮ still follows the visual one (R206).
    stepper: [
      'flex shrink-0 items-center gap-1',
      'mobile-only:order-last mobile-only:gap-0'
    ],
    titles: [
      'flex min-w-0 flex-wrap items-center gap-x-3',
      'mobile-only:flex-1 mobile-only:flex-col mobile-only:items-start'
    ],
    title: 'm-0 text-size-75 font-medium',
    description: 'm-0 w-full text-size-50 leading-5 font-normal text-secondary',
    position: 'm-0 shrink-0 text-size-25 font-normal text-secondary',
    separator: 'h-5 w-px shrink-0 bg-border-default mobile-only:hidden',
    body: [
      'flex min-h-30 flex-1 flex-col gap-4 overflow-auto px-6 py-8',
      'mobile-only:gap-12 mobile-only:px-4 mobile-only:py-6',
      'scrollbar'
    ],
    content: ['flex flex-col gap-4 mobile-only:gap-12', CONTENT_FADE],
    footer: 'flex items-center gap-4 px-6 py-4'
  },
  variants: {
    mode: {
      modal: {
        panel: [
          'fixed top-3 right-3 bottom-3 w-drawer-tablet',
          'desktop-up:w-drawer desktop-up:max-w-drawer-modal',
          MOBILE_PAGE,
          LAYER.drawer
        ],
        scrim: 'mobile-only:hidden'
      },
      inline: { panel: 'w-drawer max-h-full max-w-full' }
    },
    closing: {
      true: { panel: DRAWER_EXIT, scrim: SCRIM_FADE_OUT },
      false: {}
    },
    described: {
      true: { header: 'min-h-16 py-3 mobile-only:min-h-14' },
      false: { header: 'h-16 mobile-only:h-14' }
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
  const back = onBack ?? onClose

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
    // why: Alt+← and Cmd+← are the browser's "back".
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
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
          {back && (
            <IconButton
              aria-label="Voltar"
              className={
                onBack
                  ? MOBILE_CONTROL
                  : `hidden ${MOBILE_CONTROL} mobile-only:inline-flex`
              }
              color="neutral"
              onClick={back}
              size="small"
              variant="transparent"
            >
              <Icon className={MOBILE_CONTROL_ICON} name="arrow_back" />
            </IconButton>
          )}
          {navigation && (
            <div className={slots.stepper()}>
              <IconButton
                aria-label={navigation.previousLabel ?? 'Registro anterior'}
                className={MOBILE_CONTROL}
                color="neutral"
                disabled={!navigation.onPrevious}
                onClick={navigation.onPrevious}
                size="small"
                variant="ghost"
              >
                <Icon className={MOBILE_CONTROL_ICON} name="chevron_left" />
              </IconButton>
              <IconButton
                aria-label={navigation.nextLabel ?? 'Próximo registro'}
                className={MOBILE_CONTROL}
                color="neutral"
                disabled={!navigation.onNext}
                onClick={navigation.onNext}
                size="small"
                variant="ghost"
              >
                <Icon className={MOBILE_CONTROL_ICON} name="chevron_right" />
              </IconButton>
            </div>
          )}
          <div className={slots.titles()}>
            <h2 className={slots.title()} id={titleId}>
              {title}
            </h2>
            {navigation && (
              <p className={slots.position()}>{navigation.position}</p>
            )}
            {description && (
              <p className={slots.description()} id={descriptionId}>
                {description}
              </p>
            )}
          </div>
        </div>
        {headerActions}
        {headerActions && onClose && (
          <span aria-hidden="true" className={slots.separator()} />
        )}
        {onClose && (
          <IconButton
            aria-label={closeLabel}
            className="mobile-only:hidden"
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
