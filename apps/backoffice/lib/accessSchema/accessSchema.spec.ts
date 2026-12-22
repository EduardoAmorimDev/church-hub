import {
  createAccessSchema,
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema
} from './accessSchema'

type Result = {
  error?: { issues: ReadonlyArray<{ path: PropertyKey[]; message: string }> }
}
const errorsOf = ({ error }: Result) =>
  error?.issues.map(({ message, path }) => [path[0], message])

describe('the forms of the access pages', () => {
  it('SI3 login', () => {
    expect(
      errorsOf(loginSchema.safeParse({ email: 'x', password: '' }))
    ).toEqual([
      ['email', 'E-mail inválido'],
      ['password', 'Senha obrigatória']
    ])
  })

  it('SI19 forgot password', () => {
    expect(
      errorsOf(forgotPasswordSchema.safeParse({ email: '' }))?.[0]
    ).toEqual(['email', 'E-mail obrigatório'])
  })

  it('SI29 the name comes with the password errors', () => {
    expect(
      errorsOf(
        createAccessSchema.safeParse({
          name: '  ',
          password: 'curta',
          confirmation: 'curta'
        })
      )
    ).toEqual([
      ['name', 'Informe o nome.'],
      ['password', 'A senha precisa ter 8 caracteres ou mais.']
    ])
  })

  it('SI37 accepts a password inside the policy', () => {
    const passwords = { password: 'senhaFake1', confirmation: 'senhaFake1' }
    expect(resetPasswordSchema.safeParse(passwords).success).toBe(true)
  })
})
