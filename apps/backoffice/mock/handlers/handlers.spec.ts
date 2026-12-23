import {
  createSeed,
  SEED_REFERENCE_DAY,
  type MockDb,
  type RawRequest
} from '~/mock/db'
import {
  MOCKED_ROUTES,
  WRONG_MOCK_PASSWORD,
  handle,
  type MockResponse
} from '~/mock/handlers'
import { BEARER, bearerWith, request } from '~/test/mockApi'
import type {
  BulkApproval,
  ChangeRequest,
  ChangeRequestDetail,
  RequestsSummary
} from '~/types/requests'

// why: Wednesday, 7 October 2026, 12:00 in São Paulo; the week starts 2026-10-04.
const NOW = new Date('2026-10-07T15:00:00Z')

let db: MockDb

beforeEach(() => {
  jest.useFakeTimers({ now: NOW, advanceTimers: true })
  db = createSeed()
})

afterEach(() => jest.useRealTimers())

function answer(...args: Parameters<typeof request>): MockResponse {
  const result = handle(db, request(...args))
  if (!result) throw new Error(`no mock route for ${args[0]} ${args[1]}`)
  return result
}

function data<T = Record<string, unknown>>(response: MockResponse): T {
  return (response.body as { data: T }).data
}

const PERSON_INPUT = {
  nome: 'Pessoa Exemplo Nova',
  cpf: '00000000099',
  dataNascimento: '1991/02/03',
  genero: 'feminino',
  email: 'nova@example.test',
  telefone: '11900000099',
  endereco: {
    cep: '00000-000',
    rua: 'Rua Exemplo',
    numero: '1',
    complemento: '',
    bairro: 'Bairro Exemplo Z',
    cidade: 'Cidade Exemplo',
    estado: 'SP',
    pais: 'Brasil'
  },
  profissao: '',
  escolaridade: '',
  estadoCivil: ''
}

describe('mock routes', () => {
  it('mocks exactly the 37 ibfc-server endpoints the backoffice consumes', () => {
    expect(MOCKED_ROUTES).toEqual([
      'POST /auth/login',
      'POST /auth/refresh',
      'POST /auth/logout',
      'POST /auth/recuperacao-senha',
      'GET /auth/recuperacao-senha/:token',
      'POST /auth/redefinir-senha',
      'GET /auth/convites/:token',
      'POST /auth/ativar-conta',
      'GET /perfil',
      'GET /admin/membros',
      'GET /admin/membros/exportar',
      'POST /admin/membros/:id/inativar',
      'GET /core/pessoas/:id',
      'POST /core/pessoas',
      'PATCH /core/pessoas/:id',
      'GET /admin/conformidade',
      'GET /admin/inicio/atrasados',
      'POST /admin/cobrancas',
      'GET /admin/visitantes',
      'GET /admin/visitantes/duplicatas',
      'GET /admin/visitantes/:idPessoa',
      'POST /admin/visitantes',
      'PATCH /admin/visitantes/:idPessoa',
      'GET /admin/grupos-crescimento',
      'GET /admin/inicio/solicitacoes/resumo',
      'GET /admin/solicitacoes',
      'GET /admin/solicitacoes/:idSolicitacao',
      'POST /admin/solicitacoes/:idSolicitacao/decisao',
      'POST /admin/solicitacoes/aprovar',
      'PATCH /admin/perfil',
      'POST /admin/perfil/senha',
      'GET /admin/usuarios',
      'PUT /admin/usuarios/:idPessoa/acesso',
      'DELETE /admin/usuarios/:idPessoa/acesso',
      'POST /admin/convites',
      'POST /admin/convites/:idConvite/reenviar',
      'DELETE /admin/convites/:idConvite'
    ])
  })

  it('answers null for an unmocked route, left to json-server', () => {
    expect(handle(db, request('GET', '/gc'))).toBeNull()
  })
})

describe('auth — criteria 5 to 9', () => {
  it('C5 login with any filled e-mail and password issues a 15-minute admin session', () => {
    const res = answer('POST', '/auth/login', {
      body: { email: 'qualquer@example.test', senha: 'senhaFake123' }
    })

    expect(res.status).toBe(200)
    const session = data<Record<string, string>>(res)
    const segments = session.accessToken?.split('.') ?? []
    expect(segments).toHaveLength(3)
    const claims = JSON.parse(
      Buffer.from(segments[1] ?? '', 'base64url').toString('utf8')
    )
    expect(claims.roles).toEqual(['admin'])
    expect(session.accessTokenExpiraEm).toBe(
      new Date(NOW.getTime() + 15 * 60_000).toISOString()
    )
    expect(session.refreshToken).toMatch(/^mock-refresh-/)
  })

  it.each([
    { email: '', senha: 'senhaFake123' },
    { email: 'qualquer@example.test', senha: '' },
    {}
  ])('C6 login with %o answers 401 CredencialInvalidaException', body => {
    const res = answer('POST', '/auth/login', { body })

    expect(res).toEqual({
      status: 401,
      body: {
        error: 'CredencialInvalidaException',
        message: 'E-mail ou senha inválidos.'
      }
    })
  })

  it('C7 refresh rotates both tokens', () => {
    const first = data<Record<string, string>>(
      answer('POST', '/auth/login', {
        body: { email: 'a@example.test', senha: 'x' }
      })
    )
    const res = answer('POST', '/auth/refresh', {
      body: { refreshToken: first.refreshToken }
    })

    expect(res.status).toBe(200)
    const next = data<Record<string, string>>(res)
    expect(next.accessToken).not.toBe(first.accessToken)
    expect(next.refreshToken).not.toBe(first.refreshToken)
  })

  it('C7 refresh without a token answers 401 SessaoInvalidaException', () => {
    expect(answer('POST', '/auth/refresh', { body: {} })).toEqual({
      status: 401,
      body: {
        error: 'SessaoInvalidaException',
        message: 'Refresh token não informado'
      }
    })
  })

  it('C8 logout answers 200 {}', () => {
    expect(
      answer('POST', '/auth/logout', { headers: BEARER, body: {} })
    ).toEqual({ status: 200, body: {} })
  })

  it.each([
    ['GET', '/perfil'],
    ['GET', '/admin/membros'],
    ['GET', '/admin/membros/exportar'],
    ['POST', '/admin/membros/pessoa-01/inativar'],
    ['GET', '/admin/conformidade'],
    ['POST', '/admin/cobrancas']
  ])('C9 %s %s without a bearer answers the guard 401', (method, path) => {
    expect(answer(method, path)).toEqual({
      status: 401,
      body: { message: 'Unauthorized', statusCode: 401 }
    })
  })

  it('C10 perfil answers Admin Exemplo without a GC', () => {
    const res = answer('GET', '/perfil', { headers: BEARER })

    expect(res.status).toBe(200)
    expect(data(res)).toEqual({
      id: 'pessoa-admin',
      nome: 'Admin Exemplo',
      email: 'admin@example.test',
      telefone: '11900000000',
      gc: null
    })
  })
})

describe('people — criteria 11 to 17', () => {
  it('C11 lists members by name with the pagination headers, 20 per page by default', () => {
    const res = answer('GET', '/admin/membros', { headers: BEARER })

    const members = data<Array<{ nome: string }>>(res)
    expect(members).toHaveLength(20)
    expect(members[0]?.nome).toBe('Pessoa Exemplo 01')
    expect(members.map(m => m.nome)).toEqual(
      [...members.map(m => m.nome)].sort((a, b) => a.localeCompare(b, 'pt-BR'))
    )
    expect(res.headers).toEqual({
      'pagination-total': '30',
      'pagination-page': '1'
    })
  })

  it('C11 pages and filters by status', () => {
    const res = answer('GET', '/admin/membros', {
      headers: BEARER,
      query: { page: '2', limit: '5', status: 'inativo' }
    })

    expect(data<Array<{ id: string }>>(res).map(m => m.id)).toEqual([
      'pessoa-30'
    ])
    expect(res.headers).toEqual({
      'pagination-total': '6',
      'pagination-page': '2'
    })
  })

  it('C12 the seed holds 30 members, 24 active and 6 inactive', () => {
    const total = (status?: string) =>
      answer('GET', '/admin/membros', {
        headers: BEARER,
        query: { limit: '1', status }
      }).headers?.['pagination-total']

    expect([total(), total('ativo'), total('inativo')]).toEqual([
      '30',
      '24',
      '6'
    ])
  })

  it('C13 exports the filtered members as raw CSV', () => {
    const res = answer('GET', '/admin/membros/exportar', {
      headers: BEARER,
      query: { status: 'inativo' }
    })

    const lines = (res.text ?? '').split('\n')
    expect(res.body).toBeUndefined()
    expect(res.headers?.['Content-Type']).toBe('text/csv; charset=utf-8')
    expect(lines[0]).toBe('nome,email,telefone,bairro,status,origem')
    expect(lines).toHaveLength(7)
    expect(lines[1]).toBe(
      'Pessoa Exemplo 05,pessoa05@example.test,11900000005,Bairro Exemplo C,inativo,web'
    )
  })

  it('C14 inactivating a member answers its id and lists it as inativo', () => {
    const res = answer('POST', '/admin/membros/pessoa-01/inativar', {
      headers: BEARER
    })

    expect(res).toEqual({
      status: 200,
      body: { data: { idPessoa: 'pessoa-01' } }
    })
    const inactive = answer('GET', '/admin/membros', {
      headers: BEARER,
      query: { status: 'inativo' }
    })
    expect(data<Array<{ id: string }>>(inactive).map(m => m.id)).toContain(
      'pessoa-01'
    )
  })

  it('C14 inactivating an unknown id answers 204', () => {
    expect(
      answer('POST', '/admin/membros/nao-existe/inativar', { headers: BEARER })
    ).toEqual({ status: 204 })
  })

  it('C15 a person comes back as the raw `_` entity; unknown is 204', () => {
    const person = data(answer('GET', '/core/pessoas/pessoa-02'))

    expect(person._id).toBe('pessoa-02')
    expect(person._dataNascimento).toEqual({
      _valor: '1990-01-02T00:00:00.000Z'
    })
    expect(Object.keys(person).every(key => key.startsWith('_'))).toBe(true)
    expect(answer('GET', '/core/pessoas/nao-existe')).toEqual({ status: 204 })
  })

  it('C16 creating a person answers 201 and lists it as an active web member', () => {
    const res = answer('POST', '/core/pessoas', { body: PERSON_INPUT })

    expect(res.status).toBe(201)
    const created = data(res)
    expect(created).toMatchObject({
      _nome: 'Pessoa Exemplo Nova',
      _status: 'ativo',
      _origemCadastro: 'web',
      _dataNascimento: { _valor: '1991-02-03T00:00:00.000Z' }
    })
    const listed = answer('GET', '/admin/membros', {
      headers: BEARER,
      query: { limit: '100' }
    })
    expect(data<Array<{ id: unknown }>>(listed).map(m => m.id)).toContain(
      created._id
    )
  })

  it('C16 a date outside yyyy/MM/dd is stored as null, as the backend does', () => {
    const res = answer('POST', '/core/pessoas', {
      body: { ...PERSON_INPUT, dataNascimento: '1991-02-03' }
    })

    expect(data(res)._dataNascimento).toEqual({ _valor: null })
  })

  it('C16 a body without genero answers the backend 500', () => {
    const body = { ...PERSON_INPUT, genero: undefined }

    expect(answer('POST', '/core/pessoas', { body })).toEqual({
      status: 500,
      body: {
        error: 'Error',
        message: 'Algo deu errado. Tente novamente em instântes.'
      }
    })
  })

  it('C17 updating a person answers the merged entity; unknown is 204', () => {
    const res = answer('PATCH', '/core/pessoas/pessoa-03', {
      body: { ...PERSON_INPUT, nome: 'Pessoa Exemplo Editada' }
    })

    expect(res.status).toBe(200)
    expect(data(res)).toMatchObject({
      _id: 'pessoa-03',
      _nome: 'Pessoa Exemplo Editada'
    })
    expect(
      answer('PATCH', '/core/pessoas/nao-existe', { body: PERSON_INPUT })
    ).toEqual({ status: 204 })
  })
})

describe('home — criteria 18 to 21', () => {
  it('C18 the current week normalises to Sunday and sorts pendentes by delay', () => {
    const res = answer('GET', '/admin/conformidade', {
      headers: BEARER,
      query: { semana: '2026-10-07' }
    })

    expect(res.status).toBe(200)
    const week = data<{
      semanaInicio: string
      semanaFim: string
      rotuloSemana: string
      kpis: unknown
      pendentes: Array<Record<string, unknown>>
    }>(res)
    expect(week.semanaInicio).toBe('2026-10-04')
    expect(week.semanaFim).toBe('2026-10-10')
    expect(week.rotuloSemana).toBe('04/10 a 10/10/2026')
    expect(week.kpis).toEqual({
      gcsEntregues: 5,
      gcsPendentesOuAtrasados: 3,
      totalGcs: 8,
      taxaConformidade: 63
    })
    expect(week.pendentes.map(p => [p.idGrupoCrescimento, p.motivo])).toEqual([
      ['gc-1', 'Atrasado há 3 dias'],
      ['gc-2', 'Atrasado há 1 dia'],
      ['gc-3', 'Pendente — dentro do prazo']
    ])
  })

  it('C18 without semana it answers the current week', () => {
    const res = answer('GET', '/admin/conformidade', { headers: BEARER })

    expect(data<{ semanaInicio: string }>(res).semanaInicio).toBe('2026-10-04')
  })

  it('C20 nudging a late report answers the cobrança with its deep link', () => {
    const res = answer('POST', '/admin/cobrancas', {
      headers: BEARER,
      body: { idRelatorio: 'rel-gc-1-w2', mensagem: 'Mensagem exemplo' }
    })

    expect(res).toEqual({
      status: 201,
      body: {
        data: {
          idCobranca: 'cobranca-1',
          deepLink: 'ibfcapp://relatorios/rel-gc-1-w2/chamada',
          notificacao: {
            destinatarios: 1,
            entregues: 1,
            falhas: 0,
            mentorSemDispositivo: false
          }
        }
      }
    })
  })

  it('C21 an unknown report answers 204', () => {
    expect(
      answer('POST', '/admin/cobrancas', {
        headers: BEARER,
        body: { idRelatorio: 'nao-existe', mensagem: 'x' }
      })
    ).toEqual({ status: 204 })
  })

  it('C21 a delivered report answers 400 BusinessException', () => {
    expect(
      answer('POST', '/admin/cobrancas', {
        headers: BEARER,
        body: { idRelatorio: 'rel-gc-8-w0', mensagem: 'x' }
      })
    ).toEqual({
      status: 400,
      body: {
        error: 'BusinessException',
        message: 'Relatório já entregue não pode ser cobrado'
      }
    })
  })
})

describe('late GCs and nudges — contract §3 and §4', () => {
  // why: Wednesday, 7 October 2026, 23:30 in São Paulo, already Thursday in UTC.
  const NIGHT = new Date('2026-10-08T02:30:00Z')
  const ADMIN = bearerWith('admin')
  const MENTOR = bearerWith('mentor')

  type LateItem = {
    idGrupoCrescimento: string
    diaReuniao: string
    lideres: Array<{ primeiroNome: string }>
    relatoriosAtrasados: unknown[]
    cobradoHoje: { porNome: string; em: string } | null
  }
  type LateBody = {
    escopo: unknown
    semanaAtual: Record<string, unknown>
    itens: LateItem[]
  }

  const readLate = (headers: Record<string, string> = ADMIN) =>
    data<LateBody>(answer('GET', '/admin/inicio/atrasados', { headers }))
  const order = (headers?: Record<string, string>) =>
    readLate(headers).itens.map(item => item.idGrupoCrescimento)
  const nudgeGroup = (
    idGrupoCrescimento: string,
    headers: Record<string, string> = ADMIN,
    extra: Record<string, unknown> = {}
  ) =>
    answer('POST', '/admin/cobrancas', {
      headers,
      body: { idGrupoCrescimento, mensagem: 'Mensagem exemplo', ...extra }
    })

  beforeEach(() => {
    jest.setSystemTime(NIGHT)
  })

  it('N4 lists the GCs not nudged today first, by delay, then the nudged ones', () => {
    expect(order()).toEqual(['gc-5', 'gc-1', 'gc-4', 'gc-2'])

    nudgeGroup('gc-1')
    nudgeGroup('gc-5')

    expect(order()).toEqual(['gc-4', 'gc-2', 'gc-5', 'gc-1'])
  })

  it('N4 breaks a tie by name', () => {
    for (const report of db.relatorios)
      if (report.situacao === 'atrasado') report.diasAtraso = 5

    expect(order()).toEqual(['gc-1', 'gc-2', 'gc-4', 'gc-5'])
  })

  it('N4 dates the reports oldest first, from the day after the meeting', () => {
    const body = readLate()

    expect(body.escopo).toEqual({ tipo: 'todos', totalGcs: 8 })
    expect(body.semanaAtual).toEqual({
      semanaInicio: '2026-10-04',
      semanaFim: '2026-10-10',
      gcsEntregues: 5,
      totalGcs: 8,
      gcsAindaVaoSeReunir: 1,
      gcsQueJaSeReuniram: 7
    })
    const first = body.itens.find(item => item.idGrupoCrescimento === 'gc-1')
    expect(first?.lideres.map(leader => leader.primeiroNome)).toEqual([
      'Líder',
      'Colíder'
    ])
    expect(first?.diaReuniao).toBe('domingo')
    expect(first?.relatoriosAtrasados).toEqual([
      {
        idRelatorio: 'rel-gc-1-w2',
        semanaInicio: '2026-09-20',
        dataReuniao: '2026-09-20',
        atrasadoDesde: '2026-09-21'
      },
      {
        idRelatorio: 'rel-gc-1-w1',
        semanaInicio: '2026-09-27',
        dataReuniao: '2026-09-27',
        atrasadoDesde: '2026-09-28'
      },
      {
        idRelatorio: 'rel-gc-1-w0',
        semanaInicio: '2026-10-04',
        dataReuniao: '2026-10-04',
        atrasadoDesde: '2026-10-05'
      }
    ])
  })

  it.each([
    ['secretaria', bearerWith('secretaria')],
    ['lider', bearerWith('lider')],
    ['no role', bearerWith()]
  ])('N4b %s gets a 403 on both routes', (_role, headers) => {
    const forbidden = {
      status: 403,
      body: { message: 'Acesso restrito para este perfil', statusCode: 403 }
    }

    expect(answer('GET', '/admin/inicio/atrasados', { headers })).toEqual(
      forbidden
    )
    expect(nudgeGroup('gc-1', headers)).toEqual(forbidden)
    expect(db.cobrancas).toHaveLength(0)
  })

  it.each([
    ['admin', ADMIN, 'mentor', MENTOR],
    ['mentor', MENTOR, 'admin', ADMIN]
  ])(
    'N22 a nudge from %s shows to %s until midnight in São Paulo',
    (_from, sender, _to, reader) => {
      const nudged = () =>
        readLate(reader).itens.find(item => item.idGrupoCrescimento === 'gc-1')
          ?.cobradoHoje

      expect(nudged()).toBeNull()
      expect(nudgeGroup('gc-1', sender).status).toBe(201)
      expect(nudged()).toEqual({
        idCobranca: 'cobranca-1',
        porNome: 'Admin Exemplo',
        em: NIGHT.toISOString()
      })

      jest.setSystemTime(new Date('2026-10-08T02:59:59Z'))
      expect(nudged()).not.toBeNull()
      jest.setSystemTime(new Date('2026-10-08T03:00:00Z'))
      expect(nudged()).toBeNull()
    }
  )

  it('N22 a second nudge on the same day is accepted and shows as the latest', () => {
    nudgeGroup('gc-1')
    jest.setSystemTime(new Date('2026-10-08T02:45:00Z'))

    expect(nudgeGroup('gc-1').status).toBe(201)
    expect(readLate().itens.at(-1)?.cobradoHoje).toMatchObject({
      idCobranca: 'cobranca-2',
      em: '2026-10-08T02:45:00.000Z'
    })
  })

  it('refuses the same GC for 5 minutes after an accepted nudge, whoever asks', () => {
    const repeated = {
      status: 429,
      body: {
        error: 'CobrancaRepetidaException',
        message: 'Este GC acabou de ser cobrado'
      }
    }
    expect(nudgeGroup('gc-1', ADMIN, { mensagem: ' ' }).status).toBe(400)
    expect(nudgeGroup('gc-1').status).toBe(201)

    jest.setSystemTime(NIGHT.getTime() + 5 * 60 * 1000 - 1)
    expect(nudgeGroup('gc-1', MENTOR)).toEqual(repeated)
    expect(
      answer('POST', '/admin/cobrancas', {
        headers: ADMIN,
        body: { idRelatorio: 'rel-gc-1-w2', mensagem: 'x' }
      })
    ).toEqual(repeated)
    expect(nudgeGroup('gc-2').status).toBe(201)

    // why: a refusal is not a nudge, so it does not push the 5 minutes ahead.
    jest.setSystemTime(NIGHT.getTime() + 5 * 60 * 1000)
    expect(nudgeGroup('gc-1').status).toBe(201)
  })

  it('N23b the mentor reads only the carteira, numbers included', () => {
    expect(order(MENTOR)).toEqual(['gc-1', 'gc-2'])
    expect(readLate(MENTOR)).toMatchObject({
      escopo: { tipo: 'carteira', totalGcs: 3 },
      semanaAtual: { gcsEntregues: 0, totalGcs: 3 }
    })

    db.carteiraMentor = []
    expect(readLate(MENTOR)).toMatchObject({
      escopo: { tipo: 'carteira', totalGcs: 0 },
      itens: []
    })
  })

  it('N24 the mentor cannot nudge a GC outside the carteira', () => {
    const outside = {
      status: 403,
      body: { message: 'GC fora da sua carteira', statusCode: 403 }
    }

    expect(nudgeGroup('gc-5', MENTOR)).toEqual(outside)
    expect(
      answer('POST', '/admin/cobrancas', {
        headers: MENTOR,
        body: { idRelatorio: 'rel-gc-4-w1', mensagem: 'x' }
      })
    ).toEqual(outside)
    expect(db.cobrancas).toHaveLength(0)
  })

  it.each([
    [{ mensagem: ' ' }, 'gc-1', 'Mensagem da cobrança é obrigatória'],
    [{ mensagem: 'a'.repeat(281) }, 'gc-1', 'Mensagem acima de 280 caracteres'],
    [{}, 'gc-8', 'Este GC não tem relatório atrasado'],
    [
      { idsDestinatarios: ['lider-1', 'lider-2'] },
      'gc-1',
      'Destinatário não é líder deste GC'
    ],
    [{ idsDestinatarios: [] }, 'gc-1', 'Destinatário não é líder deste GC']
  ])('N24b %# answers 400 CobrancaException', (extra, groupId, message) => {
    expect(nudgeGroup(groupId, ADMIN, extra)).toEqual({
      status: 400,
      body: { error: 'CobrancaException', message }
    })
    expect(db.cobrancas).toHaveLength(0)
  })

  it('N24b an unknown GC answers 204', () => {
    expect(nudgeGroup('nao-existe')).toEqual({ status: 204 })
  })

  it('N9c a nudge covers every late report and reaches the leaders asked for', () => {
    expect(
      data(nudgeGroup('gc-1', ADMIN, { idsDestinatarios: ['colider-1'] }))
    ).toEqual({
      idCobranca: 'cobranca-1',
      idGrupoCrescimento: 'gc-1',
      idsRelatorios: ['rel-gc-1-w2', 'rel-gc-1-w1', 'rel-gc-1-w0'],
      destinatarios: [{ idPessoa: 'colider-1', nome: 'Colíder Exemplo 1' }],
      mensagemEnviada: 'Mensagem exemplo',
      notificacao: { destinatarios: 1, entregues: 1, falhas: 0 }
    })
  })
})

describe('seed — criteria 22 and 23', () => {
  it('C22 every person in the seed is obviously fake', () => {
    for (const person of createSeed().pessoas) {
      expect(person._nome).toMatch(/^Pessoa Exemplo \d{2}$/)
      expect(person._email).toMatch(/^pessoa\d{2}@example\.test$/)
      expect(person._telefone).toMatch(/^119000000\d{2}$/)
      expect(person._cpf).toMatch(/^000000000\d{2}$/)
    }
    for (const group of createSeed().gruposCrescimento) {
      expect(group.nome).toMatch(/^GC Exemplo \d$/)
      expect(group.nomeLider).toMatch(/^Líder Exemplo \d$/)
      for (const leader of group.outrosLideres)
        expect(leader.nome).toMatch(/^Colíder Exemplo \d$/)
    }
  })

  it('C23 a fresh seed carries none of the changes made to another', () => {
    answer('POST', '/core/pessoas', { body: PERSON_INPUT })
    answer('POST', '/admin/membros/pessoa-01/inativar', { headers: BEARER })

    expect(createSeed()).not.toEqual(db)
    expect(createSeed()).toEqual(createSeed())
  })
})

// why: Tuesday, 15 December 2026, 12:00 in São Paulo — the seed's reference day.
const VISITORS_NOW = new Date('2026-12-15T15:00:00Z')

type ListedVisitor = {
  idPessoa: string
  nome: string
  telefone: string
  primeiraVisita: string
  grupoCrescimento: { id: string; nome: string; rede: string | null } | null
  possivelDuplicata: boolean
}

const VISITOR_INPUT = {
  nome: 'Visitante Exemplo Novo',
  telefone: '11980000099',
  email: 'novo@example.test',
  bairro: null,
  primeiraVisita: '2026-12-14',
  idGc: 'gc-2',
  aceitarDuplicata: false
}

describe('visitors — criteria 54, 55, 5, 8 and Unresolved 4', () => {
  beforeEach(() => {
    jest.setSystemTime(VISITORS_NOW)
  })

  const listVisitors = (query: Record<string, string> = {}) =>
    answer('GET', '/admin/visitantes', { headers: BEARER, query })

  const allVisitors = (query: Record<string, string> = {}) =>
    data<ListedVisitor[]>(listVisitors({ limit: '100', ...query }))

  it('C54 GET /admin/visitantes answers 200 with the pagination headers, 10 per page by default', () => {
    const res = listVisitors()

    expect(res.status).toBe(200)
    expect(data<ListedVisitor[]>(res)).toHaveLength(10)
    expect(res.headers).toEqual({
      'pagination-total': '60',
      'pagination-page': '1'
    })
    expect(Object.keys(data<ListedVisitor[]>(res)[0] ?? {}).sort()).toEqual(
      [
        'grupoCrescimento',
        'idPessoa',
        'nome',
        'possivelDuplicata',
        'primeiraVisita',
        'telefone'
      ].sort()
    )
  })

  it('C54 the detail answers 200 with the §3 shape, and 204 for an unknown id', () => {
    const res = answer('GET', '/admin/visitantes/vis-03', { headers: BEARER })

    expect(res.status).toBe(200)
    expect(data(res)).toMatchObject({
      idPessoa: 'vis-03',
      nome: 'Visitante Exemplo 03',
      telefone: '11980000003',
      primeiraVisita: '2026-12-13',
      totalVisitas: expect.any(Number),
      origem: 'painel',
      novo: false,
      whatsappUrl: 'https://wa.me/5511980000003',
      grupoCrescimento: {
        id: 'gc-1',
        nome: 'GC Exemplo 1',
        rede: 'Rede Exemplo'
      },
      possivelDuplicataDe: null,
      historico: expect.any(Array)
    })
    expect(
      answer('GET', '/admin/visitantes/nao-existe', { headers: BEARER })
    ).toEqual({ status: 204 })
  })

  it('C54 duplicates answer 200 with the first match, 204 without one, and 400 without a parameter', () => {
    const byPhone = answer('GET', '/admin/visitantes/duplicatas', {
      headers: BEARER,
      query: { telefone: '11980000003' }
    })
    expect(byPhone).toEqual({
      status: 200,
      body: {
        data: {
          idPessoa: 'vis-03',
          nome: 'Visitante Exemplo 03',
          tipo: 'visitante',
          campo: 'telefone',
          nomeGrupoCrescimento: 'GC Exemplo 1',
          primeiraVisita: '2026-12-13'
        }
      }
    })
    expect(
      data(
        answer('GET', '/admin/visitantes/duplicatas', {
          headers: BEARER,
          query: { email: 'pessoa05@example.test' }
        })
      )
    ).toEqual({
      idPessoa: 'pessoa-05',
      nome: 'Pessoa Exemplo 05',
      tipo: 'membro',
      campo: 'email',
      nomeGrupoCrescimento: null,
      primeiraVisita: null
    })
    expect(
      answer('GET', '/admin/visitantes/duplicatas', {
        headers: BEARER,
        query: { telefone: '11980000003', ignorarIdPessoa: 'vis-03' }
      })
    ).toEqual({ status: 204 })
    expect(
      answer('GET', '/admin/visitantes/duplicatas', {
        headers: BEARER,
        query: { telefone: '11999999999' }
      })
    ).toEqual({ status: 204 })
    expect(
      answer('GET', '/admin/visitantes/duplicatas', { headers: BEARER })
    ).toEqual({
      status: 400,
      body: {
        error: 'BusinessException',
        message: 'Informe telefone ou e-mail'
      }
    })
  })

  it('C54 POST answers 201 with the detail of a reviewed Painel entry', () => {
    const res = answer('POST', '/admin/visitantes', {
      headers: BEARER,
      body: VISITOR_INPUT
    })

    expect(res.status).toBe(201)
    expect(data(res)).toMatchObject({
      nome: 'Visitante Exemplo Novo',
      telefone: '11980000099',
      origem: 'painel',
      totalVisitas: 1,
      grupoCrescimento: { id: 'gc-2' },
      possivelDuplicataDe: null,
      historico: [
        {
          data: '2026-12-14',
          local: 'culto',
          nomeGrupoCrescimento: null,
          registradoPor: 'Admin Exemplo'
        }
      ]
    })
  })

  it('C54 PATCH answers 200 with the merged detail, and 204 for an unknown id', () => {
    const res = answer('PATCH', '/admin/visitantes/vis-04', {
      headers: BEARER,
      body: {
        ...VISITOR_INPUT,
        nome: 'Visitante Exemplo Editado',
        telefone: '11980000004',
        email: null
      }
    })

    expect(res.status).toBe(200)
    expect(data(res)).toMatchObject({
      idPessoa: 'vis-04',
      nome: 'Visitante Exemplo Editado'
    })
    expect(
      answer('PATCH', '/admin/visitantes/nao-existe', {
        headers: BEARER,
        body: VISITOR_INPUT
      })
    ).toEqual({ status: 204 })
  })

  it.each([
    [{ nome: '' }, 'Informe o nome.'],
    [{ telefone: '' }, 'Informe DDD e número.'],
    [{ primeiraVisita: '' }, 'Informe a data da primeira visita.'],
    [
      { primeiraVisita: '2026-12-16' },
      'A primeira visita não pode ser no futuro.'
    ],
    [{ idGc: 'gc-nao-existe' }, 'GC inexistente ou inativo']
  ])('C54 POST and PATCH with %o answer 400 "%s"', (change, message) => {
    const body = { ...VISITOR_INPUT, ...change }
    const expected = {
      status: 400,
      body: { error: 'BusinessException', message }
    }

    expect(
      answer('POST', '/admin/visitantes', { headers: BEARER, body })
    ).toEqual(expected)
    expect(
      answer('PATCH', '/admin/visitantes/vis-04', { headers: BEARER, body })
    ).toEqual(expected)
  })

  it('C54 POST and PATCH answer 409 PossivelDuplicataException with the duplicata', () => {
    const body = { ...VISITOR_INPUT, telefone: '11980000003' }
    const duplicata = {
      idPessoa: 'vis-03',
      nome: 'Visitante Exemplo 03',
      tipo: 'visitante',
      campo: 'telefone',
      nomeGrupoCrescimento: 'GC Exemplo 1',
      primeiraVisita: '2026-12-13'
    }

    for (const res of [
      answer('POST', '/admin/visitantes', { headers: BEARER, body }),
      answer('PATCH', '/admin/visitantes/vis-04', { headers: BEARER, body })
    ]) {
      expect(res.status).toBe(409)
      expect(res.body).toEqual({
        error: 'PossivelDuplicataException',
        message: expect.any(String),
        duplicata
      })
    }
  })

  it('C54 with aceitarDuplicata the visitor is saved pointing at the match', () => {
    const res = answer('POST', '/admin/visitantes', {
      headers: BEARER,
      body: {
        ...VISITOR_INPUT,
        telefone: '11980000003',
        aceitarDuplicata: true
      }
    })

    expect(res.status).toBe(201)
    expect(data(res).possivelDuplicataDe).toEqual({
      idPessoa: 'vis-03',
      nome: 'Visitante Exemplo 03',
      tipo: 'visitante'
    })
  })

  it('an edit that keeps a repeated contact is saved; a new repeated one is a 409', () => {
    const repeated = { ...VISITOR_INPUT, telefone: '11980000003' }
    const created = answer('POST', '/admin/visitantes', {
      headers: BEARER,
      body: { ...repeated, aceitarDuplicata: true }
    })
    const { idPessoa, possivelDuplicataDe } = data(created)
    const patch = (body: Record<string, unknown>) =>
      answer('PATCH', `/admin/visitantes/${idPessoa}`, {
        headers: BEARER,
        body: { ...repeated, ...body }
      })

    const saved = patch({ bairro: 'Outro Bairro Exemplo' })
    expect(saved.status).toBe(200)
    expect(data(saved)).toMatchObject({
      bairro: 'Outro Bairro Exemplo',
      possivelDuplicataDe
    })
    expect(patch({ telefone: '11980000004' }).status).toBe(409)
  })

  it('C54 grupos-crescimento answers 200 ordered by name', () => {
    const res = answer('GET', '/admin/grupos-crescimento', { headers: BEARER })

    expect(res.status).toBe(200)
    const groups = data<Array<{ id: string; nome: string; rede: unknown }>>(res)
    expect(groups).toHaveLength(8)
    expect(groups.map(group => group.nome)).toEqual(
      [...groups.map(group => group.nome)].sort((a, b) =>
        a.localeCompare(b, 'pt-BR')
      )
    )
    expect(groups[0]).toEqual({
      id: 'gc-1',
      nome: 'GC Exemplo 1',
      rede: 'Rede Exemplo'
    })
  })

  it.each([
    ['GET', '/admin/visitantes'],
    ['GET', '/admin/visitantes/vis-01'],
    ['GET', '/admin/visitantes/duplicatas'],
    ['POST', '/admin/visitantes'],
    ['PATCH', '/admin/visitantes/vis-01'],
    ['GET', '/admin/grupos-crescimento']
  ])('C54 %s %s without a bearer answers the guard 401', (method, path) => {
    expect(answer(method, path, { body: VISITOR_INPUT })).toEqual({
      status: 401,
      body: { message: 'Unauthorized', statusCode: 401 }
    })
  })

  it('C55 the seed holds 60 obviously fake visitors with the required cases', () => {
    const seed = createSeed()
    const visitors = seed.visitantes
    const memberPhone = seed.pessoas.find(p => p._id === 'pessoa-12')?._telefone

    expect(visitors).toHaveLength(60)
    expect(memberPhone).toEqual(expect.any(String))
    expect(visitors.find(v => v.idPessoa === 'vis-12')?.telefone).toBe(
      memberPhone
    )
    const others = visitors.filter(v => v.idPessoa !== 'vis-12')
    expect(others).toHaveLength(59)
    for (const visitor of others) {
      const n = visitor.idPessoa.replace('vis-', '')
      expect(visitor.telefone).toBe(`119800000${n}`)
    }
    for (const [index, visitor] of visitors.entries()) {
      const n = String(index + 1).padStart(2, '0')
      expect(visitor.idPessoa).toBe(`vis-${n}`)
      expect(visitor.nome).toBe(`Visitante Exemplo ${n}`)
    }
    const emails = visitors.flatMap(v => (v.email === null ? [] : [v.email]))
    expect(emails.length).toBeGreaterThan(0)
    for (const email of emails) expect(email).toMatch(/@example\.test$/)
    expect(visitors.some(visitor => visitor.idGc === null)).toBe(true)
    expect(visitors.some(visitor => visitor.possivelDuplicataDe !== null)).toBe(
      true
    )
  })

  it('C66 novo is true exactly for App visitors first seen in the last 14 days', () => {
    const from = new Date(
      Date.parse(`${SEED_REFERENCE_DAY}T00:00:00Z`) - 14 * 86_400_000
    )
      .toISOString()
      .slice(0, 10)
    const visitors = createSeed().visitantes

    for (const visitor of visitors) {
      expect(visitor.novo).toBe(
        visitor.origem === 'app' && visitor.primeiraVisita >= from
      )
    }
    expect(visitors.filter(visitor => visitor.novo).length).toBeGreaterThan(0)
    expect(
      visitors.some(
        visitor => visitor.origem === 'painel' && visitor.primeiraVisita >= from
      )
    ).toBe(true)
    expect(
      visitors.some(
        visitor => visitor.origem === 'app' && visitor.primeiraVisita < from
      )
    ).toBe(true)
  })

  it('C5 orders by primeiraVisita desc, then nome asc', () => {
    const visitors = allVisitors()
    const expected = [...visitors].sort(
      (a, b) =>
        b.primeiraVisita.localeCompare(a.primeiraVisita) ||
        a.nome.localeCompare(b.nome, 'pt-BR')
    )

    expect(visitors).toHaveLength(60)
    expect(visitors.map(v => v.idPessoa)).toEqual(expected.map(v => v.idPessoa))
    const sameDay = visitors.filter(v => v.primeiraVisita === '2026-12-13')
    expect(sameDay.map(v => v.nome)).toEqual([
      'Visitante Exemplo 03',
      'Visitante Exemplo 04'
    ])
  })

  it('C5 a visitor created on a past day takes its place by date, then name', () => {
    answer('POST', '/admin/visitantes', {
      headers: BEARER,
      body: {
        ...VISITOR_INPUT,
        nome: 'Visitante Exemplo 00',
        primeiraVisita: '2026-12-13'
      }
    })

    const sameDay = allVisitors().filter(v => v.primeiraVisita === '2026-12-13')
    expect(sameDay.map(v => v.nome)).toEqual([
      'Visitante Exemplo 00',
      'Visitante Exemplo 03',
      'Visitante Exemplo 04'
    ])
  })

  it('C8 busca finds a name without accents or case, and part of the phone digits', () => {
    const first = db.visitantes[0]
    if (!first) throw new Error('the seed has no visitors')
    first.nome = 'Visitânte Exêmplo Acentuado'

    expect(allVisitors({ busca: 'Exemplo 07' }).map(v => v.idPessoa)).toEqual([
      'vis-07'
    ])
    expect(
      allVisitors({ busca: 'visitante exemplo 07' }).map(v => v.idPessoa)
    ).toEqual(['vis-07'])
    expect(
      allVisitors({ busca: 'exemplo acentuado' }).map(v => v.idPessoa)
    ).toEqual(['vis-01'])
    expect(allVisitors({ busca: '0000007' }).map(v => v.idPessoa)).toEqual([
      'vis-07'
    ])
    expect(
      allVisitors({ busca: '(11) 98000-0007' }).map(v => v.idPessoa)
    ).toEqual(['vis-07'])
    expect(allVisitors({ busca: 'zzz' })).toEqual([])
  })

  it('C8 the other filters combine: idGc and primeiraVisitaDe', () => {
    const inGroup = allVisitors({ idGc: 'gc-1' })
    expect(inGroup.length).toBeGreaterThan(0)
    expect(inGroup.every(v => v.grupoCrescimento?.id === 'gc-1')).toBe(true)
    const recent = allVisitors({ primeiraVisitaDe: '2026-12-08' })
    expect(recent.length).toBeGreaterThan(0)
    expect(recent.every(v => v.primeiraVisita >= '2026-12-08')).toBe(true)
  })
})

const HOUR = 3_600_000
const DAY = 24 * HOUR
const REASON = 'O dado informado não existe'
const GUARD_403 = {
  status: 403,
  body: { message: 'Acesso restrito para este perfil', statusCode: 403 }
}

const SUMMARY_PATH = '/admin/inicio/solicitacoes/resumo'
const LIST_PATH = '/admin/solicitacoes'
const BULK_PATH = '/admin/solicitacoes/aprovar'

type Headers = Record<string, string>

const refusalOf = (status: number, error: string, message: string) => ({
  status,
  body: { error, message }
})

const listOf = (
  query: Record<string, string> = {},
  headers: Headers = BEARER
) =>
  data<ChangeRequest[]>(
    answer('GET', LIST_PATH, { headers, query: { limit: '100', ...query } })
  )
const summaryOf = (headers: Headers = BEARER) =>
  data<RequestsSummary>(answer('GET', SUMMARY_PATH, { headers }))
const decide = (id: string, body: unknown, headers: Headers = BEARER) =>
  answer('POST', `${LIST_PATH}/${id}/decisao`, { headers, body })
const approveAll = (ids: unknown, headers: Headers = BEARER) =>
  answer('POST', BULK_PATH, { headers, body: { idsSolicitacao: ids } })
const idsOf = (requests: ChangeRequest[]) =>
  requests.map(item => item.idSolicitacao)

describe('change requests — criterion 61', () => {
  it('CR61 the five routes are in MOCKED_ROUTES', () => {
    expect(MOCKED_ROUTES).toEqual(
      expect.arrayContaining([
        'GET /admin/inicio/solicitacoes/resumo',
        'GET /admin/solicitacoes',
        'GET /admin/solicitacoes/:idSolicitacao',
        'POST /admin/solicitacoes/:idSolicitacao/decisao',
        'POST /admin/solicitacoes/aprovar'
      ])
    )
  })

  it('CR61 the summary answers 200 with the §7 shape, the three oldest first', () => {
    const res = answer('GET', SUMMARY_PATH, { headers: BEARER })

    expect(res).toEqual({
      status: 200,
      body: {
        data: {
          total: 10,
          dePerfil: 8,
          deGc: 2,
          maisAntigaHaDias: 9,
          aprovaveisEmLote: 9,
          primeiras: [
            {
              idSolicitacao: 'sol-01',
              tipo: 'perfil',
              titulo: 'Pessoa Exemplo 01',
              campo: 'Telefone'
            },
            {
              idSolicitacao: 'sol-02',
              tipo: 'gc',
              titulo: 'GC Exemplo 1',
              campo: 'Horário'
            },
            {
              idSolicitacao: 'sol-03',
              tipo: 'perfil',
              titulo: 'Pessoa Exemplo 03',
              campo: 'Telefone'
            }
          ]
        }
      }
    })
  })

  it('CR61 with nothing pending the summary has no oldest age', () => {
    db.solicitacoes = db.solicitacoes.filter(item => item.decisao)

    expect(summaryOf()).toMatchObject({
      total: 0,
      maisAntigaHaDias: null,
      primeiras: []
    })
  })

  it('CR61 the list answers the pending ones by default, oldest first', () => {
    const res = answer('GET', LIST_PATH, { headers: BEARER })
    const sentAt = data<ChangeRequest[]>(res).map(item =>
      Date.parse(item.enviadaEm)
    )

    expect(res.status).toBe(200)
    expect(res.headers).toEqual({
      'pagination-total': '10',
      'pagination-page': '1'
    })
    expect(sentAt).toHaveLength(10)
    expect(sentAt).toEqual([...sentAt].sort((a, b) => a - b))
    expect(Object.keys(data<ChangeRequest[]>(res)[0] ?? {}).sort()).toEqual([
      'alteracoes',
      'decisao',
      'enviadaEm',
      'idSolicitacao',
      'solicitante',
      'tipo',
      'titulo'
    ])
  })

  it('CR61 decidida lists the latest decision first, paged by 20 and by limit', () => {
    const decided = listOf({ situacao: 'decidida' })
    const decidedAt = decided.map(item =>
      Date.parse(item.decisao?.decididaEm ?? '')
    )
    const second = answer('GET', LIST_PATH, {
      headers: BEARER,
      query: { situacao: 'decidida', page: '2', limit: '10' }
    })

    expect(decidedAt).toHaveLength(17)
    expect(decidedAt).toEqual([...decidedAt].sort((a, b) => b - a))
    expect(idsOf(data<ChangeRequest[]>(second))).toEqual(
      idsOf(decided).slice(10)
    )
    expect(second.headers).toEqual({
      'pagination-total': '17',
      'pagination-page': '2'
    })
  })

  it('CR61 the page size is 20 by default and 100 at most', () => {
    const [first] = db.solicitacoes
    if (!first) throw new Error('the seed has no requests')
    db.solicitacoes = Array.from({ length: 120 }, (_, i) => ({
      ...first,
      idSolicitacao: `sol-x-${i}`
    }))
    const sizeOf = (query: Record<string, string>) =>
      data<ChangeRequest[]>(
        answer('GET', LIST_PATH, { headers: BEARER, query })
      ).length

    expect([sizeOf({}), sizeOf({ limit: '500' })]).toEqual([20, 100])
  })

  it('CR61 an unknown situacao answers 400 "Situação inválida"', () => {
    expect(
      answer('GET', LIST_PATH, { headers: BEARER, query: { situacao: 'x' } })
    ).toEqual(refusalOf(400, 'BusinessException', 'Situação inválida'))
  })

  it('CR61 the detail adds subtitulo and origem; an unknown id is 204', () => {
    const res = answer('GET', `${LIST_PATH}/sol-03`, { headers: BEARER })

    expect(res.status).toBe(200)
    expect(data<ChangeRequestDetail>(res)).toMatchObject({
      idSolicitacao: 'sol-03',
      titulo: 'Pessoa Exemplo 03',
      subtitulo: expect.stringMatching(/^Membro/),
      origem: 'app',
      decisao: null
    })
    expect(data(res)).not.toHaveProperty('idAlvo')
    expect(
      answer('GET', `${LIST_PATH}/nao-existe`, { headers: BEARER })
    ).toEqual({ status: 204 })
  })

  it.each([
    [['telefone', 'dataNascimento', 'endereco'], null, 'aprovada', null],
    [['telefone'], `  ${REASON} `, 'parcial', REASON],
    [[], REASON, 'recusada', REASON]
  ])(
    'CR61 deciding with %j answers 200 and moves it to the history',
    (camposAprovados, motivo, resultado, stored) => {
      const res = decide('sol-03', { camposAprovados, motivo })

      expect(res.status).toBe(200)
      expect(data<ChangeRequest>(res)).toMatchObject({
        idSolicitacao: 'sol-03',
        decisao: {
          resultado,
          camposAprovados,
          motivo: stored,
          decididaPor: 'Admin Exemplo'
        }
      })
      expect(idsOf(listOf())).not.toContain('sol-03')
      expect(idsOf(listOf({ situacao: 'decidida' }))[0]).toBe('sol-03')
      expect(summaryOf().total).toBe(9)
    }
  )

  it.each([
    [
      { camposAprovados: ['telefone'], motivo: null },
      'Informe o motivo da recusa.'
    ],
    [{ camposAprovados: [], motivo: '   ' }, 'Informe o motivo da recusa.'],
    [
      { camposAprovados: [], motivo: 'x'.repeat(281) },
      'O motivo tem no máximo 280 caracteres.'
    ],
    [
      { camposAprovados: ['email'], motivo: REASON },
      'Campo não faz parte da solicitação.'
    ],
    [{ motivo: REASON }, 'Campo não faz parte da solicitação.']
  ])('CR61 deciding with %j answers 400 "%s"', (body, message) => {
    expect(decide('sol-03', body)).toEqual(
      refusalOf(400, 'BusinessException', message)
    )
    expect(idsOf(listOf())).toContain('sol-03')
  })

  it('CR61 a reason of 280 characters is accepted', () => {
    expect(
      decide('sol-03', { camposAprovados: [], motivo: 'x'.repeat(280) }).status
    ).toBe(200)
  })

  it('CR61 deciding an unknown id answers 204', () => {
    expect(
      decide('nao-existe', { camposAprovados: ['telefone'], motivo: null })
    ).toEqual({ status: 204 })
  })

  it('CR61 the second decision answers 409 and keeps the first', () => {
    decide('sol-01', { camposAprovados: ['telefone'], motivo: null })

    expect(decide('sol-01', { camposAprovados: [], motivo: REASON })).toEqual(
      refusalOf(
        409,
        'SolicitacaoJaDecididaException',
        'Esta solicitação já foi decidida.'
      )
    )
    const [latest] = listOf({ situacao: 'decidida' })
    expect(latest?.decisao?.resultado).toBe('aprovada')
  })

  it('CR61 approving an e-mail in use answers 409 and stays pending', () => {
    answer('POST', '/core/pessoas', {
      body: { ...PERSON_INPUT, email: 'exemplo04@example.test' }
    })

    expect(
      decide('sol-04', { camposAprovados: ['email'], motivo: null })
    ).toEqual(
      refusalOf(409, 'EmailEmUsoException', 'Este e-mail já está em uso')
    )
    expect(idsOf(listOf())).toContain('sol-04')
  })

  it('CR61 the bulk approval answers 200 with what failed in falhas', () => {
    answer('POST', '/core/pessoas', {
      body: { ...PERSON_INPUT, email: 'exemplo04@example.test' }
    })

    const res = approveAll([
      'sol-01',
      'sol-03',
      'sol-04',
      'sol-11',
      'nao-existe',
      'sol-05'
    ])

    expect(res.status).toBe(200)
    expect(data<BulkApproval>(res)).toEqual({
      aprovadas: ['sol-01', 'sol-05'],
      falhas: [
        {
          idSolicitacao: 'sol-03',
          mensagem: 'Pedidos de vários campos são revisados um a um.'
        },
        { idSolicitacao: 'sol-04', mensagem: 'Este e-mail já está em uso' },
        {
          idSolicitacao: 'sol-11',
          mensagem: 'Esta solicitação já foi decidida.'
        },
        {
          idSolicitacao: 'nao-existe',
          mensagem: 'Solicitação não encontrada.'
        }
      ]
    })
    expect(summaryOf().total).toBe(8)
  })

  it.each([
    ['none', []],
    ['101', Array.from({ length: 101 }, (_, i) => `sol-${i}`)],
    ['no list', undefined]
  ])('CR61 the bulk approval with %s answers 400', (_case, ids) => {
    expect(approveAll(ids)).toEqual(
      refusalOf(400, 'BusinessException', 'Informe de 1 a 100 solicitações.')
    )
  })

  it.each([
    ['GET', SUMMARY_PATH],
    ['GET', LIST_PATH],
    ['GET', `${LIST_PATH}/sol-01`],
    ['POST', `${LIST_PATH}/sol-01/decisao`],
    ['POST', BULK_PATH]
  ])('CR61 %s %s without a bearer answers the guard 401', (method, path) => {
    expect(answer(method, path)).toEqual({
      status: 401,
      body: { message: 'Unauthorized', statusCode: 401 }
    })
  })
})

describe('the change requests of the seed — criterion 62', () => {
  const split = (requests: RawRequest[]) => ({
    pending: requests.filter(item => !item.decisao),
    decided: requests.filter(item => item.decisao)
  })
  const ageOf = (item: RawRequest) =>
    (Date.now() - Date.parse(item.enviadaEm)) / DAY

  it('CR62 holds 10 pending with the required cases', () => {
    const { pending } = split(createSeed().solicitacoes)
    const changes = pending.flatMap(item => item.alteracoes)
    const ages = pending.map(ageOf).map(Math.floor)

    expect(pending.filter(item => item.tipo === 'perfil')).toHaveLength(8)
    expect(pending.filter(item => item.tipo === 'gc')).toHaveLength(2)
    expect(pending.map(item => item.alteracoes.length).sort()).toEqual([
      1, 1, 1, 1, 1, 1, 1, 1, 1, 3
    ])
    expect(Math.max(...ages)).toBe(9)
    expect(ages.filter(age => age > 7)).toHaveLength(1)
    expect(changes.filter(item => item.alteradoNoPainelEm)).toHaveLength(1)
    expect(changes.filter(item => item.atual === null)).toHaveLength(1)
    expect(changes.filter(item => item.novo === null)).toHaveLength(1)
    expect(
      changes.filter(item => item.campo === 'estadoCivil' && item.novo?.conjuge)
    ).toHaveLength(1)
  })

  it('CR62 the conflict happened after the request was sent', () => {
    const conflict = createSeed().solicitacoes.find(item =>
      item.alteracoes.some(change => change.alteradoNoPainelEm)
    )
    const changedAt = conflict?.alteracoes[0]?.alteradoNoPainelEm ?? ''

    expect(Date.parse(changedAt)).toBeGreaterThan(
      Date.parse(conflict?.enviadaEm ?? '')
    )
    expect(Date.parse(changedAt)).toBeLessThan(Date.now())
  })

  it('CR62 holds 17 decided, one of a GC outside the carteira', () => {
    const seed = createSeed()
    const { decided } = split(seed.solicitacoes)

    expect(decided).toHaveLength(17)
    expect(
      decided.some(
        item => item.tipo === 'gc' && !seed.carteiraMentor.includes(item.idAlvo)
      )
    ).toBe(true)
    expect(new Set(decided.map(item => item.decisao?.resultado))).toEqual(
      new Set(['aprovada', 'recusada', 'parcial'])
    )
    for (const { decisao, enviadaEm } of decided) {
      const decidedAt = Date.parse(decisao?.decididaEm ?? '')
      expect(decidedAt).toBeGreaterThan(Date.parse(enviadaEm))
      expect(decidedAt).toBeLessThan(Date.now())
    }
  })

  it('CR62 the dates follow the clock', () => {
    jest.setSystemTime(NOW.getTime() + 40 * DAY)

    expect(
      Math.floor(
        Math.max(...split(createSeed().solicitacoes).pending.map(ageOf))
      )
    ).toBe(9)
  })

  it('CR62 every name is obviously fake', () => {
    for (const item of createSeed().solicitacoes) {
      expect(item.titulo).toMatch(
        item.tipo === 'gc' ? /^GC Exemplo \d$/ : /^Pessoa Exemplo \d{2}$/
      )
      expect(item.solicitante.nome).toMatch(/^Pessoa Exemplo \d{2}$/)
      for (const change of item.alteracoes) {
        if (change.campo === 'email')
          expect(change.novo).toMatch(/@example\.test$/)
        if (change.campo === 'estadoCivil' && change.novo?.conjuge)
          expect(change.novo.conjuge.nome).toMatch(/^Pessoa Exemplo \d{2}$/)
      }
    }
  })
})

describe('the role of a mock session — criterion 63', () => {
  const rolesOf = (session: Record<string, string>) =>
    JSON.parse(
      Buffer.from(
        session.accessToken?.split('.')[1] ?? '',
        'base64url'
      ).toString('utf8')
    ).roles

  it.each([
    ['secretaria@example.test', ['secretaria']],
    ['mentor@example.test', ['mentor']],
    ['secretaria-mentor@example.test', ['secretaria', 'mentor']],
    ['qualquer@example.test', ['admin']]
  ])('CR63 %s signs in and renews as %j', (email, roles) => {
    const session = data<Record<string, string>>(
      answer('POST', '/auth/login', { body: { email, senha: 'senhaFake123' } })
    )
    expect(rolesOf(session)).toEqual(roles)
    expect(
      session.refreshToken?.startsWith(`mock-refresh-${roles.join('+')}-`)
    ).toBe(true)

    const renew = (refreshToken: unknown) =>
      data<Record<string, string>>(
        answer('POST', '/auth/refresh', { body: { refreshToken } })
      )
    const first = renew(session.refreshToken)
    const second = renew(first.refreshToken)
    expect([rolesOf(first), rolesOf(second)]).toEqual([roles, roles])
  })
})

describe('the scope of each role — criterion 64', () => {
  const SECRETARIA = bearerWith('secretaria')
  const MENTOR = bearerWith('mentor')
  const APPROVE = { camposAprovados: ['diaHorario'], motivo: null }

  it('CR64 secretaria reads only profile requests', () => {
    expect(summaryOf(SECRETARIA)).toMatchObject({
      total: 8,
      dePerfil: 8,
      deGc: 0
    })
    for (const situacao of ['pendente', 'decidida']) {
      const kinds = listOf({ situacao }, SECRETARIA).map(item => item.tipo)
      expect(new Set(kinds)).toEqual(new Set(['perfil']))
    }
  })

  it('CR64 mentor reads only the GCs of the carteira', () => {
    expect(summaryOf(MENTOR)).toMatchObject({ total: 2, dePerfil: 0, deGc: 2 })
    expect(idsOf(listOf({}, MENTOR))).toEqual(['sol-02', 'sol-07'])
    const decided = listOf({ situacao: 'decidida' }, MENTOR)
    expect(decided.map(item => item.titulo).sort()).toEqual([
      'GC Exemplo 1',
      'GC Exemplo 2',
      'GC Exemplo 3'
    ])
  })

  it('N34 secretaria with mentor reads every profile request and the carteira', () => {
    const both = bearerWith('secretaria', 'mentor')
    expect(summaryOf(both)).toMatchObject({ total: 10, dePerfil: 8, deGc: 2 })
    // invariant: sol-21 is of a GC outside the carteira.
    expect(answer('GET', `${LIST_PATH}/sol-21`, { headers: both })).toEqual(
      GUARD_403
    )
    expect(
      data<{ escopo: unknown }>(
        answer('GET', '/admin/inicio/atrasados', { headers: both })
      ).escopo
    ).toEqual(
      data<{ escopo: unknown }>(
        answer('GET', '/admin/inicio/atrasados', { headers: MENTOR })
      ).escopo
    )
  })

  it('CR64 admin reads both, also with mentor accumulated', () => {
    for (const headers of [BEARER, bearerWith('mentor', 'admin')])
      expect(summaryOf(headers)).toMatchObject({
        total: 10,
        dePerfil: 8,
        deGc: 2
      })
  })

  it.each([
    ['secretaria', SECRETARIA, 'sol-02'],
    ['mentor', MENTOR, 'sol-01'],
    ['mentor, GC outside the carteira', MENTOR, 'sol-21']
  ])(
    'CR64 %s gets 403 from the detail and the decision out of scope',
    (_role, headers, id) => {
      expect(answer('GET', `${LIST_PATH}/${id}`, { headers })).toEqual(
        GUARD_403
      )
      expect(decide(id, APPROVE, headers)).toEqual(GUARD_403)
    }
  )

  it('CR64 out of scope in the bulk approval is a falha, and stays pending', () => {
    expect(
      data<BulkApproval>(approveAll(['sol-01', 'sol-02'], MENTOR))
    ).toEqual({
      aprovadas: ['sol-02'],
      falhas: [
        {
          idSolicitacao: 'sol-01',
          mensagem: 'Acesso restrito para este perfil'
        }
      ]
    })
    expect(idsOf(listOf())).toContain('sol-01')
  })

  it.each([
    ['GET', SUMMARY_PATH],
    ['GET', LIST_PATH],
    ['GET', `${LIST_PATH}/sol-01`],
    ['POST', `${LIST_PATH}/sol-01/decisao`],
    ['POST', BULK_PATH]
  ])('CR64 lider gets 403 from %s %s', (method, path) => {
    expect(answer(method, path, { headers: bearerWith('lider') })).toEqual(
      GUARD_403
    )
  })
})

describe('the search — Unresolved 14', () => {
  it('CR77 finds by titulo without case or accents, in both lists', () => {
    const first = db.solicitacoes.find(item => item.idSolicitacao === 'sol-01')
    if (!first) throw new Error('the seed has no sol-01')
    first.titulo = 'Pessôa Exêmplo Acentuada'

    expect(idsOf(listOf({ busca: 'PESSOA exemplo acentuada' }))).toEqual([
      'sol-01'
    ])
    expect(idsOf(listOf({ busca: 'gc exemplo 2' }))).toEqual(['sol-07'])
    expect(listOf({ busca: 'gc exemplo', situacao: 'decidida' })).toHaveLength(
      4
    )
    expect(listOf({ busca: '   ' })).toHaveLength(10)
  })

  it('CR77 does not find by who asked', () => {
    const asked = listOf().find(item => item.idSolicitacao === 'sol-10')

    expect(asked?.solicitante.nome).toBe('Pessoa Exemplo 20')
    expect(listOf({ busca: 'Pessoa Exemplo 20' })).toEqual([])
  })
})

describe('settings routes', () => {
  type RawUser = {
    idPessoa: string
    nome: string
    papeis: string[]
    carteira: string[]
    voce: boolean
  }
  type RawInvite = {
    idConvite: string
    email: string
    papeis: string[]
    situacao: string
    expiraEm: string
  }
  const ADMIN = { headers: bearerWith('admin') }
  const as = (body: unknown) => ({ ...ADMIN, body })
  const access = (id: string) => `/admin/usuarios/${id}/acesso`
  const list = () =>
    data<{ usuarios: RawUser[]; convites: RawInvite[] }>(
      answer('GET', '/admin/usuarios', ADMIN)
    )
  const userOf = (id: string) =>
    list().usuarios.find(user => user.idPessoa === id)
  const errorOf = (response: MockResponse) => [
    response.status,
    (response.body as { error: string }).error
  ]
  const DAY = 24 * 60 * 60 * 1000

  it('ST22 lists users by name, then pending and expired invites', () => {
    const { usuarios, convites } = list()

    expect(usuarios.map(({ nome }) => nome)).toEqual([
      'Admin Exemplo',
      'Bruna Exemplo',
      'Mentor Exemplo',
      'Nova Mentora Exemplo',
      'Secretaria Exemplo',
      'Secretária Mentora Exemplo'
    ])
    expect(usuarios.filter(({ voce }) => voce)).toHaveLength(1)
    expect(usuarios.flatMap(({ papeis }) => papeis)).not.toContain('lider')
    expect(convites.map(({ situacao }) => situacao)).toEqual([
      'pendente',
      'expirado'
    ])
  })

  it('ST12 saves the profile at once; ST13 refuses an e-mail in use', () => {
    const input = {
      nome: 'Admin Novo Exemplo',
      telefone: '11900000098',
      email: 'novo@example.test'
    }

    expect(answer('PATCH', '/admin/perfil', as(input)).status).toBe(200)
    expect(userOf('pessoa-admin')?.nome).toBe('Admin Novo Exemplo')
    expect(
      errorOf(
        answer(
          'PATCH',
          '/admin/perfil',
          as({ ...input, email: 'mentor@example.test' })
        )
      )
    ).toEqual([409, 'EmailEmUsoException'])
    expect(
      answer('PATCH', '/admin/perfil', as({ ...input, nome: ' ' })).status
    ).toBe(400)
  })

  it('ST18 refuses the wrong password; ST17 a weak one; ST19 renews', () => {
    const change = (senhaAtual: string, novaSenha: string) =>
      answer('POST', '/admin/perfil/senha', as({ senhaAtual, novaSenha }))

    expect(errorOf(change('errada', 'nova-fake-1'))).toEqual([
      422,
      'SenhaAtualIncorretaException'
    ])
    expect(errorOf(change('atual', 'curta1'))).toEqual([
      422,
      'SenhaFracaException'
    ])
    expect(data(change('atual', 'nova-fake-1'))).toMatchObject({
      accessToken: expect.any(String),
      refreshToken: expect.any(String)
    })
  })

  it('ST36 invites an unknown e-mail for 7 days (ST40)', () => {
    const created = answer(
      'POST',
      '/admin/convites',
      as({ email: 'desconhecido@example.test', papeis: ['mentor'] })
    )

    expect(created.status).toBe(201)
    expect(Object.keys(data(created)).sort()).toEqual([
      'email',
      'expiraEm',
      'idConvite',
      'papeis',
      'situacao'
    ])
    expect(Date.parse(data<RawInvite>(created).expiraEm)).toBe(
      NOW.getTime() + 7 * DAY
    )
    const situation = () =>
      list().convites.find(({ email }) => email === 'desconhecido@example.test')
        ?.situacao
    jest.setSystemTime(NOW.getTime() + 7 * DAY - 1000)
    expect(situation()).toBe('pendente')
    jest.setSystemTime(NOW.getTime() + 7 * DAY)
    expect(situation()).toBe('expirado')
  })

  it('ST37 refuses who already has access; ST38 replaces an open invite', () => {
    const invite = (email: string, papeis: string[]) =>
      answer('POST', '/admin/convites', as({ email, papeis }))

    expect(errorOf(invite('MENTOR@example.test', ['admin']))).toEqual([
      409,
      'AcessoExistenteException'
    ])
    const again = data<RawInvite>(
      invite('convite-pendente@example.test', ['admin', 'mentor'])
    )
    const rows = list().convites.filter(
      ({ email }) => email === 'convite-pendente@example.test'
    )
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({
      idConvite: again.idConvite,
      papeis: ['admin', 'mentor']
    })
    expect(again.idConvite).not.toBe('convite-pendente')
  })

  it.each([[[]], [['lider']], ['admin']])(
    'ST33 / ST49 refuses the roles %j',
    papeis => {
      expect(
        answer(
          'POST',
          '/admin/convites',
          as({ email: 'x@example.test', papeis })
        ).status
      ).toBe(400)
      expect(
        answer(
          'PUT',
          access('usuario-secretaria'),
          as({ papeis, carteira: [] })
        ).status
      ).toBe(400)
    }
  )

  it('ST48 an edit keeps Líder; ST47 the carteira follows Mentor', () => {
    const edit = (papeis: string[], carteira: string[]) =>
      answer('PUT', access('usuario-mentor-lider'), as({ papeis, carteira }))
    const raw = () =>
      db.usuarios.find(user => user.idPessoa === 'usuario-mentor-lider')

    expect(data<RawUser>(edit(['mentor'], ['gc-1', 'gc-5']))).toMatchObject({
      papeis: ['mentor'],
      carteira: ['gc-1', 'gc-5']
    })
    expect(raw()?.papeis).toEqual(['mentor', 'lider'])
    expect(data<RawUser>(edit(['secretaria'], ['gc-1'])).carteira).toEqual([])
    expect(raw()?.papeis).toEqual(['secretaria', 'lider'])
    expect(edit(['mentor'], ['gc-inexistente']).status).toBe(400)
  })

  it('ST52 one GC in two carteiras, and the mentor session follows its own', () => {
    for (const id of ['usuario-mentor', 'usuario-secretaria-mentor'])
      answer('PUT', access(id), as({ papeis: ['mentor'], carteira: ['gc-6'] }))

    expect(userOf('usuario-mentor')?.carteira).toEqual(['gc-6'])
    expect(userOf('usuario-secretaria-mentor')?.carteira).toEqual(['gc-6'])
    expect(db.carteiraMentor).toEqual(['gc-6'])
  })

  it('ST54 deactivating leaves the list, keeps Líder; ST58 then 204', () => {
    const remove = () => answer('DELETE', access('usuario-admin-lider'), ADMIN)

    expect(remove().status).toBe(200)
    expect(userOf('usuario-admin-lider')).toBeUndefined()
    expect(
      db.usuarios.find(user => user.idPessoa === 'usuario-admin-lider')?.papeis
    ).toEqual(['lider'])
    expect(remove().status).toBe(204)
  })

  it.each(['convite-pendente', 'convite-expirado'])(
    'ST55 resending %s gives 7 new days',
    id => {
      const sent = answer('POST', `/admin/convites/${id}/reenviar`, ADMIN)

      expect(data(sent)).toMatchObject({
        situacao: 'pendente',
        expiraEm: new Date(NOW.getTime() + 7 * DAY).toISOString()
      })
    }
  )

  it('ST56 revokes a pending invite; ST58 a gone one is 204, an expired 409', () => {
    const revoke = (id: string) =>
      answer('DELETE', `/admin/convites/${id}`, ADMIN)

    expect(revoke('convite-pendente').status).toBe(200)
    expect(list().convites).toHaveLength(1)
    expect(revoke('convite-pendente').status).toBe(204)
    expect(
      answer('POST', '/admin/convites/convite-pendente/reenviar', ADMIN).status
    ).toBe(204)
    expect(errorOf(revoke('convite-expirado'))).toEqual([
      409,
      'ConviteExpiradoException'
    ])
  })

  it('ST62 nobody changes or removes their own access', () => {
    for (const method of ['PUT', 'DELETE'])
      expect(
        answer(
          method,
          access('pessoa-admin'),
          as({ papeis: ['mentor'], carteira: [] })
        )
      ).toMatchObject({
        status: 409,
        body: { message: 'Você não pode mudar o próprio acesso.' }
      })
    expect(userOf('pessoa-admin')?.papeis).toEqual(['admin'])
  })

  it.each([
    ['GET', '/admin/usuarios'],
    ['PUT', '/admin/usuarios/usuario-mentor/acesso'],
    ['DELETE', '/admin/usuarios/usuario-mentor/acesso'],
    ['POST', '/admin/convites'],
    ['POST', '/admin/convites/convite-pendente/reenviar'],
    ['DELETE', '/admin/convites/convite-pendente']
  ])('ST60 %s %s is 403 for who is not an administrator', (method, path) => {
    for (const roles of [['mentor'], ['secretaria', 'mentor'], ['lider']])
      expect(
        answer(method, path, { headers: bearerWith(...roles), body: {} }).status
      ).toBe(403)
  })
})

describe('login attempts — SI8 and SI9', () => {
  const enter = (email: string, senha: string) =>
    answer('POST', '/auth/login', { body: { email, senha } })
  const fail = (email: string, times: number) =>
    Array.from({ length: times }, () => enter(email, WRONG_MOCK_PASSWORD)).at(
      -1
    )

  it('SI8 counts down per e-mail, account or not, up to 1 on the 4th', () => {
    const left = [1, 2, 3, 4].map(
      () => enter('Ninguem@example.test ', WRONG_MOCK_PASSWORD).body
    )

    expect(left).toEqual(
      [4, 3, 2, 1].map(tentativasRestantes => ({
        error: 'CredencialInvalidaException',
        message: 'E-mail ou senha inválidos.',
        tentativasRestantes
      }))
    )
    expect(fail('outra@example.test', 1)?.body).toMatchObject({
      tentativasRestantes: 4
    })
  })

  it('SI9 the 5th answers 423 for 15 minutes, even with the right password', () => {
    const email = 'ninguem@example.test'
    const bloqueadoAte = new Date(NOW.getTime() + 15 * 60_000).toISOString()

    expect(fail(email, 5)).toMatchObject({
      status: 423,
      body: { bloqueadoAte }
    })
    expect(enter(email, 'senhaFake123')).toMatchObject({
      status: 423,
      body: { bloqueadoAte }
    })
    expect(enter('outra@example.test', 'senhaFake123').status).toBe(200)

    jest.setSystemTime(NOW.getTime() + 15 * 60_000)
    expect(fail(email, 1)?.body).toMatchObject({ tentativasRestantes: 4 })
  })

  it('SI8 a login that works starts the count again', () => {
    fail('a@example.test', 3)
    expect(enter('a@example.test', 'senhaFake123').status).toBe(200)
    expect(fail('a@example.test', 1)?.body).toMatchObject({
      tentativasRestantes: 4
    })
  })

  it('SI9 a new password lifts the block', () => {
    fail('senha-valida@example.test', 5)
    answer('POST', '/auth/redefinir-senha', {
      body: { token: 'senha-valida', senha: 'senhaFake123' }
    })

    expect(enter('senha-valida@example.test', 'senhaFake123').status).toBe(200)
  })
})

describe('password links — SI16 and SI22', () => {
  const open = (token: string) =>
    answer('GET', `/auth/recuperacao-senha/${token}`)
  const ask = (email: string) =>
    answer('POST', '/auth/recuperacao-senha', { body: { email } })

  it('SI16 answers the same 202 to any e-mail, without the link', () => {
    const empty = { status: 202, body: { data: {} } }
    expect(ask('admin@example.test')).toEqual(empty)
    expect(ask('ninguem@example.test')).toEqual(empty)
  })

  it('SI16 a new link lasts 1 hour and ends the one before it', () => {
    ask('admin@example.test')
    ask('admin@example.test')
    const [first, second] = db.linksDeSenha.slice(-2)

    expect(open(first?.token ?? '').status).toBe(410)
    expect(open(second?.token ?? '').status).toBe(200)
    jest.setSystemTime(NOW.getTime() + 60 * 60_000)
    expect(open(second?.token ?? '').status).toBe(410)
  })

  it.each([
    ['senha-expirada', 410, 'TokenExpiradoException'],
    ['senha-usada', 409, 'TokenJaUtilizadoException'],
    ['outro', 422, 'TokenInvalidoException']
  ])('SI22 %s answers %i on opening and on saving', (token, status, error) => {
    const refusal = { status, body: { error } }
    expect(open(token)).toMatchObject(refusal)
    expect(
      answer('POST', '/auth/redefinir-senha', {
        body: { token, senha: 'senhaFake123' }
      })
    ).toMatchObject(refusal)
  })

  it('SI22 saves once; a weak password does not spend the link', () => {
    const save = (senha: string) =>
      answer('POST', '/auth/redefinir-senha', {
        body: { token: 'senha-valida', senha }
      })

    expect(save('curta')).toMatchObject({
      status: 422,
      body: { error: 'SenhaFracaException' }
    })
    expect(save('senhaFake123')).toEqual({ status: 200, body: {} })
    expect(save('senhaFake123').status).toBe(409)
  })
})

describe('invite links — SI30 to SI36', () => {
  const open = (token: string) => answer('GET', `/auth/convites/${token}`)
  const accept = (token: string, extra: object = {}) =>
    answer('POST', '/auth/ativar-conta', {
      body: { token, senha: 'senhaFake123', nome: 'Pessoa Exemplo', ...extra }
    })
  const ADMIN = { headers: bearerWith('admin') }
  const invite = (email: string, papeis: string[]) =>
    data<{ idConvite: string }>(
      answer('POST', '/admin/convites', { ...ADMIN, body: { email, papeis } })
    ).idConvite

  it('SI30 gives the e-mail, the roles and the name of who has a record', () => {
    expect(data(open('convite-pendente'))).toEqual({
      email: 'convite-pendente@example.test',
      nomePessoa: null,
      papeis: ['secretaria']
    })
    const id = invite('pessoa01@example.test', ['secretaria', 'mentor'])
    expect(data(open(id))).toEqual({
      email: 'pessoa01@example.test',
      nomePessoa: db.pessoas[0]?._nome,
      papeis: ['mentor', 'secretaria']
    })
  })

  it('SI30 creates the access with the roles of the invite, kept on renewal', () => {
    const id = invite('pessoa01@example.test', ['secretaria', 'mentor'])
    const session = data<Record<string, string>>(accept(id))
    const renewed = data<Record<string, string>>(
      answer('POST', '/auth/refresh', {
        body: { refreshToken: session.refreshToken }
      })
    )

    for (const { accessToken } of [session, renewed])
      expect(
        JSON.parse(
          Buffer.from(accessToken?.split('.')[1] ?? '', 'base64url').toString()
        ).roles
      ).toEqual(['mentor', 'secretaria'])
    const users = data<{ usuarios: Array<{ email: string; nome: string }> }>(
      answer('GET', '/admin/usuarios', ADMIN)
    ).usuarios
    expect(
      users.find(({ email }) => email === 'pessoa01@example.test')?.nome
    ).toBe('Pessoa Exemplo')
    expect(accept(id).status).toBe(409)
  })

  it.each([
    ['convite-expirado', 410, 'TokenExpiradoException'],
    ['convite-usado', 409, 'TokenJaUtilizadoException'],
    ['convite-cancelado', 410, 'ConviteCanceladoException'],
    ['outro', 422, 'TokenInvalidoException']
  ])('SI31 SI32 SI33 SI34 %s answers %i twice', (token, status, error) => {
    const refusal = { status, body: { error } }
    expect(open(token)).toMatchObject(refusal)
    expect(accept(token)).toMatchObject(refusal)
  })

  it('SI33 an invite revoked in the settings opens as cancelled', () => {
    answer('DELETE', '/admin/convites/convite-pendente', ADMIN)

    expect(open('convite-pendente').body).toMatchObject({
      error: 'ConviteCanceladoException'
    })
  })

  it('SI36 refuses a missing name, a weak password and an active account', () => {
    expect(accept('convite-pendente', { nome: ' ' }).status).toBe(400)
    expect(accept('convite-pendente', { senha: 'curta1' }).status).toBe(422)
    db.usuarios.push({
      idPessoa: 'usuario-lider',
      nome: 'Líder Exemplo',
      email: 'convite-pendente@example.test',
      papeis: ['lider'],
      carteira: []
    })
    expect(accept('convite-pendente')).toMatchObject({
      status: 409,
      body: { error: 'CredencialJaAtivadaException' }
    })
  })
})
