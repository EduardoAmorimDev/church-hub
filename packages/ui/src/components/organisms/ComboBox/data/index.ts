import { normalize } from '@church/ui/organisms/Select/data'

// why: Figma Combobox "Busca filtra pelo começo das palavras, sem acento":
// "jo" finds "São João" but not "Bento"; MultiSelect reuses the same rule.
export const matchesWordStart = (label: string, query: string) => {
  const needle = normalize(query.trim())
  if (!needle) return true
  const text = normalize(label)
  return text.startsWith(needle) || text.includes(` ${needle}`)
}

export const COMBOBOX_PLACEHOLDER = 'Buscar e adicionar'
export const COMBOBOX_EMPTY = 'Nenhum item encontrado'
