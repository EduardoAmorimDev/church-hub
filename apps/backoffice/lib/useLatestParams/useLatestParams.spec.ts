import { act, renderHook } from '@testing-library/react'
import { useRouter } from 'next/navigation'
import { currentHref, holdNavigation, setUrl } from '~/test/navigation'
import { useLatestParams } from './useLatestParams'

jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  ...jest.requireActual('~/test/navigation').fakeNavigation
}))

const setup = () =>
  renderHook(() => ({ ...useLatestParams(), router: useRouter() })).result

describe('useLatestParams', () => {
  it('reads what was written before the URL shows it', () => {
    setUrl('/people?a=1')
    const result = setup()
    const release = holdNavigation()

    act(() => result.current.write('?a=2'))
    expect(result.current.params.get('a')).toBe('1')
    expect(result.current.latest().get('a')).toBe('2')

    act(() => release())
    expect(currentHref()).toBe('/people?a=2')
    expect(result.current.params.get('a')).toBe('2')
    expect(result.current.latest().get('a')).toBe('2')
  })

  it('a navigation from elsewhere wins over what was pending', () => {
    setUrl('/people?a=1')
    const result = setup()
    const release = holdNavigation()

    act(() => result.current.write('?a=2'))
    act(() => result.current.router.push('/people?a=9'))
    act(() => release())

    expect(result.current.latest().get('a')).toBe('9')
  })
})
