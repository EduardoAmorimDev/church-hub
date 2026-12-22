import { visitorsService } from './visitors'

jest.mock('~/lib/http', () => ({
  ...jest.requireActual('~/lib/http'),
  apiFetch: jest.fn(),
  notifyForbidden: jest.fn()
}))

import { apiFetch, HttpError, notifyForbidden } from '~/lib/http'
import { fakeDuplicate, fakeVisitorDetail } from '~/test/visitors'
import type { VisitorInput } from '~/types/visitors'

const mockApiFetch = jest.mocked(apiFetch)

// invariant: synthetic data only (constitution, Principle V).
const input: VisitorInput = {
  nome: 'Visitante Exemplo 99',
  telefone: '11980000099',
  email: null,
  bairro: null,
  primeiraVisita: '2026-12-14',
  idGc: null,
  aceitarDuplicata: false
}

beforeEach(() => {
  jest.clearAllMocks()
})

describe('visitorsService', () => {
  it('get reads the detail, and a 204 as null, without toasting', async () => {
    mockApiFetch.mockResolvedValueOnce({ data: fakeVisitorDetail(7) })
    mockApiFetch.mockResolvedValueOnce(null)

    await expect(visitorsService.get('vis-07')).resolves.toMatchObject({
      idPessoa: 'vis-07'
    })
    await expect(visitorsService.get('vis-99')).resolves.toBeNull()
    expect(mockApiFetch).toHaveBeenCalledWith(
      '/api/visitors/vis-07',
      {},
      { toastErrors: false }
    )
  })

  it('get still owes the permission toast on a 403', async () => {
    mockApiFetch.mockRejectedValueOnce(new HttpError(403, {}))

    await expect(visitorsService.get('vis-07')).rejects.toThrow('HTTP 403')
    expect(notifyForbidden).toHaveBeenCalledTimes(1)
  })

  it('create posts the body without toasting and reads the 201 detail', async () => {
    mockApiFetch.mockResolvedValueOnce({ data: fakeVisitorDetail(99) })

    await expect(visitorsService.create(input)).resolves.toEqual({
      status: 'created',
      visitor: fakeVisitorDetail(99)
    })
    expect(mockApiFetch).toHaveBeenCalledWith(
      '/api/visitors',
      { method: 'POST', body: JSON.stringify(input) },
      { toastErrors: false }
    )
  })

  it('create reads a 409 PossivelDuplicataException as its duplicata', async () => {
    mockApiFetch.mockRejectedValueOnce(
      new HttpError(409, {
        error: 'PossivelDuplicataException',
        message: 'Já existe um cadastro com este telefone ou e-mail.',
        duplicata: fakeDuplicate()
      })
    )

    await expect(visitorsService.create(input)).resolves.toEqual({
      status: 'duplicate',
      duplicate: fakeDuplicate()
    })
  })

  it('create rejects any other failure', async () => {
    mockApiFetch.mockRejectedValueOnce(new HttpError(500, {}))

    await expect(visitorsService.create(input)).rejects.toThrow('HTTP 500')
    expect(notifyForbidden).not.toHaveBeenCalled()
  })

  it('update patches with the apiFetch toast and reads a 204 as null', async () => {
    mockApiFetch.mockResolvedValueOnce(null)

    await expect(visitorsService.update('vis-07', input)).resolves.toBeNull()
    expect(mockApiFetch).toHaveBeenCalledWith('/api/visitors/vis-07', {
      method: 'PATCH',
      body: JSON.stringify(input)
    })
  })

  it('findDuplicate asks by phone or e-mail and reads a failure as no match', async () => {
    mockApiFetch.mockResolvedValueOnce({ data: fakeDuplicate() })
    mockApiFetch.mockRejectedValueOnce(new HttpError(500, {}))

    await expect(
      visitorsService.findDuplicate({ phone: '11980000003' })
    ).resolves.toEqual(fakeDuplicate())
    await expect(
      visitorsService.findDuplicate({ email: 'visitante03@example.test' })
    ).resolves.toBeNull()
    expect(mockApiFetch.mock.calls.map(([url]) => url)).toEqual([
      '/api/visitors/duplicates?phone=11980000003',
      '/api/visitors/duplicates?email=visitante03%40example.test'
    ])
  })
})
