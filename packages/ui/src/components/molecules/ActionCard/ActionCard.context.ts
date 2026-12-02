import { createContext, useContext } from 'react'

export type ActionCardControl = 'checkbox' | 'radio' | 'toggle'

// invariant: provided by `ActionCardList`; `null` means a lone card, which
// keeps its own `control`, `checked` and `name`.
export type ActionCardListContextValue = {
  control: ActionCardControl
  name: string
  disabled: boolean
  isSelected: (value: string) => boolean
  toggle: (value: string, checked: boolean) => void
}

export const ActionCardListContext =
  createContext<ActionCardListContextValue | null>(null)

export const useActionCardList = () => useContext(ActionCardListContext)
