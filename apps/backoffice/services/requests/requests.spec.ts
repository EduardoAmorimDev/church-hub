import { conflictOf, requestsService } from './requests'

jest.mock('@church/ui/molecules/Toast', () => ({
  ...jest.requireActual('@church/ui/molecules/Toast'),
  toast: { error: jest.fn() }
}))

import { toast } from '@church/ui/molecules/Toast'
import { fakeRequest, fakeRequestDetail, fakeSummary } from '~/test/requests'
import type { DecisionInput } from '~/types/requests'

const FORBIDDEN = 'Sem permissão para realizar esta ação.'
const APPROVE: DecisionInput = {
  camposAprovados: ['telefone'],
  camposRecusados: [],
  motivo: null
}

const answerWith = (body: unknown, status = 200) =>
  jest.spyOn(global, 'fetch').mockImplementation(
    async () =>
      new Response(status === 204 ? null : JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' }
      })
  )

beforeEach(() => {
  jest.clearAllMocks()
})

afterEach(() => {
  jest.restoreAllMocks()
})

const CALLS: Array<[string, () => Promise<unknown>]> = [
  ['list', () => requestsService.list('pending')],
  ['get', () => requestsService.get('sol-fake-01')],
  ['decide', () => requestsService.decide('sol-fake-01', APPROVE)],
  ['approve', () => requestsService.approve(['sol-fake-01'])]
]

describe('requestsService failures', () => {
  it.each(CALLS)(
    'CR64 a 403 of %s reaches the screen as the permission toast',
    async (_name, call) => {
      answerWith({ message: 'Acesso restrito para este perfil' }, 403)

      await expect(call()).rejects.toThrow('HTTP 403')

      expect(toast.error).toHaveBeenCalledTimes(1)
      expect(toast.error).toHaveBeenCalledWith(
        expect.objectContaining({ title: FORBIDDEN })
      )
    }
  )

  it.each(CALLS)('a 500 of %s rejects without a toast', async (_name, call) => {
    answerWith({}, 500)

    await expect(call()).rejects.toThrow('HTTP 500')
    expect(toast.error).not.toHaveBeenCalled()
  })

  it('the summary resolves a 403 as forbidden, without a toast', async () => {
    answerWith({}, 403)

    await expect(requestsService.summary()).resolves.toEqual({
      kind: 'forbidden'
    })
    expect(toast.error).not.toHaveBeenCalled()
  })

  it.each([
    [
      'SolicitacaoJaDecididaException',
      'already-decided',
      'Esta solicitação já foi decidida.'
    ],
    ['EmailEmUsoException', 'email-in-use', 'Este e-mail já está em uso']
  ])('a 409 %s reads as %s', async (error, kind, message) => {
    answerWith({ error, message }, 409)

    const failure: unknown = await requestsService
      .decide('sol-fake-01', APPROVE)
      .catch((reason: unknown) => reason)

    expect(conflictOf(failure)).toEqual({ kind, message })
    expect(toast.error).not.toHaveBeenCalled()
  })

  it('any other failure is no conflict', async () => {
    answerWith({ error: 'Error', message: 'Falha' }, 500)
    const failure: unknown = await requestsService
      .decide('sol-fake-01', APPROVE)
      .catch((reason: unknown) => reason)

    expect(conflictOf(failure)).toBeNull()
    expect(conflictOf(new Error('network'))).toBeNull()
  })
})

describe('requestsService answers', () => {
  it('asks each list by status, with limit 100 and the search when filled', async () => {
    const fetchSpy = answerWith({ data: [fakeRequest(1)], total: 17, page: 1 })

    await expect(requestsService.list('pending')).resolves.toEqual({
      data: [fakeRequest(1)],
      total: 17,
      page: 1
    })
    await requestsService.list('decided', 'Exemplo 1')

    expect(fetchSpy.mock.calls.map(([url]) => url)).toEqual([
      '/api/requests?status=pending&limit=100',
      '/api/requests?status=decided&search=Exemplo+1&limit=100'
    ])
  })

  it('reads the summary and the detail, and a 204 detail as null', async () => {
    answerWith({ data: fakeSummary() })
    await expect(requestsService.summary()).resolves.toEqual({
      kind: 'ok',
      summary: fakeSummary()
    })

    answerWith({ data: fakeRequestDetail(1) })
    await expect(requestsService.get('sol-fake-01')).resolves.toEqual(
      fakeRequestDetail(1)
    )

    answerWith(null, 204)
    await expect(requestsService.get('sol-fake-99')).resolves.toBeNull()
  })

  it('posts the decision and the bulk approval', async () => {
    const fetchSpy = answerWith({ data: fakeRequest(1) })
    await requestsService.decide('sol-fake-01', APPROVE)

    const bulk = { aprovadas: ['sol-fake-01'], falhas: [] }
    answerWith({ data: bulk })
    await expect(requestsService.approve(['sol-fake-01'])).resolves.toEqual(
      bulk
    )

    expect(
      fetchSpy.mock.calls.map(([url, init]) => [
        url,
        init?.method,
        JSON.parse(String(init?.body))
      ])
    ).toEqual([
      ['/api/requests/sol-fake-01/decision', 'POST', APPROVE],
      ['/api/requests/approve', 'POST', { idsSolicitacao: ['sol-fake-01'] }]
    ])
  })
})
