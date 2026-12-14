import { isValidElement } from 'react'
import HomeRoute from './page'
import { HomePage } from './HomePage'

// why: full replacement — the session check is the subject; its own logic is covered in lib/server.
jest.mock('~/lib/server/session', () => ({
  verifySession: jest.fn()
}))

import { verifySession } from '~/lib/server/session'

const mockVerifySession = jest.mocked(verifySession)

beforeEach(() => {
  jest.clearAllMocks()
})

describe('/home — the route', () => {
  it('verifies the session and renders the HomePage', async () => {
    mockVerifySession.mockResolvedValue({
      accessToken: 'access-fake',
      accessTokenExpiraEm: '2999-01-01T00:00:00Z',
      refreshToken: 'refresh-fake',
      rememberMe: false
    })

    const element = await HomeRoute()

    expect(mockVerifySession).toHaveBeenCalledTimes(1)
    expect(isValidElement(element) && element.type).toBe(HomePage)
  })

  it('does not render when verifySession redirects', async () => {
    mockVerifySession.mockRejectedValue(new Error('NEXT_REDIRECT /login'))

    await expect(HomeRoute()).rejects.toThrow('NEXT_REDIRECT /login')
  })
})
