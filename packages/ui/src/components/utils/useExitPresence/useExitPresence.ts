'use client'

import { useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'

export type ExitPresence = {
  /** invariant: render the layer while this is true. */
  mounted: boolean
  /** invariant: true only during the exit, after `open` turned false. */
  closing: boolean
}

// invariant: keeps a panel mounted for `exitMs` after `open` turns false so
// its exit animation can run (Figma "Saída · 200 ms"); reopening cancels the
// exit, and under reduced motion it unmounts at once.
export const useExitPresence = (
  open: boolean,
  exitMs: number
): ExitPresence => {
  const reduceMotion = useReducedMotion() ?? false
  const [mounted, setMounted] = useState(open)

  if (open && !mounted) setMounted(true)
  if (!open && mounted && reduceMotion) setMounted(false)

  useEffect(() => {
    if (open || !mounted) return
    const timer = setTimeout(() => setMounted(false), exitMs)
    return () => clearTimeout(timer)
  }, [exitMs, mounted, open])

  const closing = !open && mounted && !reduceMotion
  return { mounted: open || closing, closing }
}
