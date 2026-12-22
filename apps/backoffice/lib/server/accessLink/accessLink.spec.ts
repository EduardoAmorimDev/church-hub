import { readInviteLink, readResetLink } from './accessLink'
import { json, mockBackend } from '~/test/backend'

afterEach(() => jest.restoreAllMocks())

const INVITE = {
  email: 'convite@example.test',
  nomePessoa: 'Pessoa Exemplo',
  papeis: ['secretaria', 'mentor']
}
const answerInvite = (body: unknown, status = 200) =>
  mockBackend({ '/auth/convites/t1': [() => json(body, status)] })

describe('readInviteLink', () => {
  it('SI26 reads the e-mail, the name and the roles in order', async () => {
    answerInvite({ data: { ...INVITE, link: 'nunca' } })

    await expect(readInviteLink('t1')).resolves.toEqual({
      kind: 'valid',
      email: 'convite@example.test',
      name: 'Pessoa Exemplo',
      roles: ['mentor', 'secretaria']
    })
  })

  it.each([
    [410, 'TokenExpiradoException', 'expired'],
    [410, 'ConviteCanceladoException', 'cancelled'],
    [409, 'TokenJaUtilizadoException', 'used'],
    [422, 'TokenInvalidoException', 'invalid']
  ])('SI31 SI32 SI33 SI34 %i %s is %s', async (status, error, problem) => {
    answerInvite({ error, message: 'x' }, status)

    await expect(readInviteLink('t1')).resolves.toEqual({
      kind: 'problem',
      problem
    })
  })

  it('SI34 a 204 is an invalid link', async () => {
    mockBackend({
      '/auth/convites/t1': [() => new Response(null, { status: 204 })]
    })

    await expect(readInviteLink('t1')).resolves.toEqual({
      kind: 'problem',
      problem: 'invalid'
    })
  })

  it.each([undefined, '', '.', '..', ['t1', 't2']])(
    'SI34 the token %p is invalid without a call',
    async token => {
      const { fetchSpy } = mockBackend({})

      await expect(readInviteLink(token)).resolves.toEqual({
        kind: 'problem',
        problem: 'invalid'
      })
      expect(fetchSpy).not.toHaveBeenCalled()
    }
  )

  it('SI43 the token cannot leave its place in the backend path', async () => {
    const { fetchSpy } = mockBackend({})

    await readInviteLink('../logout?x=1')

    expect(String(fetchSpy.mock.calls[0]?.[0])).toMatch(
      /\/auth\/convites\/\.\.%2Flogout%3Fx%3D1$/
    )
  })

  it.each([
    ['no data', {}],
    ['no roles', { data: { ...INVITE, papeis: [] } }],
    ['a role outside the Painel', { data: { ...INVITE, papeis: ['lider'] } }],
    ['no name key', { data: { email: 'a@example.test', papeis: ['admin'] } }]
  ])('SI44 a 200 with %s is unavailable', async (_name, body) => {
    answerInvite(body)

    await expect(readInviteLink('t1')).resolves.toEqual({ kind: 'unavailable' })
  })

  it('SI41 a 500 and a backend out of reach are unavailable', async () => {
    answerInvite({ message: 'x' }, 500)
    await expect(readInviteLink('t1')).resolves.toEqual({ kind: 'unavailable' })
    mockBackend({})
    await expect(readInviteLink('t1')).resolves.toEqual({ kind: 'unavailable' })
  })
})

describe('readResetLink', () => {
  const answer = (body: unknown, status = 200) =>
    mockBackend({ '/auth/recuperacao-senha/t1': [() => json(body, status)] })

  it('SI20 a valid link gives nothing about the person to the page', async () => {
    answer({ data: { email: 'pessoa@example.test', nomePessoa: null } })

    await expect(readResetLink('t1')).resolves.toEqual({ kind: 'valid' })
  })

  it('SI44 a 200 off contract is unavailable', async () => {
    answer({ data: { valido: true } })

    await expect(readResetLink('t1')).resolves.toEqual({ kind: 'unavailable' })
  })
})
