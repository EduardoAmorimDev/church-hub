'use client'

import { useEffect, useState } from 'react'
import type { Control } from 'react-hook-form'
import { TextField } from '@church/ui/molecules/TextField'
import { DateField } from '@church/ui/organisms/DateField'
import { Select, type SelectOption } from '@church/ui/organisms/Select'
import type { VisitorFormValues } from '~/lib/visitorSchema'
import { groupsService } from '~/services/groups'
import type { VisitorGroup } from '~/types/visitors'

// invariant: the Select's "Sem GC" option; the schema reads it as no GC.
export const NO_GROUP = ''

/** invariant: "Sem GC" first, then each group with its network as the
 * option's description (criterion 33). */
export function groupOptions(
  groups: ReadonlyArray<VisitorGroup>,
  current: VisitorGroup | null = null
) {
  // why: a GC no longer active is not in `groups`, and the field would read
  // "Sem GC" for a visitor who has one.
  const listed =
    current && !groups.some(({ id }) => id === current.id)
      ? [current, ...groups]
      : groups
  return [
    { value: NO_GROUP, label: 'Sem GC' },
    ...listed.map(
      (group): SelectOption => ({
        value: group.id,
        label: group.nome,
        description: group.rede ?? undefined
      })
    )
  ]
}

type Props = {
  control: Control<VisitorFormValues>
  /** invariant: the GC saved in the visitor being edited. */
  currentGroup?: VisitorGroup | null
  /** why: the edit must know the active GCs to refuse one that closed. */
  onGroupsLoad?: (groups: VisitorGroup[]) => void
  /** why: the edit drawer splits the fields into "Contato" and "Visita"
   * (criterion 46); the add modal lists them in one column. */
  grouped?: boolean
  onPhoneBlur?: () => void
  onEmailBlur?: () => void
}

const GROUP_CLASS = 'm-0 flex min-w-0 flex-col gap-4 border-0 p-0'
const LEGEND_CLASS = 'mb-2 p-0 text-size-75 font-semibold text-primary'

/** The visitor's six fields, shared by the add modal and the edit drawer
 * (criteria 30 and 47); the GC options come from `/api/groups`. */
export function VisitorFields({
  control,
  currentGroup,
  grouped = false,
  onGroupsLoad,
  onPhoneBlur,
  onEmailBlur
}: Props) {
  const [groups, setGroups] = useState<VisitorGroup[]>([])

  useEffect(() => {
    let active = true
    void groupsService
      .list()
      .then(list => {
        if (!active) return
        setGroups(list)
        onGroupsLoad?.(list)
      })
      // why: the HTTP layer already toasted; the select keeps only "Sem GC".
      .catch(() => {})
    return () => {
      active = false
    }
  }, [onGroupsLoad])

  const contact = (
    <>
      <TextField
        autoComplete="off"
        control={control}
        label="Nome"
        name="nome"
        placeholder="Nome e sobrenome"
      />
      <TextField
        autoComplete="off"
        control={control}
        inputMode="tel"
        label="Telefone"
        name="telefone"
        placeholder="(51) 99999-9999"
        slotProps={{ wrapper: { onBlur: onPhoneBlur } }}
        type="tel"
      />
      <TextField
        autoComplete="off"
        control={control}
        label="E-mail"
        name="email"
        optional
        placeholder="nome@email.com"
        slotProps={{ wrapper: { onBlur: onEmailBlur } }}
        type="email"
      />
      <TextField
        autoComplete="off"
        control={control}
        label="Bairro"
        name="bairro"
        optional
        placeholder="Ex.: Centro"
      />
    </>
  )
  const visit = (
    <>
      <DateField
        control={control}
        label="Primeira visita"
        name="primeiraVisita"
      />
      <Select
        control={control}
        label="GC"
        name="idGc"
        optional
        options={groupOptions(groups, currentGroup)}
        placeholder="Sem GC"
        size="medium"
      />
    </>
  )

  if (!grouped) {
    return (
      <div className="flex flex-col gap-4">
        {contact}
        {visit}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <fieldset className={GROUP_CLASS}>
        <legend className={LEGEND_CLASS}>Contato</legend>
        {contact}
      </fieldset>
      <fieldset className={GROUP_CLASS}>
        <legend className={LEGEND_CLASS}>Visita</legend>
        {visit}
      </fieldset>
    </div>
  )
}
