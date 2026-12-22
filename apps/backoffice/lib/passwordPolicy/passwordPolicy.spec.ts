import { z } from 'zod'
import {
  checkNewPassword,
  newPasswordFields,
  passwordProblem
} from './passwordPolicy'

const LENGTH = 'A senha precisa ter 8 caracteres ou mais.'
const MIX = 'A senha precisa ter letra e número.'

describe('passwordProblem', () => {
  it.each([
    ['', LENGTH],
    ['curta12', LENGTH],
    ['somenteletras', MIX],
    ['1234567890', MIX],
    ['senha fake 1', 'A senha não pode ter espaços.'],
    ['senhaFake1', null],
    ['çãõéíúà1', null]
  ])('SI37 "%s" → %p', (password, problem) => {
    expect(passwordProblem(password)).toBe(problem)
  })
})

describe('checkNewPassword', () => {
  it('SI37 shows the mismatch together with the broken rule', () => {
    const result = z
      .object(newPasswordFields)
      .superRefine(checkNewPassword)
      .safeParse({ password: 'curta', confirmation: 'outra' })

    expect(
      result.error?.issues.map(({ message, path }) => [path[0], message])
    ).toEqual([
      ['password', LENGTH],
      ['confirmation', 'As senhas não conferem.']
    ])
  })
})
