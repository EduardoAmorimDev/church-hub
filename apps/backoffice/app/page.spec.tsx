import { redirect } from 'next/navigation'
import Home from './page'

jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  redirect: jest.fn()
}))

describe('/ — C2: the root sends to /home', () => {
  it('C2 redirects to /home', () => {
    Home()

    expect(redirect).toHaveBeenCalledWith('/home')
  })
})
