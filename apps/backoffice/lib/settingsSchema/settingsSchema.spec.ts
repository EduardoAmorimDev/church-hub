import type { ZodType } from 'zod'
import {
  inviteSchema,
  passwordSchema,
  profileSchema,
  SETTINGS_ERRORS
} from './settingsSchema'

function errorsOf(schema: ZodType, value: unknown): Record<string, string> {
  const result = schema.safeParse(value)
  if (result.success) return {}
  return Object.fromEntries(
    result.error.issues.map(({ path, message }) => [path.join('.'), message])
  )
}

const PROFILE = {
  name: 'Pessoa Exemplo 1',
  phone: '(11) 90000-0001',
  email: 'pessoa1@example.test'
}
const password = (newPassword: string, confirmation = newPassword) => ({
  currentPassword: 'atual-fake-1',
  newPassword,
  confirmation
})

describe('settingsSchema', () => {
  it('ST11 trims the profile and keeps only the digits of the phone', () => {
    expect(
      profileSchema.parse({ ...PROFILE, name: '  Pessoa Exemplo 1 ' })
    ).toEqual({ ...PROFILE, phone: '11900000001' })
  })

  it.each([
    ['name', '  ', SETTINGS_ERRORS.name],
    ['phone', '119000000', SETTINGS_ERRORS.phone],
    ['phone', '119000000012', SETTINGS_ERRORS.phone],
    ['email', '', SETTINGS_ERRORS.email],
    ['email', 'pessoa@', SETTINGS_ERRORS.email]
  ])('ST11 %s = %p → its message', (field, value, message) => {
    expect(errorsOf(profileSchema, { ...PROFILE, [field]: value })).toEqual({
      [field]: message
    })
  })

  it.each([
    ['abc1234', 'A senha precisa ter 8 caracteres ou mais.'],
    ['abcdefgh', 'A senha precisa ter letra e número.'],
    ['12345678', 'A senha precisa ter letra e número.'],
    ['abcd 1234', 'A senha não pode ter espaços.']
  ])('ST17 new password %p → %p', (value, message) => {
    expect(errorsOf(passwordSchema, password(value))).toEqual({
      newPassword: message
    })
  })

  it('ST17 accepts 8 characters with letter and number', () => {
    expect(errorsOf(passwordSchema, password('ábcdefg1'))).toEqual({})
  })

  it('ST17 shows every problem at once, the mismatch included', () => {
    expect(
      errorsOf(passwordSchema, {
        currentPassword: '',
        newPassword: 'abc',
        confirmation: 'abd'
      })
    ).toEqual({
      currentPassword: 'Informe a sua senha atual.',
      newPassword: 'A senha precisa ter 8 caracteres ou mais.',
      confirmation: 'As senhas não conferem.'
    })
  })

  it('ST33 an invite needs an e-mail and a role', () => {
    expect(errorsOf(inviteSchema, { email: '', roles: [] })).toEqual({
      email: 'Informe um e-mail válido.',
      roles: 'Escolha pelo menos um papel.'
    })
  })

  it('ST34 accepts several roles and never Líder', () => {
    const email = 'a@example.test'
    expect(
      errorsOf(inviteSchema, { email, roles: ['admin', 'mentor'] })
    ).toEqual({})
    expect(inviteSchema.safeParse({ email, roles: ['lider'] }).success).toBe(
      false
    )
  })
})
