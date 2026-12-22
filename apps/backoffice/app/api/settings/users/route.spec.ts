import { GET } from './route'
import { DELETE, PUT } from './[id]/route'
import { json, mockBackend } from '~/test/backend'
import { signedInStore } from '~/test/routeSession'
import type { FakeCookieStore } from '~/test/session'

let mockCookies: FakeCookieStore

jest.mock('next/headers', () => ({
  cookies: async () => mockCookies.store
}))

const LIST = '/admin/usuarios'
const ACCESS = '/admin/usuarios/usuario-1/acesso'

const RAW_USER = {
  idPessoa: 'usuario-1',
  nome: 'Pessoa Exemplo 1',
  email: 'pessoa1@example.test',
  papeis: ['mentor', 'admin'],
  carteira: ['gc-1'],
  voce: false
}
const USER = {
  id: 'usuario-1',
  name: 'Pessoa Exemplo 1',
  email: 'pessoa1@example.test',
  roles: ['admin', 'mentor'],
  groupIds: ['gc-1'],
  isSelf: false
}
const RAW_INVITE = {
  idConvite: 'convite-1',
  email: 'convite1@example.test',
  papeis: ['secretaria'],
  situacao: 'pendente',
  expiraEm: '2999-01-01T00:00:00Z'
}

const context = { params: Promise.resolve({ id: 'usuario-1' }) }
const put = (body: unknown) =>
  PUT(
    new Request('http://localhost/api/settings/users/usuario-1', {
      method: 'PUT',
      body: JSON.stringify(body)
    }),
    context
  )
const remove = () => DELETE(new Request('http://localhost/'), context)

beforeEach(async () => {
  mockCookies = await signedInStore()
})
afterEach(() => jest.restoreAllMocks())

describe('GET /api/settings/users', () => {
  it('ST41 translates the list and drops link, token and any other field', async () => {
    mockBackend({
      [LIST]: [
        () =>
          json({
            data: {
              usuarios: [{ ...RAW_USER, cpf: '00000000000' }],
              convites: [
                { ...RAW_INVITE, link: 'https://x.test/abc', token: 'tok-fake' }
              ]
            }
          })
      ]
    })

    await expect((await GET()).json()).resolves.toEqual({
      data: {
        users: [USER],
        invites: [
          {
            id: 'convite-1',
            email: 'convite1@example.test',
            roles: ['secretaria'],
            status: 'pending'
          }
        ]
      }
    })
  })

  it.each([
    ['no lists', {}],
    ['a role of the App', { usuarios: [{ ...RAW_USER, papeis: ['lider'] }] }],
    ['no role', { usuarios: [{ ...RAW_USER, papeis: [] }] }],
    ['no carteira', { usuarios: [{ ...RAW_USER, carteira: null }] }],
    ['no voce', { usuarios: [{ ...RAW_USER, voce: undefined }] }],
    ['another status', { convites: [{ ...RAW_INVITE, situacao: 'aceito' }] }],
    ['a null item', { convites: [null] }]
  ])('ST61 %s is a 502', async (_case, part) => {
    const data =
      Object.keys(part).length > 0
        ? { usuarios: [], convites: [], ...part }
        : part
    mockBackend({ [LIST]: [() => json({ data })] })

    expect((await GET()).status).toBe(502)
  })

  it('ST60 passes the 403', async () => {
    mockBackend({ [LIST]: [() => json({ message: 'Proibido.' }, 403)] })

    expect((await GET()).status).toBe(403)
  })
})

describe('PUT /api/settings/users/[id]', () => {
  it('ST47 sends roles and carteira in one call', async () => {
    const { callsTo } = mockBackend({
      [ACCESS]: [() => json({ data: RAW_USER })]
    })

    const res = await put({ roles: ['mentor', 'admin'], groupIds: ['gc-1'] })

    await expect(res.json()).resolves.toEqual({ data: USER })
    expect(callsTo(ACCESS)).toHaveLength(1)
    expect(JSON.parse(String(callsTo(ACCESS)[0]?.[1]?.body))).toEqual({
      papeis: ['admin', 'mentor'],
      carteira: ['gc-1']
    })
  })

  it('ST47 empties the carteira of who is not a mentor', async () => {
    const { callsTo } = mockBackend({
      [ACCESS]: [() => json({ data: { ...RAW_USER, papeis: ['admin'] } })]
    })

    await put({ roles: ['admin'], groupIds: ['gc-1'] })

    expect(JSON.parse(String(callsTo(ACCESS)[0]?.[1]?.body))).toEqual({
      papeis: ['admin'],
      carteira: []
    })
  })

  it.each([
    { roles: [], groupIds: [] },
    { roles: ['lider'], groupIds: [] },
    { roles: ['admin'] },
    { roles: ['mentor'], groupIds: [1] },
    null
  ])('ST49 answers 400 to %j without calling the backend', async body => {
    const { fetchSpy } = mockBackend({})

    expect((await put(body)).status).toBe(400)
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('ST58 passes a 204 and a 409', async () => {
    const refusal = { error: 'AcessoProprioException', message: 'Não pode.' }
    mockBackend({
      [ACCESS]: [
        () => new Response(null, { status: 204 }),
        () => json(refusal, 409)
      ]
    })
    const input = { roles: ['admin'], groupIds: [] }

    expect((await put(input)).status).toBe(204)
    const refused = await put(input)
    expect(refused.status).toBe(409)
    await expect(refused.json()).resolves.toMatchObject(refusal)
  })
})

describe('DELETE /api/settings/users/[id]', () => {
  it('ST54 tells a removal (200) from nothing to remove (204)', async () => {
    const { callsTo } = mockBackend({
      [ACCESS]: [
        () => json({ data: {} }),
        () => new Response(null, { status: 204 })
      ]
    })

    const removed = await remove()
    expect(removed.status).toBe(200)
    await expect(removed.json()).resolves.toEqual({ data: {} })
    expect((await remove()).status).toBe(204)
    expect(callsTo(ACCESS)[0]?.[1]?.method).toBe('DELETE')
  })
})
