import { daysBefore } from '~/lib/churchDate'
import type { Gender, MemberStatus } from '~/types/members'
import type { Role } from '~/types/profile'
import type {
  ChangeRequestDetail,
  RequestAddress,
  RequestChange,
  RequestDecision,
  RequestField
} from '~/types/requests'
import type { PersonKind, Visit } from '~/types/visitors'

/** The raw `Pessoa` entity `/core/pessoas` serialises (contract §8). */
export type RawPerson = {
  _id: string
  _nome: string
  _cpf: string
  _dataNascimento: { _valor: string | null }
  _genero: Gender
  _email: string
  _telefone: string
  _endereco: {
    _cep: string
    _rua: string
    _numero: string
    _complemento: string
    _bairro: string
    _cidade: string
    _estado: string
    _pais: string
  }
  _profissao: string
  _escolaridade: string
  _estadoCivil: string
  _status: MemberStatus
  _statusRevisao: string
  _origemCadastro: string
}

export type GrowthGroup = {
  id: string
  nome: string
  idLider: string
  nomeLider: string
  /** invariant: whoever leads besides `idLider`, in training included. */
  outrosLideres: Array<{
    idPessoa: string
    nome: string
    vinculo: 'lider' | 'em_treinamento'
  }>
  rede: string | null
}

export type ReportSituation = 'entregue' | 'pendente' | 'atrasado'

/** invariant: `semanasAtras` counts back from the current week (0). */
export type Report = {
  id: string
  idGrupoCrescimento: string
  semanasAtras: number
  situacao: ReportSituation
  diasAtraso: number
}

export type Nudge = {
  idCobranca: string
  idGrupoCrescimento: string
  idsRelatorios: string[]
  porNome: string
  /** invariant: ISO; its church day decides `cobradoHoje` (contract §3). */
  em: string
}

/** A visitor as the mock stores it; the GC is a reference, `whatsappUrl`
 * is derived when answering (contract §3). */
export type RawVisitor = {
  idPessoa: string
  nome: string
  telefone: string
  email: string | null
  bairro: string | null
  cidade: string | null
  primeiraVisita: string
  origem: 'app' | 'painel'
  novo: boolean
  idGc: string | null
  possivelDuplicataDe: {
    idPessoa: string
    nome: string
    tipo: PersonKind
  } | null
  historico: Visit[]
}

/** invariant: `idAlvo` is the person (`perfil`) or the GC (`gc`) the request
 * changes; it scopes the mentor and never leaves the mock. */
export type RawRequest = ChangeRequestDetail & { idAlvo: string }

/** invariant: `papeis` may hold `lider`, which no settings route shows. */
export type RawPanelUser = {
  idPessoa: string
  nome: string
  email: string
  papeis: Role[]
  carteira: string[]
}

export type RawInvite = {
  idConvite: string
  email: string
  papeis: Role[]
  expiraEm: string
}

/** why: an invite that left the list; its link still has to say why. */
export type ClosedInvite = {
  idConvite: string
  situacao: 'usado' | 'cancelado'
}

export type RawResetLink = {
  token: string
  email: string
  expiraEm: string
  usado: boolean
}

/** invariant: `bloqueadoAte` is set from the last allowed attempt on. */
export type RawLoginFailures = {
  email: string
  erradas: number
  bloqueadoAte: string | null
}

export type MockDb = {
  perfil: { id: string; nome: string; email: string; telefone: string }
  pessoas: RawPerson[]
  gruposCrescimento: GrowthGroup[]
  relatorios: Report[]
  cobrancas: Nudge[]
  visitantes: RawVisitor[]
  solicitacoes: RawRequest[]
  /** invariant: the ids of the GCs a `mentor` session follows. */
  carteiraMentor: string[]
  /** invariant: the first one is `perfil`, whose name and e-mail win. */
  usuarios: RawPanelUser[]
  convites: RawInvite[]
  convitesEncerrados: ClosedInvite[]
  linksDeSenha: RawResetLink[]
  tentativasDeLogin: RawLoginFailures[]
}

const ADMIN_ID = 'pessoa-admin'

export const SEED_PEOPLE = 30
export const SEED_GROUPS = 8
export const SEED_WEEKS = 5
export const SEED_VISITORS = 60
/** invariant: the seed's dates and its `novo` count back from this day
 * (task Unresolved 4: App origin and a first visit in the last 14 days). */
export const SEED_REFERENCE_DAY = '2026-12-15'
export const NEW_VISITOR_DAYS = 14
/** invariant: vis-12 shares this member's phone (criterion 55). */
export const MEMBER_PHONE_VISITOR = 12

const GENDERS: ReadonlyArray<Gender> = ['feminino', 'masculino', 'outro']
const DISTRICTS = ['Bairro Exemplo A', 'Bairro Exemplo B', 'Bairro Exemplo C']

const pad = (value: number) => String(value).padStart(2, '0')

function person(index: number): RawPerson {
  const n = pad(index)
  return {
    _id: `pessoa-${n}`,
    _nome: `Pessoa Exemplo ${n}`,
    _cpf: `000000000${n}`,
    _dataNascimento: { _valor: `1990-01-${n}T00:00:00.000Z` },
    _genero: GENDERS[index % GENDERS.length] ?? 'outro',
    _email: `pessoa${n}@example.test`,
    _telefone: `119000000${n}`,
    _endereco: {
      _cep: '00000-000',
      _rua: 'Rua Exemplo',
      _numero: n,
      _complemento: '',
      _bairro: DISTRICTS[index % DISTRICTS.length] ?? '',
      _cidade: 'Cidade Exemplo',
      _estado: 'SP',
      _pais: 'Brasil'
    },
    _profissao: '',
    _escolaridade: '',
    _estadoCivil: '',
    // invariant: every fifth person is inactive, so 6 of the 30 (criterion 12).
    _status: index % 5 === 0 ? 'inativo' : 'ativo',
    _statusRevisao: 'revisado',
    _origemCadastro: index % 2 === 0 ? 'app' : 'web'
  }
}

function group(index: number): GrowthGroup {
  return {
    id: `gc-${index}`,
    nome: `GC Exemplo ${index}`,
    idLider: `lider-${index}`,
    nomeLider: `Líder Exemplo ${index}`,
    // why: GC Exemplo 1 shows the greeting and "Para" with two leaders.
    outrosLideres:
      index === 1
        ? [
            {
              idPessoa: 'colider-1',
              nome: 'Colíder Exemplo 1',
              vinculo: 'em_treinamento'
            }
          ]
        : [],
    rede: 'Rede Exemplo'
  }
}

type Late = Omit<Report, 'semanasAtras' | 'idGrupoCrescimento'>

// invariant: 5 of 8 delivered this week; gc-5 is 24 days late, gc-1 17 (3x).
const NOT_DELIVERED: Record<string, Record<number, Late>> = {
  'gc-1': {
    0: { id: 'rel-gc-1-w0', situacao: 'atrasado', diasAtraso: 3 },
    1: { id: 'rel-gc-1-w1', situacao: 'atrasado', diasAtraso: 10 },
    2: { id: 'rel-gc-1-w2', situacao: 'atrasado', diasAtraso: 17 }
  },
  'gc-2': { 0: { id: 'rel-gc-2-w0', situacao: 'atrasado', diasAtraso: 1 } },
  'gc-3': { 0: { id: 'rel-gc-3-w0', situacao: 'pendente', diasAtraso: 0 } },
  'gc-4': { 1: { id: 'rel-gc-4-w1', situacao: 'atrasado', diasAtraso: 9 } },
  'gc-5': { 3: { id: 'rel-gc-5-w3', situacao: 'atrasado', diasAtraso: 24 } }
}

function report(groupId: string, weeksBack: number): Report {
  const late: Late = NOT_DELIVERED[groupId]?.[weeksBack] ?? {
    id: `rel-${groupId}-w${weeksBack}`,
    situacao: 'entregue',
    diasAtraso: 0
  }
  return {
    ...late,
    idGrupoCrescimento: groupId,
    semanasAtras: weeksBack
  }
}

const range = (length: number) => Array.from({ length }, (_, i) => i)

// invariant: pairs share a first visit up to vis-30, so the name tie-break
// shows; vis-03 is GC Exemplo 1 on 2026-12-13 (criterion 40).
function firstVisitOffset(index: number): number {
  return index <= 30 ? Math.floor((index + 1) / 2) : 15 + (index - 30) * 2
}

function visitorGroupId(index: number): string | null {
  return index % 10 === 0 ? null : `gc-${((index + 5) % 8) + 1}`
}

function history(
  firstVisit: string,
  origin: RawVisitor['origem'],
  groupId: string | null,
  count: number
): Visit[] {
  const visits: Visit[] = range(count).map(step => {
    const day = daysBefore(firstVisit, -7 * step)
    if (step === 0 && origin === 'app')
      return {
        data: day,
        local: 'app',
        nomeGrupoCrescimento: null,
        registradoPor: null
      }
    if (step === 0 || !groupId)
      return {
        data: day,
        local: 'culto',
        nomeGrupoCrescimento: null,
        registradoPor: 'Secretaria Exemplo'
      }
    const n = groupId.replace('gc-', '')
    return {
      data: day,
      local: 'gc',
      nomeGrupoCrescimento: `GC Exemplo ${n}`,
      registradoPor: `Líder Exemplo ${n}`
    }
  })
  return visits.reverse()
}

function visitor(index: number): RawVisitor {
  const n = pad(index)
  const offset = firstVisitOffset(index)
  const firstVisit = daysBefore(SEED_REFERENCE_DAY, offset)
  const origin = index % 3 === 0 ? 'painel' : 'app'
  const groupId = visitorGroupId(index)
  // invariant: no visit after the reference day.
  const visits = Math.min(1 + (index % 4), Math.floor(offset / 7) + 1)
  return {
    idPessoa: `vis-${n}`,
    nome: `Visitante Exemplo ${n}`,
    telefone:
      index === MEMBER_PHONE_VISITOR ? `119000000${n}` : `119800000${n}`,
    email: index % 6 === 0 ? null : `visitante${n}@example.test`,
    bairro:
      index % 4 === 0 ? null : (DISTRICTS[index % DISTRICTS.length] ?? null),
    cidade: index % 5 === 0 ? null : 'Cidade Exemplo',
    primeiraVisita: firstVisit,
    origem: origin,
    novo: origin === 'app' && offset <= NEW_VISITOR_DAYS,
    idGc: groupId,
    possivelDuplicataDe:
      index === 6
        ? {
            idPessoa: 'vis-05',
            nome: 'Visitante Exemplo 05',
            tipo: 'visitante'
          }
        : index === MEMBER_PHONE_VISITOR
          ? { idPessoa: 'pessoa-12', nome: 'Pessoa Exemplo 12', tipo: 'membro' }
          : null,
    historico: history(firstVisit, origin, groupId, visits)
  }
}

const MINUTE_MS = 60_000
const HOUR_MS = 60 * MINUTE_MS
const DAY_MS = 24 * HOUR_MS

type ProfileField = Exclude<RequestField, 'diaHorario'>

function requestAddress(index: number): RequestAddress {
  return {
    rua: 'Rua Exemplo',
    numero: String(index),
    complemento: '',
    bairro: DISTRICTS[index % DISTRICTS.length] ?? '',
    cidade: 'Cidade Exemplo',
    estado: 'SP',
    pais: 'Brasil',
    cep: '00000-000'
  }
}

function profileChange(campo: ProfileField, index: number): RequestChange {
  const n = pad(index)
  const alteradoNoPainelEm = null
  switch (campo) {
    case 'telefone':
      return {
        campo,
        atual: `119000000${n}`,
        novo: `119700000${n}`,
        alteradoNoPainelEm
      }
    case 'email':
      return {
        campo,
        atual: `pessoa${n}@example.test`,
        novo: `exemplo${n}@example.test`,
        alteradoNoPainelEm
      }
    case 'profissao':
      return {
        campo,
        atual: 'Professora',
        novo: 'Arquiteta',
        alteradoNoPainelEm
      }
    case 'dataNascimento':
      return {
        campo,
        atual: `1990-01-${n}`,
        novo: `1990-02-${n}`,
        alteradoNoPainelEm
      }
    case 'endereco':
      return {
        campo,
        atual: requestAddress(index),
        novo: {
          ...requestAddress(index),
          numero: '1250',
          complemento: 'casa 2'
        },
        alteradoNoPainelEm
      }
    case 'estadoCivil':
      return {
        campo,
        atual: { estado: 'Solteira', conjuge: null },
        novo: {
          estado: 'Casada',
          conjuge: { idPessoa: 'pessoa-30', nome: 'Pessoa Exemplo 30' }
        },
        alteradoNoPainelEm
      }
  }
}

const hourChange: RequestChange = {
  campo: 'diaHorario',
  atual: { diaSemana: 'sabado', hora: '17:00' },
  novo: { diaSemana: 'sabado', hora: '18:00' },
  alteradoNoPainelEm: null
}

const dayChange: RequestChange = {
  campo: 'diaHorario',
  atual: { diaSemana: 'terca', hora: '19:30' },
  novo: { diaSemana: 'quinta', hora: '20:00' },
  alteradoNoPainelEm: null
}

type RequestSeed = {
  index: number
  sentAt: string
  changes: RequestChange[]
  /** invariant: set on a GC request; a profile one is about `index`. */
  groupIndex?: number
  /** invariant: set when someone else asked for the person. */
  askedBy?: number
  decision?: RequestDecision
}

function changeRequest({
  index,
  sentAt,
  changes,
  groupIndex,
  askedBy,
  decision
}: RequestSeed): RawRequest {
  const n = pad(index)
  const requester = `Pessoa Exemplo ${pad(askedBy ?? index)}`
  const common = {
    idSolicitacao: `sol-${n}`,
    enviadaEm: sentAt,
    alteracoes: changes,
    decisao: decision ?? null,
    origem: 'app'
  } as const
  if (groupIndex !== undefined)
    return {
      ...common,
      tipo: 'gc',
      idAlvo: `gc-${groupIndex}`,
      titulo: `GC Exemplo ${groupIndex}`,
      solicitante: { nome: requester, propriaPessoa: false },
      subtitulo: null
    }
  return {
    ...common,
    tipo: 'perfil',
    idAlvo: `pessoa-${n}`,
    titulo: `Pessoa Exemplo ${n}`,
    solicitante: { nome: requester, propriaPessoa: askedBy === undefined },
    subtitulo:
      index % 4 === 0 ? 'Membro' : `Membro · GC Exemplo ${(index % 8) + 1}`
  }
}

// invariant: criterion 62 - 8 of `perfil` and 2 of `gc`; one with three
// fields; only the oldest is past 7 days; one conflict, one empty current
// value, one removal and one spouse.
function pendingRequests(now: number): RawRequest[] {
  const ago = (ms: number) => new Date(now - ms).toISOString()
  const seeds: RequestSeed[] = [
    {
      index: 1,
      sentAt: ago(9 * DAY_MS + HOUR_MS),
      changes: [profileChange('telefone', 1)]
    },
    { index: 2, sentAt: ago(6 * DAY_MS), changes: [hourChange], groupIndex: 1 },
    {
      index: 3,
      sentAt: ago(5 * DAY_MS),
      changes: [
        profileChange('telefone', 3),
        profileChange('dataNascimento', 3),
        profileChange('endereco', 3)
      ]
    },
    {
      index: 4,
      sentAt: ago(4 * DAY_MS),
      changes: [
        {
          ...profileChange('email', 4),
          alteradoNoPainelEm: ago(2 * DAY_MS)
        }
      ]
    },
    {
      index: 5,
      sentAt: ago(3 * DAY_MS),
      changes: [
        {
          campo: 'profissao',
          atual: null,
          novo: 'Professora',
          alteradoNoPainelEm: null
        }
      ]
    },
    {
      index: 6,
      sentAt: ago(2 * DAY_MS),
      changes: [profileChange('estadoCivil', 6)]
    },
    { index: 7, sentAt: ago(DAY_MS), changes: [dayChange], groupIndex: 2 },
    {
      index: 8,
      sentAt: ago(20 * HOUR_MS),
      changes: [profileChange('endereco', 8)]
    },
    {
      index: 9,
      sentAt: ago(5 * HOUR_MS),
      changes: [
        {
          campo: 'profissao',
          atual: 'Professora',
          novo: null,
          alteradoNoPainelEm: null
        }
      ]
    },
    {
      index: 10,
      sentAt: ago(2 * HOUR_MS),
      changes: [profileChange('telefone', 10)],
      askedBy: 20
    }
  ]
  return seeds.map(changeRequest)
}

const DECIDED_FIELDS: ReadonlyArray<ProfileField> = [
  'telefone',
  'email',
  'profissao',
  'endereco',
  'dataNascimento',
  'estadoCivil'
]

/** invariant: gc-5 is outside `MENTOR_GROUPS` (criterion 62). */
const DECIDED_GROUPS: Readonly<Record<number, number>> = {
  13: 1,
  17: 3,
  21: 5,
  25: 2
}
const MENTOR_GROUPS = ['gc-1', 'gc-2', 'gc-3']
const SEED_REASON = 'O dado informado não existe'

// invariant: sol-11 to sol-27, newest decision first; sol-12 is approved in
// part and every fifth one is refused.
function decidedRequest(index: number, now: number): RawRequest {
  const position = index - 11
  const decidedAt = now - 10 * MINUTE_MS - position * 18 * HOUR_MS
  const groupIndex = DECIDED_GROUPS[index]
  const field = DECIDED_FIELDS[position % DECIDED_FIELDS.length] ?? 'telefone'
  const partial = index === 12
  const changes =
    groupIndex !== undefined
      ? [hourChange]
      : partial
        ? [profileChange('telefone', index), profileChange('email', index)]
        : [profileChange(field, index)]
  const refused = index % 5 === 0
  const approved = refused ? [] : partial ? changes.slice(0, 1) : changes
  return changeRequest({
    index,
    groupIndex,
    changes,
    sentAt: new Date(decidedAt - 2 * DAY_MS).toISOString(),
    decision: {
      resultado: refused ? 'recusada' : partial ? 'parcial' : 'aprovada',
      camposAprovados: approved.map(({ campo }) => campo),
      motivo: refused || partial ? SEED_REASON : null,
      decididaPor: 'Admin Exemplo',
      decididaEm: new Date(decidedAt).toISOString()
    }
  })
}

/** invariant: this user's carteira is `carteiraMentor`, so an edit in the
 * settings changes what the mentor session sees on the home. */
export const MENTOR_USER_ID = 'usuario-mentor'
export const INVITE_DAYS = 7

const panelUser = (
  key: string,
  nome: string,
  papeis: Role[],
  carteira: string[] = []
): RawPanelUser => ({
  idPessoa: `usuario-${key}`,
  nome,
  email: `${key}@example.test`,
  papeis,
  carteira
})

function panelUsers(): RawPanelUser[] {
  return [
    { ...panelUser('admin', 'Admin Exemplo', ['admin']), idPessoa: ADMIN_ID },
    panelUser('admin-lider', 'Bruna Exemplo', ['admin', 'lider']),
    panelUser('mentor', 'Mentor Exemplo', ['mentor']),
    panelUser('mentor-lider', 'Nova Mentora Exemplo', ['mentor', 'lider']),
    panelUser('secretaria', 'Secretaria Exemplo', ['secretaria']),
    panelUser(
      'secretaria-mentor',
      'Secretária Mentora Exemplo',
      ['secretaria', 'mentor'],
      ['gc-4']
    )
  ]
}

function invites(now: number): RawInvite[] {
  const invite = (key: string, papeis: Role[], days: number): RawInvite => ({
    idConvite: `convite-${key}`,
    email: `convite-${key}@example.test`,
    papeis,
    expiraEm: new Date(now + days * DAY_MS).toISOString()
  })
  return [
    invite('expirado', ['mentor'], -2),
    invite('pendente', ['secretaria'], 5)
  ]
}

/** invariant: `senha-valida` does not expire while the mock runs. */
function resetLinks(now: number): RawResetLink[] {
  const link = (key: string, days: number, usado = false): RawResetLink => ({
    token: `senha-${key}`,
    email: `senha-${key}@example.test`,
    expiraEm: new Date(now + days * DAY_MS).toISOString(),
    usado
  })
  return [link('valida', 365), link('expirada', -1), link('usada', 1, true)]
}

export const SEED_DECIDED_REQUESTS = 17

/** A fresh copy of the synthetic seed; the mock keeps it in memory only. */
export function createSeed(): MockDb {
  // why: whole minutes, so two seeds created in a row are equal.
  const now = Math.floor(Date.now() / MINUTE_MS) * MINUTE_MS
  const groups = range(SEED_GROUPS).map(i => group(i + 1))
  return {
    perfil: {
      id: ADMIN_ID,
      nome: 'Admin Exemplo',
      email: 'admin@example.test',
      telefone: '11900000000'
    },
    pessoas: range(SEED_PEOPLE).map(i => person(i + 1)),
    gruposCrescimento: groups,
    relatorios: groups.flatMap(({ id }) =>
      range(SEED_WEEKS).map(weeksBack => report(id, weeksBack))
    ),
    cobrancas: [],
    visitantes: range(SEED_VISITORS).map(i => visitor(i + 1)),
    solicitacoes: [
      ...pendingRequests(now),
      ...range(SEED_DECIDED_REQUESTS).map(i => decidedRequest(i + 11, now))
    ],
    carteiraMentor: [...MENTOR_GROUPS],
    usuarios: panelUsers(),
    convites: invites(now),
    convitesEncerrados: [
      { idConvite: 'convite-usado', situacao: 'usado' },
      { idConvite: 'convite-cancelado', situacao: 'cancelado' }
    ],
    linksDeSenha: resetLinks(now),
    tentativasDeLogin: []
  }
}
