import type { Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { churchToday } from '~/lib/churchDate'
import type { VisitorInput } from '~/types/visitors'

/** invariant: the contract §5 messages, so the form and the backend's 400
 * read the same (`docs/backend/ibfc-server-visitantes.md`). */
export const VISITOR_ERRORS = {
  name: 'Informe o nome.',
  phone: 'Informe DDD e número.',
  firstVisit: 'Informe a data da primeira visita.',
  invalidDate: 'Data inválida.',
  future: 'A primeira visita não pode ser no futuro.',
  closedGroup: 'GC inexistente ou inativo'
} as const

const digitsOf = (value: string) => value.replace(/\D/g, '')

const textOrNull = (value: string | null) => {
  const text = (value ?? '').trim()
  return text === '' ? null : text
}

/** The visitor form's fields as the backend takes them (contract §5),
 * without `aceitarDuplicata`, which the form decides on its own. */
export type VisitorFields = Omit<VisitorInput, 'aceitarDuplicata'>

/**
 * The add and edit forms' schema. `today` is the church's calendar day
 * (`YYYY-MM-DD`, `churchToday`): a first visit after it is in the future.
 */
export function visitorSchema(
  today: string,
  closedGroupId: string | null = null
) {
  return z.object({
    nome: z.string().trim().min(1, VISITOR_ERRORS.name),
    // invariant: a mobile or landline number with its area code, as digits.
    telefone: z
      .string()
      .transform(digitsOf)
      .refine(
        digits => digits.length === 10 || digits.length === 11,
        VISITOR_ERRORS.phone
      ),
    // why: nullable on input only so the parsed fields stay assignable to
    // the form values, which react-hook-form's typed `Control` requires.
    email: z.string().nullable().transform(textOrNull),
    bairro: z.string().nullable().transform(textOrNull),
    // why: the DateField reports `null` when empty, so the field accepts it
    // and turns it into the "required" message.
    primeiraVisita: z
      .string()
      .nullable()
      .transform((value, ctx) => {
        if (value === null || value === '') {
          ctx.addIssue({ code: 'custom', message: VISITOR_ERRORS.firstVisit })
          return z.NEVER
        }
        // invariant: the DateField hands over refused text as typed.
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
          ctx.addIssue({ code: 'custom', message: VISITOR_ERRORS.invalidDate })
          return z.NEVER
        }
        if (value > today) {
          ctx.addIssue({ code: 'custom', message: VISITOR_ERRORS.future })
          return z.NEVER
        }
        return value
      }),
    // invariant: the Select's "Sem GC" option is the empty value.
    idGc: z
      .string()
      .nullable()
      .transform(value => (value ? value : null))
      .refine(
        value => value === null || value !== closedGroupId,
        VISITOR_ERRORS.closedGroup
      )
  }) satisfies z.ZodType<VisitorFields, VisitorFormValuesShape>
}

type VisitorFormValuesShape = {
  nome: string
  telefone: string
  email: string | null
  bairro: string | null
  primeiraVisita: string | null
  idGc: string | null
}

export type VisitorFormValues = z.input<ReturnType<typeof visitorSchema>>

/** invariant: "today" is read at each validation, so a form left open past
 * midnight still judges the future against the church's current day. */
export const visitorResolverFor =
  (
    closedGroupId: string | null
  ): Resolver<VisitorFormValues, unknown, VisitorFields> =>
  (values, context, options) =>
    zodResolver(visitorSchema(churchToday(new Date()), closedGroupId))(
      values,
      context,
      options
    )

export const visitorResolver = visitorResolverFor(null)

/** The empty add form; Primeira visita opens on the church's today
 * (criterion 32). */
export function emptyVisitorForm(now: Date): VisitorFormValues {
  return {
    nome: '',
    telefone: '',
    email: '',
    bairro: '',
    primeiraVisita: churchToday(now),
    idGc: null
  }
}
