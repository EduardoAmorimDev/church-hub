'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { Button } from '@church/ui/atoms/Button'

type Props = {
  label: string
  submitLabel: string
  busyLabel: string
  busy: boolean
  /** Blocks only the button; the fields stay editable. */
  blocked?: boolean
  alert?: ReactNode
  /** invariant: the field that takes the focus when the call comes back. */
  focusName?: string
  onSubmit: () => void
  children: ReactNode
}

/** invariant: while `busy` the fields are locked and the button says so. */
export function AccessForm({
  alert,
  blocked = false,
  busy,
  busyLabel,
  children,
  focusName,
  label,
  onSubmit,
  submitLabel
}: Props) {
  const form = useRef<HTMLFormElement>(null)
  const wasBusy = useRef(false)

  // why: locking the fields drops the focus to the page; when the call comes
  // back it returns to the field to fix, or to the button to try again.
  useEffect(() => {
    if (wasBusy.current && !busy) {
      const target =
        (focusName && form.current?.elements.namedItem(focusName)) ||
        form.current?.querySelector('button[type="submit"]')
      if (target instanceof HTMLElement) target.focus()
    }
    wasBusy.current = busy
  }, [busy, focusName])

  return (
    <form
      aria-label={label}
      className="flex flex-col gap-6"
      // hazard: a send before the hydration is the browser's own; as a GET it
      // would put the password in the URL and in the access logs.
      method="post"
      noValidate
      onSubmit={event => {
        event.preventDefault()
        if (!busy && !blocked) onSubmit()
      }}
      ref={form}
    >
      {alert}
      <fieldset className="flex min-w-0 flex-col gap-4" disabled={busy}>
        {children}
      </fieldset>
      <Button disabled={busy || blocked} type="submit">
        {busy ? busyLabel : submitLabel}
      </Button>
    </form>
  )
}
