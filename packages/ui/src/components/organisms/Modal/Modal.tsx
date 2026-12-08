'use client'

import { useId, useRef } from 'react'
import { Button } from '@church/ui/atoms/Button'
import { Icon } from '@church/ui/atoms/Icon'
import { IconButton } from '@church/ui/atoms/IconButton'
import { tv } from '@church/ui/lib/tailwind-variants'
import { FORM_FIELD, LAYER, useModalLayer } from '@church/ui/utils'
import { ModalProps } from './Modal.types'

// invariant: Figma `org_core_modal` (14219:381): Medium 560, Large 720,
// Extra large 960; Full screen is the phone, without radius or shadow.
const modal = tv({
  slots: {
    root: ['fixed inset-0 grid place-items-center', LAYER.dialog],
    overlay: 'absolute inset-0 bg-scrim',
    panel: [
      'relative flex w-full flex-col overflow-hidden',
      'bg-surface text-primary focus-visible:outline-none'
    ],
    header: 'flex shrink-0 items-center',
    titles: 'flex min-w-0 flex-1 flex-col gap-1',
    title: 'm-0 text-primary',
    description: 'm-0 text-size-50 leading-5 font-normal text-secondary',
    tabs: 'h-10 shrink-0',
    body: [
      'flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain',
      'scrollbar'
    ],
    footer: 'flex shrink-0 gap-2',
    spacer: 'flex-1'
  },
  variants: {
    size: {
      medium: {},
      large: {},
      xLarge: {},
      fullScreen: {
        root: 'p-0',
        panel: 'h-full rounded-none shadow-none',
        header: 'gap-2 px-4 py-2',
        title: 'text-size-100 font-medium',
        tabs: 'px-4',
        body: 'p-4',
        footer: 'flex-col pt-3 px-4 pb-6 *:w-full'
      }
    },
    dividers: { true: {}, false: {} },
    tabbed: { true: {}, false: {} }
  },
  compoundVariants: [
    {
      size: ['medium', 'large', 'xLarge'],
      class: {
        root: 'p-6',
        panel: ['max-h-full rounded-2xl shadow-elevation-deep-high-bottom'],
        header: 'gap-3 pt-6 pr-4 pb-4 pl-6',
        title: 'text-size-200 font-semibold',
        tabs: 'px-6',
        body: 'pt-4 px-6 pb-6',
        footer: 'items-center pt-4 px-6 pb-6'
      }
    },
    { size: 'medium', class: { panel: 'max-w-140' } },
    { size: 'large', class: { panel: 'max-w-180' } },
    { size: 'xLarge', class: { panel: 'max-w-240' } },
    {
      dividers: true,
      tabbed: false,
      class: { header: 'border-b border-default' }
    },
    {
      dividers: true,
      tabbed: true,
      class: { tabs: 'border-b border-default' }
    },
    { dividers: true, class: { footer: 'border-t border-default' } }
  ],
  defaultVariants: { dividers: false, size: 'medium', tabbed: false }
})

export const Modal = ({
  children,
  className,
  closeLabel = 'Fechar',
  description,
  dividers = false,
  footer,
  onClose,
  open,
  primaryAction,
  secondaryAction,
  size = 'medium',
  tabs,
  tertiaryAction,
  title
}: ModalProps) => {
  const panelRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const descriptionId = useId()
  const close = () => onClose?.()

  const layer = useModalLayer(open, {
    ref: panelRef,
    onEscape: close,
    initialFocus: panel =>
      panel.querySelector<HTMLElement>('[data-autofocus]') ??
      bodyRef.current?.querySelector<HTMLElement>(FORM_FIELD)
  })

  if (!open) return null

  const hasTabs = tabs != null && tabs !== false
  const hasDescription = description != null && description !== false
  const fullScreen = size === 'fullScreen'
  const actionSize = fullScreen ? 'medium' : 'small'
  const slots = modal({ dividers, size, tabbed: hasTabs })

  const primary = primaryAction && (
    <Button
      color="neutral"
      disabled={primaryAction.disabled}
      onClick={primaryAction.onClick}
      size={actionSize}
      startIcon={
        primaryAction.iconName ? (
          <Icon name={primaryAction.iconName} />
        ) : undefined
      }
      variant="filled"
    >
      {primaryAction.label}
    </Button>
  )
  const secondary = secondaryAction && (
    <Button
      color="neutral"
      disabled={secondaryAction.disabled}
      onClick={secondaryAction.onClick}
      size={actionSize}
      variant="ghost"
    >
      {secondaryAction.label}
    </Button>
  )
  const tertiary = tertiaryAction && (
    <Button
      color="neutral"
      disabled={tertiaryAction.disabled}
      onClick={tertiaryAction.onClick}
      size={actionSize}
      variant="transparent"
    >
      {tertiaryAction.label}
    </Button>
  )
  const hasActions = Boolean(primaryAction || secondaryAction || tertiaryAction)
  // invariant: Full screen stacks the primary above the secondary; the
  // tertiary, which the node does not draw there, goes last (Landing).
  const builtFooter = hasActions ? (
    fullScreen ? (
      <>
        {primary}
        {secondary}
        {tertiary}
      </>
    ) : (
      <>
        {tertiary}
        <span aria-hidden="true" className={slots.spacer()} />
        {secondary}
        {primary}
      </>
    )
  ) : null
  const footerContent = footer ?? builtFooter

  return (
    <div className={slots.root()}>
      <div aria-hidden="true" className={slots.overlay()} onClick={close} />
      <div
        aria-describedby={hasDescription ? descriptionId : undefined}
        aria-labelledby={titleId}
        aria-modal="true"
        className={slots.panel({ className })}
        onKeyDown={layer.onKeyDown}
        ref={panelRef}
        role="dialog"
        tabIndex={-1}
      >
        <div className={slots.header()}>
          <div className={slots.titles()}>
            <h2 className={slots.title()} id={titleId}>
              {title}
            </h2>
            {hasDescription && (
              <p className={slots.description()} id={descriptionId}>
                {description}
              </p>
            )}
          </div>
          <IconButton
            aria-label={closeLabel}
            color="neutral"
            onClick={close}
            size="small"
            variant="ghost"
          >
            <Icon name="close" />
          </IconButton>
        </div>
        {hasTabs && <div className={slots.tabs()}>{tabs}</div>}
        <div className={slots.body()} ref={bodyRef}>
          {children}
        </div>
        {footerContent && <div className={slots.footer()}>{footerContent}</div>}
      </div>
    </div>
  )
}
