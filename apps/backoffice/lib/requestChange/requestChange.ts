import { formatIsoDate, formatMobilePhone } from '~/lib/format'
import type {
  MaritalStatus,
  MeetingTime,
  RequestAddress,
  RequestChange,
  WeekDay
} from '~/types/requests'

/** invariant: `changed` is what gets the highlight. */
export type ChangeSegment = { text: string; changed: boolean }

/** invariant: a part is compared with the part of the same `name`; `before`
 * is the punctuation in front of it, and `joins` highlights it as one
 * stretch with the part before when both changed. */
type Part = { name: string; text: string; before: string; joins?: boolean }

const WEEK_DAY: Record<WeekDay, string> = {
  domingo: 'Domingo',
  segunda: 'Segunda',
  terca: 'Terça',
  quarta: 'Quarta',
  quinta: 'Quinta',
  sexta: 'Sexta',
  sabado: 'Sábado'
}

const whole = (text: string): Part[] => [{ name: 'whole', text, before: '' }]

function phoneParts(phone: string): Part[] {
  const text = formatMobilePhone(phone)
  const match = /^\((\d{2})\) (\d+)-(\d{4})$/.exec(text)
  if (!match) return whole(text)
  const [, area = '', prefix = '', suffix = ''] = match
  return [
    { name: 'area', text: area, before: '(' },
    { name: 'prefix', text: prefix, before: ') ' },
    { name: 'suffix', text: suffix, before: '-', joins: true }
  ]
}

function emailParts(email: string): Part[] {
  const at = email.lastIndexOf('@')
  if (at < 0) return whole(email)
  return [
    { name: 'local', text: email.slice(0, at), before: '' },
    { name: 'domain', text: email.slice(at + 1), before: '@' }
  ]
}

function dateParts(date: string): Part[] {
  const text = formatIsoDate(date)
  const [day, month, year, ...rest] = text.split('/')
  if (!day || !month || !year || rest.length > 0) return whole(text)
  return [
    { name: 'day', text: day, before: '' },
    { name: 'month', text: month, before: '/' },
    { name: 'year', text: year, before: '/' }
  ]
}

// why: criterion 16's text omits these three; one that changed closes both
// sides, so nobody approves what they cannot see (Unresolved 26).
const HIDDEN_ADDRESS_PARTS = [
  { name: 'cep', prefix: 'CEP ' },
  { name: 'estado', prefix: '' },
  { name: 'pais', prefix: '' }
] as const

function changedHiddenParts(
  address: RequestAddress,
  other: RequestAddress | null
): Part[] {
  return HIDDEN_ADDRESS_PARTS.filter(
    ({ name }) =>
      address[name].trim() !== '' &&
      address[name].trim() !== (other?.[name].trim() ?? '')
  ).map(({ name, prefix }) => ({
    name,
    text: prefix + address[name],
    before: ' · '
  }))
}

function addressParts(
  address: RequestAddress,
  other: RequestAddress | null
): Part[] {
  const parts: Part[] = [
    { name: 'street', text: address.rua, before: '' },
    { name: 'number', text: address.numero, before: ', ' },
    { name: 'extra', text: address.complemento, before: ', ', joins: true },
    { name: 'district', text: address.bairro, before: ' · ' },
    { name: 'city', text: address.cidade, before: ' · ' },
    ...changedHiddenParts(address, other)
  ]
  return parts
    .filter(part => part.text.trim() !== '')
    .map((part, index) => (index === 0 ? { ...part, before: '' } : part))
}

function maritalParts({ estado, conjuge }: MaritalStatus): Part[] {
  const status: Part = { name: 'status', text: estado, before: '' }
  if (!conjuge) return [status]
  return [status, { name: 'spouse', text: conjuge.nome, before: ' · com ' }]
}

/** invariant: `19:30` → `19h30`, `17:00` → `17h`; anything else is shown as given. */
export function formatHour(hour: string): string {
  const match = /^(\d{2}):(\d{2})$/.exec(hour)
  if (!match) return hour
  return `${Number(match[1])}h${match[2] === '00' ? '' : match[2]}`
}

const meetingParts = ({ diaSemana, hora }: MeetingTime): Part[] => [
  { name: 'day', text: WEEK_DAY[diaSemana], before: '' },
  { name: 'hour', text: formatHour(hora), before: ', ' }
]

const TEXT_PARTS = {
  telefone: phoneParts,
  email: emailParts,
  profissao: whole,
  dataNascimento: dateParts
} as const

type Side = 'atual' | 'novo'

function partsOf(change: RequestChange, side: Side): Part[] {
  switch (change.campo) {
    case 'endereco': {
      const address = change[side]
      const other = change[side === 'atual' ? 'novo' : 'atual']
      return address ? addressParts(address, other) : []
    }
    case 'estadoCivil': {
      const status = change[side]
      return status ? maritalParts(status) : []
    }
    case 'diaHorario':
      return meetingParts(change[side])
    default: {
      const text = change[side]
      return text ? TEXT_PARTS[change.campo](text) : []
    }
  }
}

const join = (parts: Part[]) =>
  parts.map(({ before, text }) => before + text).join('')

/** invariant: `null` when the field is empty. */
export function currentText(change: RequestChange): string | null {
  return join(partsOf(change, 'atual')) || null
}

/** invariant: `null` when the request removes the value. */
export function nextText(change: RequestChange): string | null {
  return join(partsOf(change, 'novo')) || null
}

/** invariant: criteria 16 and 17 - the texts joined are `nextText`, with no
 * equal part the whole value is one stretch, and a removal is `null`. */
export function nextSegments(change: RequestChange): ChangeSegment[] | null {
  const parts = partsOf(change, 'novo')
  if (parts.length === 0) return null
  const current = new Map(
    partsOf(change, 'atual').map(({ name, text }) => [name, text])
  )
  const changed = parts.map(({ name, text }) => current.get(name) !== text)
  if (changed.every(Boolean)) return [{ text: join(parts), changed: true }]

  const segments: ChangeSegment[] = []
  const push = (text: string, isChanged: boolean) => {
    const last = segments.at(-1)
    if (text === '') return
    if (last && last.changed === isChanged) last.text += text
    else segments.push({ text, changed: isChanged })
  }
  for (const [index, part] of parts.entries()) {
    const isChanged = changed[index] === true
    const joined = part.joins === true && isChanged && changed[index - 1]
    push(part.before, joined === true)
    push(part.text, isChanged)
  }
  return segments
}
