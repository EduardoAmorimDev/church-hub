import { randomUUID } from 'node:crypto'
import { churchToday } from '~/lib/churchDate'
import { weekStarts } from '~/lib/lateGroups'
import type { Gender, MemberItem } from '~/types/members'
import type {
  VisitorDetail,
  VisitorDuplicate,
  VisitorGroup,
  VisitorItem
} from '~/types/visitors'
import type { MockDb, RawPerson, RawVisitor, Report } from './db'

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

const base64url = (value: object) =>
  Buffer.from(JSON.stringify(value)).toString('base64url')

// why: the BFF only decodes the payload for `roles` (app/api/profile); the
// mock never verifies a signature, so a fixed one is enough.
function issueSession(db: MockDb): MockResponse {
  const expiresAt = Date.now() + ACCESS_TTL_MS
  const accessToken = [
    base64url({ alg: 'none', typ: 'JWT' }),
    base64url({
      sub: db.perfil.id,
      idCredencial: 'credencial-admin',
      roles: ['admin'],
      exp: Math.floor(expiresAt / 1000),
      jti: randomUUID()
    }),
    'mock-signature'
  ].join('.')
  return ok({
    accessToken,
    accessTokenExpiraEm: new Date(expiresAt).toISOString(),
    refreshToken: `mock-refresh-${randomUUID()}`
  })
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
  return issueSession(db)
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
  return issueSession(db)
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

function nudge(db: MockDb, req: MockRequest): MockResponse {
  const body = isRecord(req.body) ? req.body : {}
  const reportId = body.idRelatorio
  const report = filled(reportId)
    ? db.relatorios.find(item => item.id === reportId)
    : undefined
  if (!report?.id) return noContent()
  if (report.situacao === 'entregue') {
    return businessError(
      400,
      'BusinessException',
      'Relatório já entregue não pode ser cobrado'
    )
  }
  const idCobranca = `cobranca-${db.cobrancas.length + 1}`
  db.cobrancas.push({ idCobranca, idRelatorio: report.id })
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

/** The suspected duplicate to keep, or the 409 to answer with. */
function duplicateOf(
  db: MockDb,
  fields: VisitorFields,
  ignore?: string
): RawVisitor['possivelDuplicataDe'] | MockResponse {
  const found = findDuplicate(db, {
    telefone: fields.stored.telefone,
    email: fields.stored.email ?? undefined,
    ignore
  })
  if (!found) return null
  if (!fields.acceptDuplicate) {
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
  const duplicate = duplicateOf(db, fields, visitor.idPessoa)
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
