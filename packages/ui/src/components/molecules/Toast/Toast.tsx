'use client'

import { FocusEvent, ReactNode, useLayoutEffect, useRef } from 'react'
import {
  Id,
  ToastContainer as ToastfyContainer,
  ToastContentProps,
  ToastOptions,
  toast as toastify,
  UpdateOptions
} from 'react-toastify'
import { twMerge } from '@church/ui/lib/tailwind-merge'
import { Icon } from '@church/ui/atoms/Icon'
import { Typography } from '@church/ui/atoms/Typography'
import { feedbackButton } from '@church/ui/utils'
import {
  TOAST_AUTO_CLOSE,
  TOAST_BOX_CLASSES,
  TOAST_ICON,
  TOAST_LIMIT,
  ToastVariant
} from './data'

export type ToastAction = { label: string; onClick: () => void }

export type ToastProps = {
  id?: string
  title: string
  // invariant: one Secondary feedback button (Figma, criterion 73).
  action?: ToastAction
  description?: ReactNode
  toastProps?: Pick<ToastContentProps, 'closeToast'> & { toastId?: Id }
  variant?: ToastVariant
}

export const Toast = ({
  action,
  description,
  title,
  toastProps,
  variant = 'info'
}: ToastProps) => {
  const toastId = toastProps?.toastId
  const icon = TOAST_ICON[variant]
  const box = useRef<HTMLDivElement>(null)
  const cameFrom = useRef<HTMLElement | null>(null)

  // hazard: removing a focused toast drops the focus to the page, and a drawer
  // or modal below stops hearing Tab and Escape; so it goes back where it was.
  useLayoutEffect(() => {
    const element = box.current
    return () => {
      if (element?.contains(document.activeElement))
        cameFrom.current?.focus({ preventScroll: true })
    }
  }, [])

  // why: react-toastify pauses on hover only; Lamb also pauses while focus is
  // inside the toast, so a keyboard user can reach its action in time.
  const pause = (event: FocusEvent<HTMLDivElement>) => {
    const from = event.relatedTarget
    if (from instanceof HTMLElement && !event.currentTarget.contains(from))
      cameFrom.current = from
    if (toastId != null) toastify.pause({ id: toastId })
  }
  const play = (event: FocusEvent<HTMLDivElement>) => {
    if (toastId == null) return
    if (!event.currentTarget.contains(event.relatedTarget)) {
      toastify.play({ id: toastId })
    }
  }

  return (
    <div
      className="flex w-full items-start gap-3"
      onBlur={play}
      onFocus={pause}
      ref={box}
    >
      {icon && (
        <Icon
          className={twMerge('shrink-0', icon.className)}
          name={icon.name}
          size="medium"
        />
      )}
      <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
        <div className="flex w-full items-start gap-2">
          <Typography as="p" className="text-primary m-0 flex-1" variant="h5">
            {title}
          </Typography>
          <button
            aria-label="Fechar notificação"
            className={[
              '-mt-2 -mr-2 inline-flex size-8.5 shrink-0 items-center justify-center p-2',
              'text-secondary hover:bg-hover rounded-lg transition-colors'
            ].join(' ')}
            onClick={() => toastProps?.closeToast()}
            type="button"
          >
            <Icon
              className="text-icon-18! text-current"
              name="close"
              size="medium"
            />
          </button>
        </div>
        {description != null && description !== '' && (
          <Typography className="text-secondary m-0" variant="p3">
            {description}
          </Typography>
        )}
        {action && (
          <button
            className={feedbackButton({ variant: 'secondary' })}
            onClick={action.onClick}
            type="button"
          >
            {action.label}
          </button>
        )}
      </div>
    </div>
  )
}

export type ToastParams = Omit<ToastProps, 'toastProps' | 'variant'> & {
  /** invariant: milliseconds; replaces the 5 s / 8 s default when given
   * (`.checks/visitors.md`, Landing). */
  autoClose?: number
  /** why: a toast past the limit waits in a queue; this tells it is on screen. */
  onOpen?: () => void
}

const optionsOf = (
  { action, autoClose, id, onOpen }: ToastParams,
  role: 'alert' | 'status'
): ToastOptions => ({
  autoClose:
    autoClose ??
    (action ? TOAST_AUTO_CLOSE.withAction : TOAST_AUTO_CLOSE.plain),
  role,
  toastId: id,
  onOpen
})

// invariant: only an error interrupts the screen reader (`alert`); the other
// variants are announced politely (`status`).
export const toast = {
  info: ({ id, autoClose, onOpen, ...props }: ToastParams) =>
    toastify.info(
      <Toast variant="info" {...props} />,
      optionsOf({ id, autoClose, onOpen, ...props }, 'status')
    ),
  success: ({ id, autoClose, onOpen, ...props }: ToastParams) =>
    toastify.success(
      <Toast variant="success" {...props} />,
      optionsOf({ id, autoClose, onOpen, ...props }, 'status')
    ),
  warning: ({ id, autoClose, onOpen, ...props }: ToastParams) =>
    toastify.warn(
      <Toast variant="warning" {...props} />,
      optionsOf({ id, autoClose, onOpen, ...props }, 'status')
    ),
  error: ({ id, autoClose, onOpen, ...props }: ToastParams) =>
    toastify.error(
      <Toast variant="error" {...props} />,
      optionsOf({ id, autoClose, onOpen, ...props }, 'alert')
    ),

  dismiss: (toastId?: string) => toastify.dismiss(toastId),
  isActive: (toastId: string) => toastify.isActive(toastId),
  update: (toastId: string, options?: UpdateOptions) =>
    toastify.update(toastId, options)
}

// hazard: react-toastify injects its own unlayered `<style>` (z-index 9999 on
// the container), so Figma's `z/toast` (60, `layer.toast`) needs `!` to win.
export const ToastContainer = () => (
  <ToastfyContainer
    aria-label="Notificações"
    autoClose={TOAST_AUTO_CLOSE.plain}
    className="right-6! bottom-6! z-60! gap-2"
    closeButton={false}
    closeOnClick={false}
    hideProgressBar
    icon={false}
    limit={TOAST_LIMIT}
    pauseOnHover
    position="bottom-right"
    toastClassName={context =>
      twMerge(context?.defaultClassName, TOAST_BOX_CLASSES)
    }
  />
)
