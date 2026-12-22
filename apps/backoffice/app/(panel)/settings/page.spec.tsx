import Page from './page'

// why: full replacement — the session check has its own spec in lib/server.
jest.mock('~/lib/server/session', () => ({ verifySession: jest.fn() }))

jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  redirect: jest.fn((href: string) => {
    throw new Error(`NEXT_REDIRECT ${href}`)
  })
}))

import { redirect } from 'next/navigation'
import { verifySession } from '~/lib/server/session'

beforeEach(() => jest.clearAllMocks())

describe('/settings', () => {
  it('ST2 goes to the Home with the modal open', async () => {
    await expect(Page()).rejects.toThrow('NEXT_REDIRECT /home?settings=profile')
    expect(verifySession).toHaveBeenCalledTimes(1)
  })

  it('ST2 without a session goes to the login first', async () => {
    jest
      .mocked(verifySession)
      .mockRejectedValueOnce(new Error('NEXT_REDIRECT /login'))

    await expect(Page()).rejects.toThrow('NEXT_REDIRECT /login')
    expect(redirect).not.toHaveBeenCalled()
  })
})
