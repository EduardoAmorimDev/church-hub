'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { Logo } from '@church/ui/atoms/Logo'
import { Typography } from '@church/ui/atoms/Typography'

type Props = {
  title: string
  description: string | readonly string[]
  children: ReactNode
  /** why: a screen that takes the place of another without a navigation moves
   * the focus to its title, so a screen reader announces the change. */
  focusTitle?: boolean
}

/** invariant: every access screen is this column: 354px in the centre from
 * 768px up, the page width from the top below it (criterion 2). */
export function AccessPage({
  children,
  description,
  focusTitle = false,
  title
}: Props) {
  const heading = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (focusTitle) heading.current?.focus()
  }, [focusTitle])

  return (
    <main className="bg-page flex min-h-screen flex-col items-center px-4 pt-14 pb-8 md:justify-center md:pt-8">
      <div className="flex w-full flex-col gap-6 md:w-88.5">
        <Logo className="h-10 self-start" variant="full" />
        <div
          className="flex flex-col gap-2 outline-none"
          ref={heading}
          tabIndex={focusTitle ? -1 : undefined}
        >
          <Typography as="h1" className="text-primary" variant="h4">
            {title}
          </Typography>
          {[description].flat().map(line => (
            <Typography
              as="p"
              className="text-secondary"
              key={line}
              variant="p2"
            >
              {line}
            </Typography>
          ))}
        </div>
        {children}
      </div>
    </main>
  )
}
