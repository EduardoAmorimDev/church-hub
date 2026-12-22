import { HttpError } from '~/lib/http'
import { refusalOf, settingsService } from './settings'

jest.mock('~/lib/http', () => ({
  ...jest.requireActual('~/lib/http'),
  notifyForbidden: jest.fn()
}))

import { notifyForbidden } from '~/lib/http'

const answer = (body: unknown, status = 200) =>
  new Response(status === 204 ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' }
  })

let fetchSpy: jest.SpyInstance<ReturnType<typeof fetch>>

beforeEach(() => {
  jest.clearAllMocks()
  fetchSpy = jest.spyOn(global, 'fetch')
})
afterEach(() => fetchSpy.mockRestore())

const ACCESS = { roles: ['mentor' as const], groupIds: ['gc-1'] }
const INVITE = { email: 'a@example.test', roles: ['admin' as const] }
const PROFILE = { name: 'A', phone: '11900000001', email: 'a@example.test' }
const PASSWORDS = { currentPassword: 'a-fake-1', newPassword: 'b-fake-2' }

describe('settingsService', () => {
  it.each([
    ['ST8', () => settingsService.getProfile(), 'GET', 'profile'],
    [
      'ST12',
      () => settingsService.updateProfile(PROFILE),
      'PATCH',
      'profile',
      PROFILE
    ],
    [
      'ST19',
      () => settingsService.changePassword(PASSWORDS),
      'POST',
      'password',
      PASSWORDS
    ],
    ['ST22', () => settingsService.getAccess(), 'GET', 'users'],
    [
      'ST47',
      () => settingsService.updateAccess('u/1', ACCESS),
      'PUT',
      'users/u%2F1',
      ACCESS
    ],
    ['ST54', () => settingsService.deactivate('u/1'), 'DELETE', 'users/u%2F1'],
    ['ST35', () => settingsService.invite(INVITE), 'POST', 'invites', INVITE],
    [
      'ST55',
      () => settingsService.resendInvite('c/1'),
      'POST',
      'invites/c%2F1/resend'
    ],
    [
      'ST56',
      () => settingsService.revokeInvite('c/1'),
      'DELETE',
      'invites/c%2F1'
    ]
  ] as const)('%s calls its route', async (...[, call, method, path, body]) => {
    fetchSpy.mockResolvedValue(answer({ data: {} }))
    await call()

    const [url, init] = fetchSpy.mock.calls[0] ?? []
    expect(String(url)).toBe(`/api/settings/${path}`)
    expect(init?.method).toBe(method)
    expect(init?.body).toBe(body && JSON.stringify(body))
  })

  it.each([
    () => settingsService.updateAccess('u', ACCESS),
    () => settingsService.deactivate('u'),
    () => settingsService.resendInvite('c'),
    () => settingsService.revokeInvite('c')
  ])('ST58 a 204 resolves null (%#)', async call => {
    fetchSpy.mockResolvedValue(answer(null, 204))

    await expect(call()).resolves.toBeNull()
  })

  it('ST61 a read without a body rejects', async () => {
    fetchSpy.mockResolvedValue(answer(null, 204))

    await expect(settingsService.getAccess()).rejects.toThrow()
  })

  it.each([
    [403, 1],
    [500, 0]
  ])('ST60 a %i shows the permission toast %i times', async (status, times) => {
    fetchSpy.mockResolvedValue(answer({}, status))

    await expect(settingsService.getAccess()).rejects.toMatchObject({ status })
    expect(notifyForbidden).toHaveBeenCalledTimes(times)
  })
})

describe('refusalOf', () => {
  const body = { error: 'X', message: 'Recusado.' }

  it.each([409, 422, 423])('ST58 reads a %i', status => {
    expect(refusalOf(new HttpError(status, body))).toEqual({
      code: 'X',
      message: 'Recusado.'
    })
  })

  it.each([
    new HttpError(500, body),
    new HttpError(409, {}),
    new HttpError(409, null),
    new HttpError(409, { error: 1, message: 'x' }),
    new Error('rede')
  ])('ST57 %s is no refusal (%#)', error => {
    expect(refusalOf(error)).toBeNull()
  })
})
