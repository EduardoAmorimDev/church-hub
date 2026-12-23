import { act, fireEvent } from '@testing-library/react'
import { toast } from '@church/ui/molecules/Toast'
import type { ToastParams } from '@church/ui/molecules/Toast'

/** why: a toast tells it is on screen, and an undo window runs from then; with
 * no container in the spec, the double tells it at once. */
export const openAtOnce = ({ id, onOpen }: ToastParams) => {
  onOpen?.()
  return id ?? 'toast-fake'
}

/** For the specs that keep the real `toast` and render no container. */
export const spyToastOpening = () =>
  jest.spyOn(toast, 'success').mockImplementation(openAtOnce)

/** why: with the real container, a dismissed toast keeps its slot until its
 * exit animation ends, an event jsdom never fires on its own. */
export const finishToastExits = () =>
  act(() => {
    for (const box of document.querySelectorAll('[class*="-exit"]'))
      fireEvent.animationEnd(box)
  })
