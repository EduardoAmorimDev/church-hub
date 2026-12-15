import { createSeed, type MockDb } from '~/mock/db'
import { MOCKED_ROUTES, handle, type MockResponse } from '~/mock/handlers'
import { BEARER, request } from '~/test/mockApi'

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
  it('mocks exactly the 12 ibfc-server endpoints the backoffice consumes', () => {
    expect(MOCKED_ROUTES).toEqual([
      'POST /auth/login',
      'POST /auth/refresh',
      'POST /auth/logout',
      'GET /perfil',
      'GET /admin/membros',
      'GET /admin/membros/exportar',
      'POST /admin/membros/:id/inativar',
      'GET /core/pessoas/:id',
      'POST /core/pessoas',
      'PATCH /core/pessoas/:id',
      'GET /admin/conformidade',
      'POST /admin/cobrancas'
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
    }
  })

  it('C23 a fresh seed carries none of the changes made to another', () => {
    answer('POST', '/core/pessoas', { body: PERSON_INPUT })
    answer('POST', '/admin/membros/pessoa-01/inativar', { headers: BEARER })

    expect(createSeed()).not.toEqual(db)
    expect(createSeed()).toEqual(createSeed())
  })
})
