/** invariant: the backend's field names are kept (contract
 * `docs/backend/ibfc-server-visitantes.md` §2–§6); dates are `YYYY-MM-DD`. */
export type VisitorGroup = {
  id: string
  nome: string
  rede: string | null
}

export type VisitorItem = {
  idPessoa: string
  nome: string
  /** invariant: digits only, with the area code. */
  telefone: string
  primeiraVisita: string
  grupoCrescimento: VisitorGroup | null
  possivelDuplicata: boolean
}

export type VisitorsResponse = {
  data: VisitorItem[]
  total: number
  page: number
}

export type PersonKind = 'visitante' | 'membro'

export type VisitPlace = 'gc' | 'culto' | 'app'

export type Visit = {
  data: string
  local: VisitPlace
  nomeGrupoCrescimento: string | null
  registradoPor: string | null
}

export type VisitorDetail = {
  idPessoa: string
  nome: string
  telefone: string
  email: string | null
  bairro: string | null
  cidade: string | null
  primeiraVisita: string
  totalVisitas: number
  origem: 'app' | 'painel'
  novo: boolean
  whatsappUrl: string | null
  grupoCrescimento: VisitorGroup | null
  possivelDuplicataDe: {
    idPessoa: string
    nome: string
    tipo: PersonKind
  } | null
  historico: Visit[]
}

export type VisitorDuplicate = {
  idPessoa: string
  nome: string
  tipo: PersonKind
  campo: 'telefone' | 'email'
  nomeGrupoCrescimento: string | null
  primeiraVisita: string | null
}

export type VisitorInput = {
  nome: string
  telefone: string
  email: string | null
  bairro: string | null
  primeiraVisita: string
  idGc: string | null
  aceitarDuplicata: boolean
}

/** The `409 PossivelDuplicataException` body (contract §5). */
export type DuplicateConflict = {
  error: string
  message: string
  duplicata: VisitorDuplicate
}
