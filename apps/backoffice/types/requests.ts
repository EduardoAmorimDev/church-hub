/** invariant: the backend's field names are kept (contract
 * `docs/backend/ibfc-server-solicitacoes.md` §2–§6). */
export type RequestField =
  | 'telefone'
  | 'email'
  | 'profissao'
  | 'endereco'
  | 'dataNascimento'
  | 'estadoCivil'
  | 'diaHorario'

export type RequestKind = 'perfil' | 'gc'

export type WeekDay =
  | 'domingo'
  | 'segunda'
  | 'terca'
  | 'quarta'
  | 'quinta'
  | 'sexta'
  | 'sabado'

export type RequestAddress = {
  rua: string
  numero: string
  complemento: string
  bairro: string
  cidade: string
  estado: string
  pais: string
  cep: string
}

export type MaritalStatus = {
  estado: string
  conjuge: { idPessoa: string; nome: string } | null
}

/** invariant: `hora` is `HH:mm`. */
export type MeetingTime = { diaSemana: WeekDay; hora: string }

/** invariant: `null` is an empty field in `atual` and a removal in `novo`;
 * phones are digits only and birth dates `YYYY-MM-DD`. */
export type RequestChange = {
  /** invariant: set only when the Painel changed the field after the request. */
  alteradoNoPainelEm: string | null
} & (
  | {
      campo: 'telefone' | 'email' | 'profissao' | 'dataNascimento'
      atual: string | null
      novo: string | null
    }
  | {
      campo: 'endereco'
      atual: RequestAddress | null
      novo: RequestAddress | null
    }
  | {
      campo: 'estadoCivil'
      atual: MaritalStatus | null
      novo: MaritalStatus | null
    }
  | { campo: 'diaHorario'; atual: MeetingTime; novo: MeetingTime }
)

export type RequestOutcome = 'aprovada' | 'recusada' | 'parcial'

/** invariant: `motivo` is `null` only when every
 * field was approved. */
export type RequestDecision = {
  resultado: RequestOutcome
  camposAprovados: RequestField[]
  motivo: string | null
  decididaPor: string
  decididaEm: string
}

export type ChangeRequest = {
  idSolicitacao: string
  tipo: RequestKind
  /** invariant: the name of the person or of the GC. */
  titulo: string
  solicitante: { nome: string; propriaPessoa: boolean }
  enviadaEm: string
  alteracoes: RequestChange[]
  /** invariant: `null` while pending. */
  decisao: RequestDecision | null
}

export type ChangeRequestDetail = ChangeRequest & {
  subtitulo: string | null
  origem: 'app'
}

export type RequestsResponse = {
  data: ChangeRequest[]
  total: number
  page: number
}

/** invariant: the home card's contract (`ibfc-server-painel-inicio.md` §7). */
export type RequestsSummary = {
  total: number
  dePerfil: number
  deGc: number
  maisAntigaHaDias: number | null
  aprovaveisEmLote: number
  primeiras: Array<{
    idSolicitacao: string
    tipo: RequestKind
    titulo: string
    campo: string
  }>
}

/** why: the BFF needs `camposRecusados` to demand the
 * reason, and does not pass it on. */
export type DecisionInput = {
  camposAprovados: RequestField[]
  camposRecusados: RequestField[]
  motivo: string | null
}

export type BulkApproval = {
  aprovadas: string[]
  falhas: Array<{ idSolicitacao: string; mensagem: string }>
}
