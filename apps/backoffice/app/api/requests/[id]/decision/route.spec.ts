import { POST } from './route'
import { json, mockBackend } from '~/test/backend'
import { fakeRequest } from '~/test/requests'
import { signedInStore } from '~/test/routeSession'
import type { FakeCookieStore } from '~/test/session'

let mockCookies: FakeCookieStore

jest.mock('next/headers', () => ({
  cookies: async () => mockCookies.store
}))

const PATH = '/admin/solicitacoes/sol-fake-01/decisao'
const REASON = 'O dado informado não existe'

const send = (body: unknown) =>
  POST(
    new Request('http://localhost/api/requests/sol-fake-01/decision', {
      method: 'POST',
      body: JSON.stringify(body)
    }),
    { params: Promise.resolve({ id: 'sol-fake-01' }) }
  )

const accepting = () =>
  mockBackend({ [PATH]: [() => json({ data: fakeRequest(1) })] })

const sentBody = ({ callsTo }: ReturnType<typeof mockBackend>) =>
  JSON.parse(String(callsTo(PATH)[0]?.[1]?.body))

beforeEach(async () => {
  mockCookies = await signedInStore()
})

afterEach(() => {
  jest.restoreAllMocks()
})

describe('POST /api/requests/:id/decision — criterion 65', () => {
  it.each([
    [
      {
        camposAprovados: ['telefone'],
        camposRecusados: ['email'],
        motivo: null
      }
    ],
    [{ camposAprovados: [], camposRecusados: ['email'], motivo: '' }],
    [{ camposAprovados: [], camposRecusados: ['email'], motivo: '  \n ' }],
    [{ camposAprovados: ['telefone'], camposRecusados: ['email'] }],
    [{ camposAprovados: [], camposRecusados: [], motivo: null }]
  ])('CR65 %j answers 400 without any backend call', async body => {
    const { fetchSpy } = mockBackend({})

    const res = await send(body)

    expect(res.status).toBe(400)
    await expect(res.json()).resolves.toEqual({
      message: 'Informe o motivo da recusa.'
    })
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('CR65 with a reason the backend gets only camposAprovados and motivo', async () => {
    const backend = accepting()

    const res = await send({
      camposAprovados: ['telefone'],
      camposRecusados: ['email'],
      motivo: REASON
    })

    expect(res.status).toBe(200)
    expect(backend.callsTo(PATH)).toHaveLength(1)
    expect(sentBody(backend)).toEqual({
      camposAprovados: ['telefone'],
      motivo: REASON
    })
  })

  it('CR65 approving every field needs no reason', async () => {
    const backend = accepting()

    const res = await send({
      camposAprovados: ['telefone'],
      camposRecusados: [],
      motivo: null
    })

    expect(res.status).toBe(200)
    expect(sentBody(backend)).toEqual({
      camposAprovados: ['telefone'],
      motivo: null
    })
  })

  it.each([
    ['text', 'aprovar'],
    ['no camposRecusados', { camposAprovados: ['telefone'], motivo: null }],
    [
      'camposAprovados that is no list',
      { camposAprovados: 'telefone', camposRecusados: [], motivo: null }
    ]
  ])('a body with %s answers 400 without the backend', async (_case, body) => {
    const { fetchSpy } = mockBackend({})

    const res = await send(body)

    expect(res.status).toBe(400)
    await expect(res.json()).resolves.toEqual({
      message: 'Dados da decisão inválidos.'
    })
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it.each([
    ['SolicitacaoJaDecididaException', 'Esta solicitação já foi decidida.'],
    ['EmailEmUsoException', 'Este e-mail já está em uso']
  ])('relays the 409 %s with its message', async (error, message) => {
    mockBackend({ [PATH]: [() => json({ error, message }, 409)] })

    const res = await send({
      camposAprovados: ['telefone'],
      camposRecusados: [],
      motivo: null
    })

    expect(res.status).toBe(409)
    await expect(res.json()).resolves.toEqual({ error, message })
  })
})
