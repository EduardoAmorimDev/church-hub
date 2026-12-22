import { POST } from './route'
import { DELETE } from './[id]/route'
import { POST as RESEND } from './[id]/resend/route'
import { json, mockBackend } from '~/test/backend'
import { signedInStore } from '~/test/routeSession'
import type { FakeCookieStore } from '~/test/session'

let mockCookies: FakeCookieStore

jest.mock('next/headers', () => ({
  cookies: async () => mockCookies.store
}))

const INVITES = '/admin/convites'
const ONE = '/admin/convites/convite-1'
const RESENT = '/admin/convites/convite-1/reenviar'

const RAW = {
  idConvite: 'convite-1',
  email: 'convite1@example.test',
  papeis: ['mentor'],
  situacao: 'pendente',
  expiraEm: '2999-01-01T00:00:00Z',
  link: 'https://x.test/abc',
  token: 'tok-fake'
}
const INVITE = {
  id: 'convite-1',
  email: 'convite1@example.test',
  roles: ['mentor'],
  status: 'pending'
}

const context = { params: Promise.resolve({ id: 'convite-1' }) }
const blank = () => new Request('http://localhost/', { method: 'POST' })
const invite = (body: unknown) =>
  POST(
    new Request('http://localhost/api/settings/invites', {
      method: 'POST',
      body: JSON.stringify(body)
    })
  )

beforeEach(async () => {
  mockCookies = await signedInStore()
})
afterEach(() => jest.restoreAllMocks())

describe('/api/settings/invites', () => {
  it('ST41 creates the invite and never hands over its link or token', async () => {
    const { callsTo } = mockBackend({
      [INVITES]: [() => json({ data: RAW }, 201)]
    })

    const res = await invite({
      email: ' convite1@example.test ',
      roles: ['mentor']
    })

    expect(res.status).toBe(201)
    await expect(res.json()).resolves.toEqual({ data: INVITE })
    expect(JSON.parse(String(callsTo(INVITES)[0]?.[1]?.body))).toEqual({
      email: 'convite1@example.test',
      papeis: ['mentor']
    })
  })

  it('ST41 resends without the link or the token', async () => {
    mockBackend({ [RESENT]: [() => json({ data: RAW })] })

    await expect((await RESEND(blank(), context)).json()).resolves.toEqual({
      data: INVITE
    })
  })

  it.each([
    {},
    { email: '', roles: ['mentor'] },
    { email: 'a@example.test', roles: [] },
    { email: 'a@example.test', roles: ['lider'] }
  ])('ST33 answers 400 to %j without calling the backend', async body => {
    const { fetchSpy } = mockBackend({})

    expect((await invite(body)).status).toBe(400)
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('ST56 tells a revoked invite (200) from none (204) and a 409', async () => {
    const refusal = { error: 'ConviteExpiradoException', message: 'Expirou.' }
    mockBackend({
      [ONE]: [
        () => json({ data: {} }),
        () => new Response(null, { status: 204 }),
        () => json(refusal, 409)
      ]
    })

    expect((await DELETE(blank(), context)).status).toBe(200)
    expect((await DELETE(blank(), context)).status).toBe(204)
    const refused = await DELETE(blank(), context)
    expect(refused.status).toBe(409)
    await expect(refused.json()).resolves.toMatchObject(refusal)
  })

  it('ST61 an invite off contract is a 502', async () => {
    mockBackend({
      [INVITES]: [() => json({ data: { ...RAW, papeis: [] } }, 201)],
      [RESENT]: [() => json({ data: {} })]
    })

    expect(
      (await invite({ email: 'a@example.test', roles: ['admin'] })).status
    ).toBe(502)
    expect((await RESEND(blank(), context)).status).toBe(502)
  })
})
