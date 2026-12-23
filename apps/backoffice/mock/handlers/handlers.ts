import { randomUUID } from 'node:crypto'
import { churchToday, daysBefore } from '~/lib/churchDate'
import { weekStarts } from '~/lib/lateGroups'
import { ageInDays, fieldLabel, firstName } from '~/lib/requestText'
import { rolesFromToken } from '~/lib/server/role'
import type { Gender, MemberItem } from '~/types/members'
import type { Role } from '~/types/profile'
import type {
  BulkApproval,
  ChangeRequest,
  ChangeRequestDetail,
  RequestChange,
  RequestsSummary,
  WeekDay
} from '~/types/requests'
import type {
  VisitorDetail,
  VisitorDuplicate,
  VisitorGroup,
  VisitorItem
} from '~/types/visitors'
import { INVITE_DAYS, MENTOR_USER_ID } from '../db'
import type {
  ClosedInvite,
  GrowthGroup,
  MockDb,
  Nudge,
  RawInvite,
  RawPanelUser,
  RawPerson,
  RawRequest,
  RawResetLink,
  RawVisitor,
  Report
} from '../db'

export type MockRequest = {
  method: string
  path: string
  query: Record<string, string | undefined>
  /** invariant: header names are lower case, as Node delivers them. */
  headers: Record<string, string | undefined>
  body: unknown
}

/** `body` is sent as JSON, `text` as is; neither means an empty body. */
export type MockResponse = {
  status: number
  body?: unknown
  text?: string
  headers?: Record<string, string>
}

type Params = Record<string, string>
type Handler = (db: MockDb, req: MockRequest, params: Params) => MockResponse
type Route = {
  method: string
  pattern: string
  authenticated: boolean
  handler: Handler
}

const ACCESS_TTL_MS = 15 * 60_000
const DAY_MS = 86_400_000
const GENDERS: ReadonlyArray<Gender> = ['masculino', 'feminino', 'outro']
const UNEXPECTED_MESSAGE = 'Algo deu errado. Tente novamente em instântes.'
const CSV_HEADER = 'nome,email,telefone,bairro,status,origem'

const ok = (data: unknown, status = 200): MockResponse => ({
  status,
  body: { data }
})
const noContent = (): MockResponse => ({ status: 204 })
const businessError = (
  status: number,
  error: string,
  message: string
): MockResponse => ({ status, body: { error, message } })
const unexpected = () => businessError(500, 'Error', UNEXPECTED_MESSAGE)

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const filled = (value: unknown): value is string =>
  typeof value === 'string' && value.trim() !== ''
const text = (value: unknown): string =>
  typeof value === 'string' ? value : ''

const PANEL_ROLES: ReadonlyArray<Role> = ['admin', 'mentor', 'secretaria']
/** why: the mock keeps no password, so this one is the only wrong answer. */
export const WRONG_MOCK_PASSWORD = 'errada'
const MAX_ATTEMPTS = 5
const BLOCK_MS = 15 * 60_000
const RESET_LINK_MS = 60 * 60_000

const base64url = (value: object) =>
  Buffer.from(JSON.stringify(value)).toString('base64url')

// invariant: any other e-mail signs in as admin (criterion 63).
const ROLES_BY_EMAIL: ReadonlyMap<string, Role[]> = new Map<string, Role[]>([
  ['secretaria@example.test', ['secretaria']],
  ['mentor@example.test', ['mentor']],
  ['secretaria-mentor@example.test', ['secretaria', 'mentor']]
])

/** invariant: the roles travel in the refresh token, so two sessions on the
 * same mock keep their own. */
function rolesOfRefresh(token: string): Role[] {
  const held = /^mock-refresh-([a-z+]+)-/.exec(token)?.[1]?.split('+') ?? []
  const roles = held.flatMap(name => PANEL_ROLES.filter(role => role === name))
  return roles.length > 0 ? roles : ['admin']
}

// why: the BFF only decodes the payload for `roles` (app/api/profile); the
// mock never verifies a signature, so a fixed one is enough.
function issueSession(db: MockDb, roles: Role[]): MockResponse {
  const expiresAt = Date.now() + ACCESS_TTL_MS
  const accessToken = [
    base64url({ alg: 'none', typ: 'JWT' }),
    base64url({
      sub: db.perfil.id,
      idCredencial: 'credencial-admin',
      roles,
      exp: Math.floor(expiresAt / 1000),
      jti: randomUUID()
    }),
    'mock-signature'
  ].join('.')
  return ok({
    accessToken,
    accessTokenExpiraEm: new Date(expiresAt).toISOString(),
    refreshToken: `mock-refresh-${roles.join('+')}-${randomUUID()}`
  })
}

const emailOf = (value: unknown) => text(value).trim().toLowerCase()

const forgetFailures = (db: MockDb, email: string) => {
  db.tentativasDeLogin = db.tentativasDeLogin.filter(
    item => item.email !== email
  )
}

const blocked = (bloqueadoAte: string): MockResponse => ({
  status: 423,
  body: {
    error: 'CredencialBloqueadaException',
    message: 'Acesso bloqueado temporariamente.',
    bloqueadoAte
  }
})

/** invariant: counts by e-mail, with or without an account (contract §1). */
function wrongPassword(db: MockDb, email: string): MockResponse {
  const erradas =
    (db.tentativasDeLogin.find(item => item.email === email)?.erradas ?? 0) + 1
  const bloqueadoAte =
    erradas >= MAX_ATTEMPTS
      ? new Date(Date.now() + BLOCK_MS).toISOString()
      : null
  forgetFailures(db, email)
  db.tentativasDeLogin.push({ email, erradas, bloqueadoAte })
  return bloqueadoAte
    ? blocked(bloqueadoAte)
    : {
        status: 401,
        body: {
          error: 'CredencialInvalidaException',
          message: 'E-mail ou senha inválidos.',
          tentativasRestantes: MAX_ATTEMPTS - erradas
        }
      }
}

function login(db: MockDb, req: MockRequest): MockResponse {
  const body = isRecord(req.body) ? req.body : {}
  if (!filled(body.email) || !filled(body.senha)) {
    return businessError(
      401,
      'CredencialInvalidaException',
      'E-mail ou senha inválidos.'
    )
  }
  const email = emailOf(body.email)
  const until = db.tentativasDeLogin.find(
    item => item.email === email
  )?.bloqueadoAte
  if (until && Date.parse(until) > Date.now()) return blocked(until)
  // invariant: a block that ended starts the count again.
  if (until) forgetFailures(db, email)
  if (body.senha === WRONG_MOCK_PASSWORD) return wrongPassword(db, email)
  forgetFailures(db, email)
  return issueSession(db, ROLES_BY_EMAIL.get(email) ?? ['admin'])
}

function refresh(db: MockDb, req: MockRequest): MockResponse {
  const body = isRecord(req.body) ? req.body : {}
  if (!filled(body.refreshToken)) {
    return businessError(
      401,
      'SessaoInvalidaException',
      'Refresh token não informado'
    )
  }
  return issueSession(db, rolesOfRefresh(body.refreshToken))
}

function memberItem(person: RawPerson): MemberItem {
  return {
    id: person._id,
    nome: person._nome,
    email: person._email || null,
    telefone: person._telefone,
    bairro: person._endereco._bairro || null,
    status: person._status,
    origemCadastro: person._origemCadastro
  }
}

function filteredMembers(db: MockDb, req: MockRequest): MemberItem[] {
  const { status } = req.query
  return db.pessoas
    .filter(
      person =>
        (status !== 'ativo' && status !== 'inativo') ||
        person._status === status
    )
    .map(memberItem)
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
}

function positiveInt(value: string | undefined, fallback: number): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

function listMembers(db: MockDb, req: MockRequest): MockResponse {
  const members = filteredMembers(db, req)
  const page = positiveInt(req.query.page, 1)
  const limit = positiveInt(req.query.limit, 20)
  return {
    status: 200,
    body: { data: members.slice((page - 1) * limit, page * limit) },
    headers: {
      'pagination-total': String(members.length),
      'pagination-page': String(page)
    }
  }
}

const csvCell = (value: string | null) =>
  value && /[",\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value

function exportMembers(db: MockDb, req: MockRequest): MockResponse {
  const rows = filteredMembers(db, req).map(member =>
    [
      member.nome,
      member.email,
      member.telefone,
      member.bairro,
      member.status,
      member.origemCadastro
    ]
      .map(value => csvCell(value) ?? '')
      .join(',')
  )
  return {
    status: 200,
    text: [CSV_HEADER, ...rows].join('\n'),
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="membros.csv"'
    }
  }
}

const findPerson = (db: MockDb, id: string | undefined) =>
  db.pessoas.find(person => person._id === id)

function deactivateMember(
  db: MockDb,
  _req: MockRequest,
  params: Params
): MockResponse {
  const person = findPerson(db, params.id)
  if (!person) return noContent()
  person._status = 'inativo'
  return ok({ idPessoa: person._id })
}

/** invariant: only `yyyy/MM/dd` is a date; anything else is stored as null (§8). */
function fromInputDate(value: unknown): string | null {
  const match = /^(\d{4})\/(\d{2})\/(\d{2})$/.exec(text(value))
  return match ? `${match[1]}-${match[2]}-${match[3]}T00:00:00.000Z` : null
}

type PersonFields = Omit<
  RawPerson,
  '_id' | '_status' | '_statusRevisao' | '_origemCadastro'
>

// why: the backend throws a TypeError (500) when `genero` or `endereco` is
// missing, on POST and PATCH alike (§8).
function personFields(body: unknown): PersonFields | null {
  if (!isRecord(body) || !isRecord(body.endereco)) return null
  const gender = GENDERS.find(value => value === body.genero)
  if (!gender) return null
  const address = body.endereco
  return {
    _nome: text(body.nome),
    _cpf: text(body.cpf),
    _dataNascimento: { _valor: fromInputDate(body.dataNascimento) },
    _genero: gender,
    _email: text(body.email),
    _telefone: text(body.telefone),
    _endereco: {
      _cep: text(address.cep),
      _rua: text(address.rua),
      _numero: text(address.numero),
      _complemento: text(address.complemento),
      _bairro: text(address.bairro),
      _cidade: text(address.cidade),
      _estado: text(address.estado),
      _pais: text(address.pais)
    },
    _profissao: text(body.profissao),
    _escolaridade: text(body.escolaridade),
    _estadoCivil: text(body.estadoCivil)
  }
}

function getPerson(db: MockDb, _req: MockRequest, params: Params) {
  const person = findPerson(db, params.id)
  return person ? ok(person) : noContent()
}

function createPerson(db: MockDb, req: MockRequest): MockResponse {
  const fields = personFields(req.body)
  if (!fields) return unexpected()
  const person: RawPerson = {
    _id: `pessoa-${randomUUID()}`,
    ...fields,
    _status: 'ativo',
    _statusRevisao: 'revisado',
    _origemCadastro: 'web'
  }
  db.pessoas.push(person)
  return ok(person, 201)
}

function updatePerson(
  db: MockDb,
  req: MockRequest,
  params: Params
): MockResponse {
  const person = findPerson(db, params.id)
  if (!person) return noContent()
  const fields = personFields(req.body)
  if (!fields) return unexpected()
  Object.assign(person, fields)
  return ok(person)
}

const isoDay = (time: number) => new Date(time).toISOString().slice(0, 10)
const dayMonth = (time: number) => {
  const [year, month, day] = isoDay(time).split('-')
  return { year, label: `${day}/${month}` }
}

function sundayOf(value: string | undefined): number | null {
  const fallback = weekStarts(new Date(), 0)[0]
  const day = value ?? fallback
  if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return null
  const time = Date.parse(`${day}T00:00:00Z`)
  if (Number.isNaN(time)) return null
  return time - new Date(time).getUTCDay() * DAY_MS
}

function reason(report: Report): string {
  if (report.situacao === 'pendente') return 'Pendente — dentro do prazo'
  return report.diasAtraso === 1
    ? 'Atrasado há 1 dia'
    : `Atrasado há ${report.diasAtraso} dias`
}

function compliance(db: MockDb, req: MockRequest): MockResponse {
  const sunday = sundayOf(req.query.semana)
  const current = sundayOf(undefined)
  if (sunday === null || current === null) return unexpected()
  const weeksBack = Math.round((current - sunday) / (7 * DAY_MS))

  const rows = db.gruposCrescimento.map(group => ({
    group,
    report: db.relatorios.find(
      report =>
        report.idGrupoCrescimento === group.id &&
        report.semanasAtras === weeksBack
    )
  }))
  const pending = rows
    .filter(({ report }) => report && report.situacao !== 'entregue')
    .flatMap(({ group, report }) =>
      report
        ? [
            {
              idGrupoCrescimento: group.id,
              nomeGrupoCrescimento: group.nome,
              idLider: group.idLider,
              nomeLider: group.nomeLider,
              rede: group.rede,
              idRelatorio: report.id,
              situacao: report.situacao,
              diasAtraso: report.diasAtraso,
              motivo: reason(report)
            }
          ]
        : []
    )
    .sort((a, b) => b.diasAtraso - a.diasAtraso)

  const total = rows.length
  const delivered = total - pending.length
  const start = dayMonth(sunday)
  const end = dayMonth(sunday + 6 * DAY_MS)
  return ok({
    semanaInicio: isoDay(sunday),
    semanaFim: isoDay(sunday + 6 * DAY_MS),
    rotuloSemana: `${start.label} a ${end.label}/${end.year}`,
    kpis: {
      gcsEntregues: delivered,
      gcsPendentesOuAtrasados: pending.length,
      totalGcs: total,
      taxaConformidade: total ? Math.round((delivered / total) * 100) : 0
    },
    pendentes: pending
  })
}

/** invariant: contract §1 - admin follows every GC, mentor the carteira; `null`
 * is a role without access. */
function followedGroups(db: MockDb, req: MockRequest): GrowthGroup[] | null {
  const roles = rolesOf(req)
  if (roles.includes('admin')) return db.gruposCrescimento
  if (roles.includes('mentor'))
    return db.gruposCrescimento.filter(({ id }) =>
      db.carteiraMentor.includes(id)
    )
  return null
}

const lateReportsOf = (db: MockDb, groupId: string) =>
  db.relatorios
    .filter(
      report =>
        report.idGrupoCrescimento === groupId && report.situacao === 'atrasado'
    )
    .sort((a, b) => b.diasAtraso - a.diasAtraso)

const leadersOf = (group: GrowthGroup) =>
  [
    { idPessoa: group.idLider, nome: group.nomeLider, vinculo: 'lider' },
    ...group.outrosLideres
  ].map(leader => ({ ...leader, primeiroNome: firstName(leader.nome) }))

const WEEK_DAYS: ReadonlyArray<WeekDay> = [
  'domingo',
  'segunda',
  'terca',
  'quarta',
  'quinta',
  'sexta',
  'sabado'
]

const weekDayIndex = (day: string) => new Date(`${day}T00:00:00Z`).getUTCDay()

// invariant: contract §2 - `diasAtraso` is 1 on the day after the meeting.
function lateReport(report: Report, today: string) {
  const meeting = daysBefore(today, report.diasAtraso)
  return {
    idRelatorio: report.id,
    semanaInicio: daysBefore(meeting, weekDayIndex(meeting)),
    dataReuniao: meeting,
    atrasadoDesde: daysBefore(today, report.diasAtraso - 1)
  }
}

function nudgedToday(db: MockDb, groupId: string, today: string) {
  const last = db.cobrancas.findLast(
    ({ em, idGrupoCrescimento }) =>
      idGrupoCrescimento === groupId && churchToday(new Date(em)) === today
  )
  return last
    ? { idCobranca: last.idCobranca, porNome: last.porNome, em: last.em }
    : null
}

function lateGroups(db: MockDb, req: MockRequest): MockResponse {
  const groups = followedGroups(db, req)
  if (!groups) return forbidden()
  const today = churchToday(new Date())
  const week = groups.map(({ id }) =>
    db.relatorios.find(
      report => report.idGrupoCrescimento === id && report.semanasAtras === 0
    )
  )
  const toMeet = week.filter(report => report?.situacao === 'pendente').length
  const sunday = daysBefore(today, weekDayIndex(today))

  const items = groups
    .flatMap(group => {
      const reports = lateReportsOf(db, group.id).map(report => ({
        ...lateReport(report, today),
        diasAtraso: report.diasAtraso
      }))
      const [oldest] = reports
      if (!oldest) return []
      return [
        {
          idGrupoCrescimento: group.id,
          nomeGrupoCrescimento: group.nome,
          diaReuniao: WEEK_DAYS[weekDayIndex(oldest.dataReuniao)],
          lideres: leadersOf(group),
          relatoriosAtrasados: reports.map(
            ({ atrasadoDesde, dataReuniao, idRelatorio, semanaInicio }) => ({
              idRelatorio,
              semanaInicio,
              dataReuniao,
              atrasadoDesde
            })
          ),
          diasAtraso: oldest.diasAtraso,
          cobradoHoje: nudgedToday(db, group.id, today)
        }
      ]
    })
    .sort(
      (a, b) =>
        Number(a.cobradoHoje !== null) - Number(b.cobradoHoje !== null) ||
        b.diasAtraso - a.diasAtraso ||
        a.nomeGrupoCrescimento.localeCompare(b.nomeGrupoCrescimento, 'pt-BR')
    )

  return ok({
    escopo: {
      tipo: rolesOf(req).includes('admin') ? 'todos' : 'carteira',
      totalGcs: groups.length
    },
    semanaAtual: {
      semanaInicio: sunday,
      semanaFim: daysBefore(sunday, -6),
      gcsEntregues: week.filter(report => report?.situacao === 'entregue')
        .length,
      totalGcs: groups.length,
      gcsAindaVaoSeReunir: toMeet,
      gcsQueJaSeReuniram: groups.length - toMeet
    },
    itens: items
  })
}

const NUDGE_LIMIT = 280
const nudgeError = (message: string) =>
  businessError(400, 'CobrancaException', message)

const NUDGE_REPEAT_MS = 5 * 60 * 1000

/** why: contract §4 - a lost answer lets the front send again, so the
 * repeat of an accepted nudge is refused for 5 minutes. */
function repeatedNudge(db: MockDb, groupId: string): MockResponse | null {
  const repeated = db.cobrancas.some(
    ({ em, idGrupoCrescimento }) =>
      idGrupoCrescimento === groupId &&
      Date.now() - Date.parse(em) < NUDGE_REPEAT_MS
  )
  return repeated
    ? businessError(
        429,
        'CobrancaRepetidaException',
        'Este GC acabou de ser cobrado'
      )
    : null
}

function recordNudge(db: MockDb, groupId: string): Nudge {
  const nudge: Nudge = {
    idCobranca: `cobranca-${db.cobrancas.length + 1}`,
    idGrupoCrescimento: groupId,
    idsRelatorios: lateReportsOf(db, groupId).map(({ id }) => id),
    porNome: db.perfil.nome,
    em: new Date().toISOString()
  }
  db.cobrancas.push(nudge)
  return nudge
}

/** why: the body in use today is still accepted by the proposal (contract §4). */
function nudgeByReport(
  db: MockDb,
  report: Report | undefined,
  followed: GrowthGroup[]
): MockResponse {
  if (!report) return noContent()
  if (!followed.some(({ id }) => id === report.idGrupoCrescimento))
    return outsideCarteira()
  if (report.situacao === 'entregue') {
    return businessError(
      400,
      'BusinessException',
      'Relatório já entregue não pode ser cobrado'
    )
  }
  const repeated = repeatedNudge(db, report.idGrupoCrescimento)
  if (repeated) return repeated
  const { idCobranca } = recordNudge(db, report.idGrupoCrescimento)
  return ok(
    {
      idCobranca,
      deepLink: `ibfcapp://relatorios/${report.id}/chamada`,
      notificacao: {
        destinatarios: 1,
        entregues: 1,
        falhas: 0,
        mentorSemDispositivo: false
      }
    },
    201
  )
}

const outsideCarteira = (): MockResponse => ({
  status: 403,
  body: { message: 'GC fora da sua carteira', statusCode: 403 }
})

function nudge(db: MockDb, req: MockRequest): MockResponse {
  const followed = followedGroups(db, req)
  if (!followed) return forbidden()
  const body = isRecord(req.body) ? req.body : {}
  const { idGrupoCrescimento, idRelatorio, idsDestinatarios, mensagem } = body
  if (idGrupoCrescimento === undefined)
    return nudgeByReport(
      db,
      db.relatorios.find(({ id }) => id === idRelatorio),
      followed
    )

  const group = db.gruposCrescimento.find(({ id }) => id === idGrupoCrescimento)
  if (!group) return noContent()
  if (!followed.includes(group)) return outsideCarteira()
  if (!filled(mensagem)) return nudgeError('Mensagem da cobrança é obrigatória')
  if (mensagem.length > NUDGE_LIMIT)
    return nudgeError('Mensagem acima de 280 caracteres')
  if (lateReportsOf(db, group.id).length === 0)
    return nudgeError('Este GC não tem relatório atrasado')

  const leaders = leadersOf(group)
  const ids: unknown[] = Array.isArray(idsDestinatarios)
    ? idsDestinatarios
    : leaders.map(({ idPessoa }) => idPessoa)
  const recipients = leaders.filter(({ idPessoa }) => ids.includes(idPessoa))
  if (recipients.length === 0 || recipients.length !== ids.length)
    return nudgeError('Destinatário não é líder deste GC')

  const repeated = repeatedNudge(db, group.id)
  if (repeated) return repeated
  const { idCobranca, idsRelatorios } = recordNudge(db, group.id)
  return ok(
    {
      idCobranca,
      idGrupoCrescimento: group.id,
      idsRelatorios,
      destinatarios: recipients.map(({ idPessoa, nome }) => ({
        idPessoa,
        nome
      })),
      // why: the front swaps the variables before sending.
      mensagemEnviada: mensagem,
      notificacao: {
        destinatarios: recipients.length,
        entregues: recipients.length,
        falhas: 0
      }
    },
    201
  )
}

const VISITORS_PAGE_SIZE = 10
const MISSING_CONTACT = 'Informe telefone ou e-mail'
const DUPLICATE_MESSAGE = 'Já existe um cadastro com este telefone ou e-mail.'

const digitsOf = (value: string) => value.replace(/\D/g, '')

// why: contract §2 searches names without case or accents.
const folded = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

function visitorGroup(db: MockDb, id: string | null): VisitorGroup | null {
  const found = db.gruposCrescimento.find(group => group.id === id)
  return found ? { id: found.id, nome: found.nome, rede: found.rede } : null
}

function visitorItem(db: MockDb, visitor: RawVisitor): VisitorItem {
  return {
    idPessoa: visitor.idPessoa,
    nome: visitor.nome,
    telefone: visitor.telefone,
    primeiraVisita: visitor.primeiraVisita,
    grupoCrescimento: visitorGroup(db, visitor.idGc),
    possivelDuplicata: visitor.possivelDuplicataDe !== null
  }
}

function visitorDetail(db: MockDb, visitor: RawVisitor): VisitorDetail {
  return {
    idPessoa: visitor.idPessoa,
    nome: visitor.nome,
    telefone: visitor.telefone,
    email: visitor.email,
    bairro: visitor.bairro,
    cidade: visitor.cidade,
    primeiraVisita: visitor.primeiraVisita,
    totalVisitas: visitor.historico.length,
    origem: visitor.origem,
    novo: visitor.novo,
    whatsappUrl: visitor.telefone
      ? `https://wa.me/55${visitor.telefone}`
      : null,
    grupoCrescimento: visitorGroup(db, visitor.idGc),
    possivelDuplicataDe: visitor.possivelDuplicataDe,
    historico: [...visitor.historico].sort((a, b) =>
      b.data.localeCompare(a.data)
    )
  }
}

function matchesSearch(visitor: RawVisitor, search: string): boolean {
  const term = search.trim()
  if (term === '') return true
  // invariant: a term of digits and phone punctuation searches the phone.
  if (/^[\d\s()+.-]+$/.test(term)) {
    const digits = digitsOf(term)
    if (digits !== '' && visitor.telefone.includes(digits)) return true
  }
  return folded(visitor.nome).includes(folded(term))
}

function listVisitors(db: MockDb, req: MockRequest): MockResponse {
  const { busca, idGc, primeiraVisitaDe, primeiraVisitaAte } = req.query
  const visitors = db.visitantes
    .filter(
      visitor =>
        matchesSearch(visitor, busca ?? '') &&
        (!idGc || visitor.idGc === idGc) &&
        (!primeiraVisitaDe || visitor.primeiraVisita >= primeiraVisitaDe) &&
        (!primeiraVisitaAte || visitor.primeiraVisita <= primeiraVisitaAte)
    )
    .sort(
      (a, b) =>
        b.primeiraVisita.localeCompare(a.primeiraVisita) ||
        a.nome.localeCompare(b.nome, 'pt-BR')
    )
  const page = positiveInt(req.query.page, 1)
  const limit = positiveInt(req.query.limit, VISITORS_PAGE_SIZE)
  return {
    status: 200,
    body: {
      data: visitors
        .slice((page - 1) * limit, page * limit)
        .map(visitor => visitorItem(db, visitor))
    },
    headers: {
      'pagination-total': String(visitors.length),
      'pagination-page': String(page)
    }
  }
}

const findVisitor = (db: MockDb, id: string | undefined) =>
  db.visitantes.find(visitor => visitor.idPessoa === id)

function getVisitor(
  db: MockDb,
  _req: MockRequest,
  params: Params
): MockResponse {
  const visitor = findVisitor(db, params.idPessoa)
  return visitor ? ok(visitorDetail(db, visitor)) : noContent()
}

type Contact = { telefone?: string; email?: string; ignore?: string }

/** invariant: visitors first, then members; the first match wins (§4). */
function findDuplicate(
  db: MockDb,
  { telefone, email, ignore }: Contact
): VisitorDuplicate | null {
  const phone = telefone ? digitsOf(telefone) : ''
  const mail = email?.trim().toLowerCase() ?? ''
  const fieldOf = (otherPhone: string, otherMail: string | null) =>
    phone !== '' && digitsOf(otherPhone) === phone
      ? 'telefone'
      : mail !== '' && otherMail?.trim().toLowerCase() === mail
        ? 'email'
        : null

  for (const visitor of db.visitantes) {
    if (visitor.idPessoa === ignore) continue
    const campo = fieldOf(visitor.telefone, visitor.email)
    if (campo)
      return {
        idPessoa: visitor.idPessoa,
        nome: visitor.nome,
        tipo: 'visitante',
        campo,
        nomeGrupoCrescimento: visitorGroup(db, visitor.idGc)?.nome ?? null,
        primeiraVisita: visitor.primeiraVisita
      }
  }
  for (const person of db.pessoas) {
    if (person._id === ignore) continue
    const campo = fieldOf(person._telefone, person._email || null)
    if (campo)
      return {
        idPessoa: person._id,
        nome: person._nome,
        tipo: 'membro',
        campo,
        nomeGrupoCrescimento: null,
        primeiraVisita: null
      }
  }
  return null
}

function duplicates(db: MockDb, req: MockRequest): MockResponse {
  const { telefone, email, ignorarIdPessoa } = req.query
  if (!filled(telefone) && !filled(email)) {
    return businessError(400, 'BusinessException', MISSING_CONTACT)
  }
  const found = findDuplicate(db, {
    telefone,
    email,
    ignore: ignorarIdPessoa
  })
  return found ? ok(found) : noContent()
}

type VisitorFields = {
  stored: Pick<
    RawVisitor,
    'nome' | 'telefone' | 'email' | 'bairro' | 'primeiraVisita' | 'idGc'
  >
  acceptDuplicate: boolean
}

const optionalText = (value: unknown) => (filled(value) ? value.trim() : null)

function isIsoDay(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const time = Date.parse(`${value}T00:00:00Z`)
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(value)
}

/** The fields, or the 400 for the first rule they break (contract §5). */
function visitorFields(
  db: MockDb,
  body: unknown
): VisitorFields | MockResponse {
  const input = isRecord(body) ? body : {}
  const invalid = (message: string) =>
    businessError(400, 'BusinessException', message)
  const phone = digitsOf(text(input.telefone))
  const firstVisit = text(input.primeiraVisita)
  const groupId = optionalText(input.idGc)

  if (!filled(input.nome)) return invalid('Informe o nome.')
  if (phone.length !== 10 && phone.length !== 11)
    return invalid('Informe DDD e número.')
  if (!isIsoDay(firstVisit))
    return invalid('Informe a data da primeira visita.')
  if (firstVisit > churchToday(new Date()))
    return invalid('A primeira visita não pode ser no futuro.')
  if (groupId && !visitorGroup(db, groupId))
    return invalid('GC inexistente ou inativo')
  return {
    stored: {
      nome: text(input.nome).trim(),
      telefone: phone,
      email: optionalText(input.email),
      bairro: optionalText(input.bairro),
      primeiraVisita: firstVisit,
      idGc: groupId
    },
    acceptDuplicate: input.aceitarDuplicata === true
  }
}

/** The suspected duplicate to keep, or the 409 to answer with.
 * invariant: a contact `edited` already had is not checked again (§5). */
function duplicateOf(
  db: MockDb,
  { acceptDuplicate, stored }: VisitorFields,
  edited?: RawVisitor
): RawVisitor['possivelDuplicataDe'] | MockResponse {
  const samePhone =
    edited !== undefined && digitsOf(edited.telefone) === stored.telefone
  const sameEmail =
    edited?.email?.trim().toLowerCase() === stored.email?.toLowerCase()
  const found = findDuplicate(db, {
    telefone: samePhone ? undefined : stored.telefone,
    email: sameEmail ? undefined : (stored.email ?? undefined),
    ignore: edited?.idPessoa
  })
  if (!found) return null
  if (!acceptDuplicate) {
    return {
      status: 409,
      body: {
        error: 'PossivelDuplicataException',
        message: DUPLICATE_MESSAGE,
        duplicata: found
      }
    }
  }
  return { idPessoa: found.idPessoa, nome: found.nome, tipo: found.tipo }
}

const isAnswer = (value: unknown): value is MockResponse =>
  isRecord(value) && typeof value.status === 'number'

function createVisitor(db: MockDb, req: MockRequest): MockResponse {
  const fields = visitorFields(db, req.body)
  if (isAnswer(fields)) return fields
  const duplicate = duplicateOf(db, fields)
  if (isAnswer(duplicate)) return duplicate
  // invariant: a manual entry is born reviewed, from the Painel, with one
  // `culto` visit registered by whoever entered it (contract §5).
  const visitor: RawVisitor = {
    idPessoa: `vis-${randomUUID()}`,
    ...fields.stored,
    cidade: null,
    origem: 'painel',
    novo: false,
    possivelDuplicataDe: duplicate,
    historico: [
      {
        data: fields.stored.primeiraVisita,
        local: 'culto',
        nomeGrupoCrescimento: null,
        registradoPor: db.perfil.nome
      }
    ]
  }
  db.visitantes.push(visitor)
  return ok(visitorDetail(db, visitor), 201)
}

function updateVisitor(
  db: MockDb,
  req: MockRequest,
  params: Params
): MockResponse {
  const visitor = findVisitor(db, params.idPessoa)
  if (!visitor) return noContent()
  const fields = visitorFields(db, req.body)
  if (isAnswer(fields)) return fields
  const duplicate = duplicateOf(db, fields, visitor)
  if (isAnswer(duplicate)) return duplicate
  Object.assign(visitor, fields.stored)
  if (duplicate) visitor.possivelDuplicataDe = duplicate
  return ok(visitorDetail(db, visitor))
}

function listGroups(db: MockDb): MockResponse {
  return ok(
    db.gruposCrescimento
      .map(({ id, nome, rede }) => ({ id, nome, rede }))
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  )
}

const MAX_PAGE_SIZE = 100
const MAX_BULK = 100
const MAX_REASON_LENGTH = 280
const FORBIDDEN_MESSAGE = 'Acesso restrito para este perfil'

const forbidden = (): MockResponse => ({
  status: 403,
  body: { message: FORBIDDEN_MESSAGE, statusCode: 403 }
})

// why: the specs sign in with an opaque bearer, which reads as admin.
function rolesOf(req: MockRequest): Role[] {
  const token = (req.headers.authorization ?? '').replace(/^Bearer /, '')
  return token.includes('.') ? rolesFromToken(token) : ['admin']
}

type InScope = (request: RawRequest) => boolean

// invariant: contract §1, each role adds its own requests; null sees none.
function requestScope(db: MockDb, roles: Role[]): InScope | null {
  if (roles.includes('admin')) return () => true
  const secretaria = roles.includes('secretaria')
  const mentor = roles.includes('mentor')
  if (!secretaria && !mentor) return null
  return ({ tipo, idAlvo }) =>
    tipo === 'perfil'
      ? secretaria
      : mentor && db.carteiraMentor.includes(idAlvo)
}

const scoped =
  (
    handler: (
      db: MockDb,
      req: MockRequest,
      params: Params,
      inScope: InScope
    ) => MockResponse
  ): Handler =>
  (db, req, params) => {
    const inScope = requestScope(db, rolesOf(req))
    return inScope ? handler(db, req, params, inScope) : forbidden()
  }

const requestItem = ({
  idSolicitacao,
  tipo,
  titulo,
  solicitante,
  enviadaEm,
  alteracoes,
  decisao
}: RawRequest): ChangeRequest => ({
  idSolicitacao,
  tipo,
  titulo,
  solicitante,
  enviadaEm,
  alteracoes,
  decisao
})

const requestDetail = (request: RawRequest): ChangeRequestDetail => ({
  ...requestItem(request),
  subtitulo: request.subtitulo,
  origem: request.origem
})

const byOldest = (a: RawRequest, b: RawRequest) =>
  Date.parse(a.enviadaEm) - Date.parse(b.enviadaEm)
const byLatestDecision = (a: RawRequest, b: RawRequest) =>
  Date.parse(b.decisao?.decididaEm ?? '') -
  Date.parse(a.decisao?.decididaEm ?? '')

// why: the card's contract (§7) calls the GC field just "Horário".
const summaryField = (change: RequestChange | undefined) =>
  !change ? '' : change.campo === 'diaHorario' ? 'Horário' : fieldLabel(change)

const requestsSummary = scoped((db, _req, _params, inScope) => {
  const pending = db.solicitacoes
    .filter(request => !request.decisao && inScope(request))
    .sort(byOldest)
  const [oldest] = pending
  const countOf = (tipo: RawRequest['tipo']) =>
    pending.filter(request => request.tipo === tipo).length
  return ok({
    total: pending.length,
    dePerfil: countOf('perfil'),
    deGc: countOf('gc'),
    maisAntigaHaDias: oldest ? ageInDays(oldest.enviadaEm, new Date()) : null,
    aprovaveisEmLote: pending.filter(
      ({ alteracoes }) => alteracoes.length === 1
    ).length,
    primeiras: pending
      .slice(0, 3)
      .map(({ idSolicitacao, tipo, titulo, alteracoes }) => ({
        idSolicitacao,
        tipo,
        titulo,
        campo: summaryField(alteracoes[0])
      }))
  } satisfies RequestsSummary)
})

const listRequests = scoped((db, req, _params, inScope) => {
  const status = req.query.situacao ?? 'pendente'
  if (status !== 'pendente' && status !== 'decidida')
    return businessError(400, 'BusinessException', 'Situação inválida')
  const decided = status === 'decidida'
  const term = folded((req.query.busca ?? '').trim())
  const requests = db.solicitacoes
    .filter(
      request =>
        (request.decisao !== null) === decided &&
        inScope(request) &&
        folded(request.titulo).includes(term)
    )
    .sort(decided ? byLatestDecision : byOldest)
  const page = positiveInt(req.query.page, 1)
  const limit = Math.min(positiveInt(req.query.limit, 20), MAX_PAGE_SIZE)
  return {
    status: 200,
    body: {
      data: requests.slice((page - 1) * limit, page * limit).map(requestItem)
    },
    headers: {
      'pagination-total': String(requests.length),
      'pagination-page': String(page)
    }
  }
})

const findRequest = (db: MockDb, id: string | undefined) =>
  db.solicitacoes.find(request => request.idSolicitacao === id)

const getRequest = scoped((db, _req, params, inScope) => {
  const request = findRequest(db, params.idSolicitacao)
  if (!request) return noContent()
  return inScope(request) ? ok(requestDetail(request)) : forbidden()
})

type Refusal = { status: number; error: string; message: string }

function emailInUse(db: MockDb, { idAlvo, alteracoes }: RawRequest): boolean {
  const change = alteracoes.find(({ campo }) => campo === 'email')
  if (change?.campo !== 'email' || !change.novo) return false
  const email = change.novo.toLowerCase()
  return db.pessoas.some(
    person => person._id !== idAlvo && person._email.toLowerCase() === email
  )
}

/** invariant: contract §5 - `null` closes the request, a refusal keeps it.
 * hazard: the approved values are not written to `pessoas` nor to the GCs,
 * so Membros keeps showing the old ones. */
function decide(
  db: MockDb,
  request: RawRequest,
  approved: ReadonlySet<unknown>,
  reason: string
): Refusal | null {
  const fields = request.alteracoes.map(({ campo }) => campo)
  const refusal = (
    message: string,
    status = 400,
    error = 'BusinessException'
  ) => ({ status, error, message }) satisfies Refusal
  const accepted = fields.filter(field => approved.has(field))
  const complete = accepted.length === fields.length

  if (accepted.length !== approved.size)
    return refusal('Campo não faz parte da solicitação.')
  if (!complete && reason === '') return refusal('Informe o motivo da recusa.')
  if (!complete && reason.length > MAX_REASON_LENGTH)
    return refusal('O motivo tem no máximo 280 caracteres.')
  if (request.decisao)
    return refusal(
      'Esta solicitação já foi decidida.',
      409,
      'SolicitacaoJaDecididaException'
    )
  if (approved.has('email') && emailInUse(db, request))
    return refusal('Este e-mail já está em uso', 409, 'EmailEmUsoException')

  request.decisao = {
    resultado: complete
      ? 'aprovada'
      : accepted.length > 0
        ? 'parcial'
        : 'recusada',
    camposAprovados: accepted,
    motivo: complete ? null : reason,
    decididaPor: db.perfil.nome,
    decididaEm: new Date().toISOString()
  }
  return null
}

const decideRequest = scoped((db, req, params, inScope) => {
  const request = findRequest(db, params.idSolicitacao)
  if (!request) return noContent()
  if (!inScope(request)) return forbidden()
  const body = isRecord(req.body) ? req.body : {}
  // invariant: a body without the list is a 400, never a refusal of it all.
  const approved = Array.isArray(body.camposAprovados)
    ? body.camposAprovados
    : [body.camposAprovados]
  const refusal = decide(
    db,
    request,
    new Set<unknown>(approved),
    text(body.motivo).trim()
  )
  return refusal
    ? businessError(refusal.status, refusal.error, refusal.message)
    : ok(requestItem(request))
})

/** invariant: each request stands alone (contract §6): a failure is an item
 * of `falhas` and never undoes the others. */
const approveRequests = scoped((db, req, _params, inScope) => {
  const ids = isRecord(req.body) ? req.body.idsSolicitacao : undefined
  if (
    !Array.isArray(ids) ||
    ids.length < 1 ||
    ids.length > MAX_BULK ||
    !ids.every(filled)
  )
    return businessError(
      400,
      'BusinessException',
      'Informe de 1 a 100 solicitações.'
    )

  const failureOf = (id: string): string | null => {
    const request = findRequest(db, id)
    if (!request) return 'Solicitação não encontrada.'
    if (!inScope(request)) return FORBIDDEN_MESSAGE
    if (request.alteracoes.length > 1)
      return 'Pedidos de vários campos são revisados um a um.'
    const fields = request.alteracoes.map(({ campo }) => campo)
    return decide(db, request, new Set(fields), '')?.message ?? null
  }

  const result: BulkApproval = { aprovadas: [], falhas: [] }
  for (const id of new Set(ids)) {
    const mensagem = failureOf(id)
    if (mensagem === null) result.aprovadas.push(id)
    else result.falhas.push({ idSolicitacao: id, mensagem })
  }
  return ok(result)
})

const panelRolesOf = (roles: ReadonlyArray<Role>) =>
  PANEL_ROLES.filter(role => roles.includes(role))
const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

const adminOnly =
  (handler: Handler): Handler =>
  (db, req, params) =>
    rolesOf(req).includes('admin') ? handler(db, req, params) : forbidden()

const panelOnly =
  (handler: Handler): Handler =>
  (db, req, params) =>
    panelRolesOf(rolesOf(req)).length > 0
      ? handler(db, req, params)
      : forbidden()

function updateProfile(db: MockDb, req: MockRequest): MockResponse {
  const body = isRecord(req.body) ? req.body : {}
  const nome = text(body.nome).trim()
  const telefone = text(body.telefone)
  const email = emailOf(body.email)
  if (nome === '' || !/^\d{10,11}$/.test(telefone) || !isEmail(email))
    return businessError(400, 'PerfilException', 'Dados do perfil inválidos.')
  const taken =
    db.pessoas.some(person => person._email === email) ||
    db.usuarios.some(
      user => user.idPessoa !== db.perfil.id && user.email === email
    )
  if (taken)
    return businessError(
      409,
      'EmailEmUsoException',
      'Este e-mail já está em uso.'
    )
  Object.assign(db.perfil, { nome, telefone, email })
  return ok(db.perfil)
}

// invariant: the order of the backend's password policy.
function weakPassword(password: string): string | null {
  if (password === '') return 'Senha é obrigatória'
  if (password.length < 8) return 'A senha deve ter no mínimo 8 caracteres'
  if (!/\p{L}/u.test(password) || !/\d/.test(password))
    return 'A senha deve conter letras e números'
  return /\s/.test(password) ? 'A senha não pode conter espaços' : null
}

function changePassword(db: MockDb, req: MockRequest): MockResponse {
  const body = isRecord(req.body) ? req.body : {}
  if (!filled(body.senhaAtual) || body.senhaAtual === WRONG_MOCK_PASSWORD)
    return businessError(
      422,
      'SenhaAtualIncorretaException',
      'A senha atual não confere.'
    )
  const weak = weakPassword(text(body.novaSenha))
  return weak
    ? businessError(422, 'SenhaFracaException', weak)
    : issueSession(db, rolesOf(req))
}

const walletOf = (db: MockDb, user: RawPanelUser) =>
  user.idPessoa === MENTOR_USER_ID ? db.carteiraMentor : user.carteira

function panelUserItem(db: MockDb, user: RawPanelUser) {
  const voce = user.idPessoa === db.perfil.id
  const { nome, email } = voce ? db.perfil : user
  return {
    idPessoa: user.idPessoa,
    nome,
    email,
    papeis: panelRolesOf(user.papeis),
    carteira: user.papeis.includes('mentor') ? walletOf(db, user) : [],
    voce
  }
}

const inviteItem = (invite: RawInvite) => ({
  ...invite,
  papeis: panelRolesOf(invite.papeis),
  situacao: Date.parse(invite.expiraEm) > Date.now() ? 'pendente' : 'expirado'
})

const withAccess = (db: MockDb) =>
  db.usuarios.filter(user => panelRolesOf(user.papeis).length > 0)

const listPanelUsers = adminOnly(db =>
  ok({
    usuarios: withAccess(db)
      .map(user => panelUserItem(db, user))
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')),
    convites: db.convites
      .map(inviteItem)
      .sort(
        (a, b) =>
          Number(a.situacao === 'expirado') -
            Number(b.situacao === 'expirado') ||
          a.email.localeCompare(b.email, 'pt-BR')
      )
  })
)

const noRoleChosen = () =>
  businessError(400, 'AcessoException', 'Escolha pelo menos um papel.')

/** invariant: `null` when the list is empty or holds anything but a Painel
 * role, `lider` included. */
function rolesInput(value: unknown): Role[] | null {
  if (!Array.isArray(value) || value.length === 0) return null
  const roles = panelRolesOf(value)
  return roles.length === new Set(value).size ? roles : null
}

/** invariant: every write skips the caller's own access (contract §6, §7). */
const onAccess = (
  change: (db: MockDb, user: RawPanelUser, req: MockRequest) => MockResponse
): Handler =>
  adminOnly((db, req, params) => {
    const user = withAccess(db).find(
      ({ idPessoa }) => idPessoa === params.idPessoa
    )
    if (!user) return noContent()
    return user.idPessoa === db.perfil.id
      ? businessError(
          409,
          'AcessoProprioException',
          'Você não pode mudar o próprio acesso.'
        )
      : change(db, user, req)
  })

function setAccess(
  db: MockDb,
  user: RawPanelUser,
  roles: Role[],
  wallet: string[]
) {
  user.papeis = [...roles, ...user.papeis.filter(role => role === 'lider')]
  if (user.idPessoa === MENTOR_USER_ID) db.carteiraMentor = wallet
  else user.carteira = wallet
}

const updateAccess = onAccess((db, user, req) => {
  const body = isRecord(req.body) ? req.body : {}
  const roles = rolesInput(body.papeis)
  if (!roles) return noRoleChosen()
  const wallet: unknown[] = Array.isArray(body.carteira) ? body.carteira : []
  const groups = db.gruposCrescimento
    .map(({ id }) => id)
    .filter(id => wallet.includes(id))
  if (groups.length !== new Set(wallet).size)
    return businessError(400, 'AcessoException', 'GC desconhecido.')
  setAccess(db, user, roles, roles.includes('mentor') ? groups : [])
  return ok(panelUserItem(db, user))
})

const removeAccess = onAccess((db, user) => {
  setAccess(db, user, [], [])
  return ok({})
})

const inviteExpiry = () =>
  new Date(Date.now() + INVITE_DAYS * DAY_MS).toISOString()

const createInvite = adminOnly((db, req) => {
  const body = isRecord(req.body) ? req.body : {}
  const email = emailOf(body.email)
  if (!isEmail(email))
    return businessError(400, 'ConviteException', 'Informe um e-mail válido.')
  const papeis = rolesInput(body.papeis)
  if (!papeis) return noRoleChosen()
  if (withAccess(db).some(user => panelUserItem(db, user).email === email))
    return businessError(
      409,
      'AcessoExistenteException',
      'Este e-mail já tem acesso ao Painel.'
    )
  const invite: RawInvite = {
    idConvite: `convite-${randomUUID()}`,
    email,
    papeis,
    expiraEm: inviteExpiry()
  }
  db.convites = [...db.convites.filter(item => item.email !== email), invite]
  return ok(inviteItem(invite), 201)
})

const findInvite = (db: MockDb, params: Params) =>
  db.convites.find(({ idConvite }) => idConvite === params.idConvite)

const resendInvite = adminOnly((db, _req, params) => {
  const invite = findInvite(db, params)
  if (!invite) return noContent()
  invite.expiraEm = inviteExpiry()
  return ok(inviteItem(invite))
})

const revokeInvite = adminOnly((db, _req, params) => {
  const invite = findInvite(db, params)
  if (!invite) return noContent()
  if (inviteItem(invite).situacao === 'expirado')
    return businessError(
      409,
      'ConviteExpiradoException',
      'Este convite já expirou.'
    )
  closeInvite(db, invite, 'cancelado')
  return ok({})
})

function closeInvite(
  db: MockDb,
  invite: RawInvite,
  situacao: ClosedInvite['situacao']
) {
  db.convites = db.convites.filter(item => item !== invite)
  db.convitesEncerrados.push({ idConvite: invite.idConvite, situacao })
}

const expiredLink = () =>
  businessError(410, 'TokenExpiradoException', 'Este link expirou.')
const usedLink = () =>
  businessError(409, 'TokenJaUtilizadoException', 'Este link já foi usado.')
const invalidLink = () =>
  businessError(422, 'TokenInvalidoException', 'Link inválido.')

/** invariant: always the same answer, whoever has the e-mail (contract §2);
 * the link is only in the data, at `/_db/linksDeSenha`. */
function requestReset(db: MockDb, req: MockRequest): MockResponse {
  const email = emailOf(isRecord(req.body) ? req.body.email : undefined)
  const now = Date.now()
  for (const link of db.linksDeSenha)
    if (link.email === email) link.expiraEm = new Date(now).toISOString()
  db.linksDeSenha.push({
    token: `senha-${randomUUID()}`,
    email,
    expiraEm: new Date(now + RESET_LINK_MS).toISOString(),
    usado: false
  })
  return ok({}, 202)
}

function openResetLink(
  db: MockDb,
  token: string | undefined
): { link: RawResetLink } | { refusal: MockResponse } {
  const link = db.linksDeSenha.find(item => item.token === token)
  if (!link) return { refusal: invalidLink() }
  if (link.usado) return { refusal: usedLink() }
  return Date.parse(link.expiraEm) > Date.now()
    ? { link }
    : { refusal: expiredLink() }
}

function getResetLink(db: MockDb, _req: MockRequest, params: Params) {
  const opened = openResetLink(db, params.token)
  if ('refusal' in opened) return opened.refusal
  return ok({ email: opened.link.email, nomePessoa: null })
}

function resetPassword(db: MockDb, req: MockRequest): MockResponse {
  const body = isRecord(req.body) ? req.body : {}
  const opened = openResetLink(db, text(body.token))
  if ('refusal' in opened) return opened.refusal
  const weak = weakPassword(text(body.senha))
  if (weak) return businessError(422, 'SenhaFracaException', weak)
  opened.link.usado = true
  forgetFailures(db, opened.link.email)
  return { status: 200, body: {} }
}

/** why: the invite's id is also its link token, so a link can be opened from
 * the list of `/_db/convites`; the real token is another value. */
function openInvite(
  db: MockDb,
  token: string | undefined
): { invite: RawInvite } | { refusal: MockResponse } {
  const closed = db.convitesEncerrados.find(
    ({ idConvite }) => idConvite === token
  )
  if (closed?.situacao === 'usado') return { refusal: usedLink() }
  if (closed)
    return {
      refusal: businessError(
        410,
        'ConviteCanceladoException',
        'Este convite foi cancelado.'
      )
    }
  const invite = db.convites.find(({ idConvite }) => idConvite === token)
  if (!invite) return { refusal: invalidLink() }
  return inviteItem(invite).situacao === 'pendente'
    ? { invite }
    : { refusal: expiredLink() }
}

function getInvite(db: MockDb, _req: MockRequest, params: Params) {
  const opened = openInvite(db, params.token)
  if ('refusal' in opened) return opened.refusal
  const { email, papeis } = opened.invite
  return ok({
    email,
    nomePessoa:
      db.pessoas.find(({ _email }) => _email === email)?._nome ?? null,
    papeis: panelRolesOf(papeis)
  })
}

function acceptInvite(db: MockDb, req: MockRequest): MockResponse {
  const body = isRecord(req.body) ? req.body : {}
  const opened = openInvite(db, text(body.token))
  if ('refusal' in opened) return opened.refusal
  const { invite } = opened
  if (!filled(body.nome))
    return businessError(400, 'AcessoException', 'Informe o nome.')
  const weak = weakPassword(text(body.senha))
  if (weak) return businessError(422, 'SenhaFracaException', weak)
  if (db.usuarios.some(({ email }) => email === invite.email))
    return businessError(
      409,
      'CredencialJaAtivadaException',
      'Esta conta já foi ativada'
    )
  const person = db.pessoas.find(({ _email }) => _email === invite.email)
  if (person) person._nome = body.nome.trim()
  db.usuarios.push({
    idPessoa: person?._id ?? `usuario-${randomUUID()}`,
    nome: body.nome.trim(),
    email: invite.email,
    papeis: invite.papeis,
    carteira: []
  })
  closeInvite(db, invite, 'usado')
  return issueSession(db, panelRolesOf(invite.papeis))
}

const ROUTES: ReadonlyArray<Route> = [
  {
    method: 'POST',
    pattern: '/auth/login',
    authenticated: false,
    handler: login
  },
  {
    method: 'POST',
    pattern: '/auth/refresh',
    authenticated: false,
    handler: refresh
  },
  {
    method: 'POST',
    pattern: '/auth/logout',
    authenticated: true,
    handler: () => ({ status: 200, body: {} })
  },
  {
    method: 'POST',
    pattern: '/auth/recuperacao-senha',
    authenticated: false,
    handler: requestReset
  },
  {
    method: 'GET',
    pattern: '/auth/recuperacao-senha/:token',
    authenticated: false,
    handler: getResetLink
  },
  {
    method: 'POST',
    pattern: '/auth/redefinir-senha',
    authenticated: false,
    handler: resetPassword
  },
  {
    method: 'GET',
    pattern: '/auth/convites/:token',
    authenticated: false,
    handler: getInvite
  },
  {
    method: 'POST',
    pattern: '/auth/ativar-conta',
    authenticated: false,
    handler: acceptInvite
  },
  {
    method: 'GET',
    pattern: '/perfil',
    authenticated: true,
    handler: db => ok({ ...db.perfil, gc: null })
  },
  {
    method: 'GET',
    pattern: '/admin/membros',
    authenticated: true,
    handler: listMembers
  },
  {
    method: 'GET',
    pattern: '/admin/membros/exportar',
    authenticated: true,
    handler: exportMembers
  },
  {
    method: 'POST',
    pattern: '/admin/membros/:id/inativar',
    authenticated: true,
    handler: deactivateMember
  },
  // why: `/core/pessoas` has no guard in the backend (§4), so neither here.
  {
    method: 'GET',
    pattern: '/core/pessoas/:id',
    authenticated: false,
    handler: getPerson
  },
  {
    method: 'POST',
    pattern: '/core/pessoas',
    authenticated: false,
    handler: createPerson
  },
  {
    method: 'PATCH',
    pattern: '/core/pessoas/:id',
    authenticated: false,
    handler: updatePerson
  },
  {
    method: 'GET',
    pattern: '/admin/conformidade',
    authenticated: true,
    handler: compliance
  },
  {
    method: 'GET',
    pattern: '/admin/inicio/atrasados',
    authenticated: true,
    handler: lateGroups
  },
  {
    method: 'POST',
    pattern: '/admin/cobrancas',
    authenticated: true,
    handler: nudge
  },
  {
    method: 'GET',
    pattern: '/admin/visitantes',
    authenticated: true,
    handler: listVisitors
  },
  // invariant: before `:idPessoa`, which would otherwise take "duplicatas".
  {
    method: 'GET',
    pattern: '/admin/visitantes/duplicatas',
    authenticated: true,
    handler: duplicates
  },
  {
    method: 'GET',
    pattern: '/admin/visitantes/:idPessoa',
    authenticated: true,
    handler: getVisitor
  },
  {
    method: 'POST',
    pattern: '/admin/visitantes',
    authenticated: true,
    handler: createVisitor
  },
  {
    method: 'PATCH',
    pattern: '/admin/visitantes/:idPessoa',
    authenticated: true,
    handler: updateVisitor
  },
  {
    method: 'GET',
    pattern: '/admin/grupos-crescimento',
    authenticated: true,
    handler: listGroups
  },
  {
    method: 'GET',
    pattern: '/admin/inicio/solicitacoes/resumo',
    authenticated: true,
    handler: requestsSummary
  },
  {
    method: 'GET',
    pattern: '/admin/solicitacoes',
    authenticated: true,
    handler: listRequests
  },
  {
    method: 'GET',
    pattern: '/admin/solicitacoes/:idSolicitacao',
    authenticated: true,
    handler: getRequest
  },
  {
    method: 'POST',
    pattern: '/admin/solicitacoes/:idSolicitacao/decisao',
    authenticated: true,
    handler: decideRequest
  },
  {
    method: 'POST',
    pattern: '/admin/solicitacoes/aprovar',
    authenticated: true,
    handler: approveRequests
  },
  {
    method: 'PATCH',
    pattern: '/admin/perfil',
    authenticated: true,
    handler: panelOnly(updateProfile)
  },
  {
    method: 'POST',
    pattern: '/admin/perfil/senha',
    authenticated: true,
    handler: panelOnly(changePassword)
  },
  {
    method: 'GET',
    pattern: '/admin/usuarios',
    authenticated: true,
    handler: listPanelUsers
  },
  {
    method: 'PUT',
    pattern: '/admin/usuarios/:idPessoa/acesso',
    authenticated: true,
    handler: updateAccess
  },
  {
    method: 'DELETE',
    pattern: '/admin/usuarios/:idPessoa/acesso',
    authenticated: true,
    handler: removeAccess
  },
  {
    method: 'POST',
    pattern: '/admin/convites',
    authenticated: true,
    handler: createInvite
  },
  {
    method: 'POST',
    pattern: '/admin/convites/:idConvite/reenviar',
    authenticated: true,
    handler: resendInvite
  },
  {
    method: 'DELETE',
    pattern: '/admin/convites/:idConvite',
    authenticated: true,
    handler: revokeInvite
  }
]

export const MOCKED_ROUTES = ROUTES.map(
  ({ method, pattern }) => `${method} ${pattern}`
)

function match(pattern: string, path: string): Params | null {
  const expected = pattern.split('/')
  const actual = path.split('/')
  if (expected.length !== actual.length) return null
  const params: Params = {}
  for (const [index, segment] of expected.entries()) {
    const value = actual[index] ?? ''
    if (segment.startsWith(':')) {
      params[segment.slice(1)] = decodeURIComponent(value)
    } else if (segment !== value) {
      return null
    }
  }
  return params
}

const hasBearer = (req: MockRequest) =>
  /^Bearer \S+$/.test(req.headers.authorization ?? '')

/** The mock's answer, or `null` when no mocked route matches the request. */
export function handle(db: MockDb, req: MockRequest): MockResponse | null {
  for (const route of ROUTES) {
    if (route.method !== req.method) continue
    const params = match(route.pattern, req.path)
    if (!params) continue
    if (route.authenticated && !hasBearer(req)) {
      return { status: 401, body: { message: 'Unauthorized', statusCode: 401 } }
    }
    return route.handler(db, req, params)
  }
  return null
}
