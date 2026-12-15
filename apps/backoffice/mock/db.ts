import { daysBefore } from '~/lib/churchDate'
import type { Gender, MemberStatus } from '~/types/members'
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
  rede: string | null
}

export type ReportSituation = 'entregue' | 'pendente' | 'atrasado'

/** invariant: `semanasAtras` counts back from the current week (0). */
export type Report = {
  id: string | null
  idGrupoCrescimento: string
  semanasAtras: number
  situacao: ReportSituation
  diasAtraso: number
}

export type Nudge = { idCobranca: string; idRelatorio: string }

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

export type MockDb = {
  perfil: { id: string; nome: string; email: string; telefone: string }
  pessoas: RawPerson[]
  gruposCrescimento: GrowthGroup[]
  relatorios: Report[]
  cobrancas: Nudge[]
  visitantes: RawVisitor[]
}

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
    rede: 'Rede Exemplo'
  }
}

type Late = Omit<Report, 'semanasAtras' | 'idGrupoCrescimento'>

// invariant: yields 5 of 8 delivered this week and the late groups of
// criterion 19: gc-5 (24 days, no report), gc-1 (17, 3 reports), gc-4, gc-2.
const NOT_DELIVERED: Record<string, Record<number, Late>> = {
  'gc-1': {
    0: { id: 'rel-gc-1-w0', situacao: 'atrasado', diasAtraso: 3 },
    1: { id: 'rel-gc-1-w1', situacao: 'atrasado', diasAtraso: 10 },
    2: { id: 'rel-gc-1-w2', situacao: 'atrasado', diasAtraso: 17 }
  },
  'gc-2': { 0: { id: 'rel-gc-2-w0', situacao: 'atrasado', diasAtraso: 1 } },
  'gc-3': { 0: { id: 'rel-gc-3-w0', situacao: 'pendente', diasAtraso: 0 } },
  'gc-4': { 1: { id: 'rel-gc-4-w1', situacao: 'atrasado', diasAtraso: 9 } },
  'gc-5': { 3: { id: null, situacao: 'atrasado', diasAtraso: 24 } }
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

/** A fresh copy of the synthetic seed; the mock keeps it in memory only. */
export function createSeed(): MockDb {
  const groups = range(SEED_GROUPS).map(i => group(i + 1))
  return {
    perfil: {
      id: 'pessoa-admin',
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
    visitantes: range(SEED_VISITORS).map(i => visitor(i + 1))
  }
}
