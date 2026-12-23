import { VISITOR_ERRORS, visitorSchema } from './visitorSchema'

// invariant: synthetic data only (constitution, Principle V).
const TODAY = '2026-12-14'

const filled = {
  nome: 'Visitante Exemplo 07',
  telefone: '(11) 98000-0007',
  email: '',
  bairro: '',
  primeiraVisita: TODAY,
  idGc: null
}

const messagesOf = (values: typeof filled | Record<string, unknown>) => {
  const result = visitorSchema(TODAY).safeParse(values)
  if (result.success) return {}
  return Object.fromEntries(
    result.error.issues.map(issue => [issue.path.join('.'), issue.message])
  )
}

describe('visitorSchema', () => {
  it('C34 empty Nome, Telefone and Primeira visita give their three messages', () => {
    expect(
      messagesOf({
        ...filled,
        nome: '',
        telefone: '',
        primeiraVisita: null
      })
    ).toEqual({
      nome: 'Informe o nome.',
      telefone: 'Informe DDD e número.',
      primeiraVisita: 'Informe a data da primeira visita.'
    })
  })

  it('C34 a name of blanks is empty', () => {
    expect(messagesOf({ ...filled, nome: '   ' })).toEqual({
      nome: VISITOR_ERRORS.name
    })
  })

  it('C35 a first visit tomorrow is in the future', () => {
    expect(messagesOf({ ...filled, primeiraVisita: '2026-12-15' })).toEqual({
      primeiraVisita: 'A primeira visita não pode ser no futuro.'
    })
  })

  it.each(['31/02/2026', '10/1'])(
    'the refused text "%s" of the DateField is an invalid date',
    primeiraVisita => {
      expect(messagesOf({ ...filled, primeiraVisita })).toEqual({
        primeiraVisita: 'Data inválida.'
      })
    }
  )

  it("refuses the visitor's closed GC, and takes another one or none", () => {
    const schema = visitorSchema(TODAY, 'gc-9')
    const closed = schema.safeParse({ ...filled, idGc: 'gc-9' })

    expect(closed.error?.issues).toMatchObject([
      { path: ['idGc'], message: 'GC inexistente ou inativo' }
    ])
    expect(schema.safeParse({ ...filled, idGc: 'gc-1' }).success).toBe(true)
    expect(schema.safeParse({ ...filled, idGc: '' }).success).toBe(true)
  })

  it('C35 a first visit today is accepted', () => {
    expect(messagesOf(filled)).toEqual({})
  })

  it('reads the fields as the contract body: phone digits, blanks as null', () => {
    expect(
      visitorSchema(TODAY).parse({
        ...filled,
        email: ' visitante07@example.test ',
        idGc: ''
      })
    ).toEqual({
      nome: 'Visitante Exemplo 07',
      telefone: '11980000007',
      email: 'visitante07@example.test',
      bairro: null,
      primeiraVisita: TODAY,
      idGc: null
    })
  })
})
