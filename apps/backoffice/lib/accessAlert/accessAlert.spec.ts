import { redirect } from 'next/navigation'
import {
  OFFLINE_MESSAGE,
  rejectionMessage,
  UNAVAILABLE_MESSAGE
} from './accessAlert'

const online = (value: boolean) =>
  jest.spyOn(navigator, 'onLine', 'get').mockReturnValue(value)

afterEach(() => jest.restoreAllMocks())

describe('rejectionMessage', () => {
  it('SI12 blames the connection when the request never got out', () => {
    expect(rejectionMessage(new TypeError('Failed to fetch'))).toBe(
      OFFLINE_MESSAGE
    )
    online(false)
    expect(rejectionMessage(new Error('x'))).toBe(OFFLINE_MESSAGE)
  })

  it('SI13 blames the server otherwise', () => {
    expect(rejectionMessage(new Error('x'))).toBe(UNAVAILABLE_MESSAGE)
  })

  it('SI5 lets the redirect of a success through', () => {
    let redirection: unknown
    try {
      redirect('/home')
    } catch (error) {
      redirection = error
    }
    expect(() => rejectionMessage(redirection)).toThrow()
  })
})
