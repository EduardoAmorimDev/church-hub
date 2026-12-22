'use client'

import { useId, useRef, useState } from 'react'
import { Button } from '@church/ui/atoms/Button'
import { Checkbox } from '@church/ui/atoms/Checkbox'
import { Typography } from '@church/ui/atoms/Typography'
import { SearchField } from '@church/ui/molecules/SearchField'
import type { VisitorGroup } from '~/types/visitors'
import { matches } from '../accessRows'

const shortName = (name: string) => name.replace(/^GC\s+/i, '')

/** invariant: criterion 44; a GC the list does not know has no name to show
 * and still counts. */
export function walletSummary(
  groups: ReadonlyArray<VisitorGroup>,
  selected: ReadonlyArray<string>
): string {
  if (selected.length === 0) return 'Nenhum GC na carteira.'
  const names = groups
    .filter(({ id }) => selected.includes(id))
    .map(({ nome }) => shortName(nome))
  const count = selected.length === 1 ? '1 GC' : `${selected.length} GCs`
  return names.length > 0
    ? `${count} na carteira: ${names.join(', ')}.`
    : `${count} na carteira.`
}

type Props = {
  groups: ReadonlyArray<VisitorGroup>
  value: ReadonlyArray<string>
  onChange: (groupIds: string[]) => void
  disabled?: boolean
}

export function WalletFields({ groups, value, onChange, disabled }: Props) {
  const titleId = useId()
  const hintId = useId()
  const [search, setSearch] = useState('')
  const rootRef = useRef<HTMLDivElement>(null)
  // invariant: the GCs of the carteira as it opened come first; checking one
  // never moves it under the pointer (criterion 43).
  const [first] = useState(() => new Set(value))
  const ordered = [...groups].sort(
    (a, b) =>
      Number(first.has(b.id)) - Number(first.has(a.id)) ||
      a.nome.localeCompare(b.nome, 'pt-BR')
  )
  const shown = ordered.filter(({ nome }) => matches(search, nome))

  const toggle = (id: string, checked: boolean) =>
    onChange(checked ? [...value, id] : value.filter(item => item !== id))

  return (
    <div
      aria-describedby={hintId}
      aria-labelledby={titleId}
      className="flex flex-col gap-2 focus-visible:outline-none"
      ref={rootRef}
      role="group"
      tabIndex={-1}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-col gap-1">
          <Typography
            as="h4"
            className="text-primary m-0"
            id={titleId}
            variant="f3l"
          >
            Carteira de GCs (Opcional)
          </Typography>
          <Typography className="text-secondary m-0" id={hintId} variant="p2l">
            Um GC pode ter mais de um mentor.
          </Typography>
        </div>
        {value.length > 0 && (
          <Button
            color="neutral"
            disabled={disabled}
            onClick={() => {
              // why: the button leaves with the last mark, and the focus with it.
              rootRef.current?.focus()
              onChange([])
            }}
            size="small"
            type="button"
            variant="ghost"
          >
            Limpar
          </Button>
        )}
      </div>
      <SearchField
        aria-label="Buscar GC"
        onChange={event => setSearch(event.target.value)}
        onKeyDown={event => {
          // why: Enter here filters; it must not save the access.
          if (event.key === 'Enter') event.preventDefault()
        }}
        placeholder="Buscar"
        size="small"
        value={search}
      />
      {shown.map(({ id, nome }) => (
        <Checkbox
          checked={value.includes(id)}
          disabled={disabled}
          key={id}
          label={nome}
          onCheckedChange={checked => toggle(id, checked)}
        />
      ))}
      {shown.length === 0 && (
        <Typography className="text-secondary m-0" role="status" variant="p2l">
          Nenhum GC encontrado.
        </Typography>
      )}
      <Typography className="text-secondary m-0" variant="p2">
        {walletSummary(ordered, value)}
      </Typography>
    </div>
  )
}
