import { createContext } from 'react'
import { ListDensity, ListVariant } from './List.types'

// why: a ListSection hands the List's density to its own items without the
// List having to rebuild each section's children.
export const ListDensityContext = createContext<ListDensity>('default')

// why: the ListSection title pads differently inside the `inset` box.
export const ListVariantContext = createContext<ListVariant>('plain')
