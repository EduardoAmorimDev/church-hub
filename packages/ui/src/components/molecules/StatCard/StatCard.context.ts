import { createContext } from 'react'

// why: inside `PageBody.stats` a card without `size` follows the breakpoint
// (templates criterion 11); anywhere else it stays `medium`.
export const StatCardAutoSizeContext = createContext(false)
