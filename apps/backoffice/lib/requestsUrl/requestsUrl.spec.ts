import { act, renderHook } from '@testing-library/react'
import { currentHref, holdNavigation, setUrl } from '~/test/navigation'
import { readRequestsUrl, requestsQuery, useRequestsUrl } from './requestsUrl'

jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  ...jest.requireActual('~/test/navigation').fakeNavigation
}))

const read = (query: string) => readRequestsUrl(new URLSearchParams(query))
const CLOSED = { open: false, search: '', detail: null }

describe('requestsUrl', () => {
  it('CR8 reads the drawer, the search and the detail', () => {
    expect(read('drawer=requests')).toEqual({ ...CLOSED, open: true })
    expect(read('drawer=requests&search=Exemplo&detail=sol-01')).toEqual({
      open: true,
      search: 'Exemplo',
      detail: 'sol-01'
    })
  })

  it.each(['', 'search=Exemplo&detail=sol-01', 'drawer=outro&detail=sol-01'])(
    'CR8 without drawer=requests ignores the rest: "%s"',
    query => {
      expect(read(query)).toEqual(CLOSED)
    }
  )

  it('ignores an empty detail', () => {
    expect(read('drawer=requests&detail=').detail).toBeNull()
  })

  it('CR66 writes only drawer, search and detail, and nothing when closed', () => {
    expect(
      requestsQuery({ open: true, search: 'Exemplo 01', detail: 'sol-01' })
    ).toBe('?drawer=requests&search=Exemplo+01&detail=sol-01')
    expect(requestsQuery({ ...CLOSED, open: true })).toBe('?drawer=requests')
    expect(requestsQuery({ ...CLOSED, search: 'x', detail: 'sol-01' })).toBe('')
  })
})

describe('useRequestsUrl under the settings modal', () => {
  it('ST1 a change of the page keeps the settings open', () => {
    setUrl('/home?drawer=requests&settings=users')
    const { result } = renderHook(() => useRequestsUrl())

    act(() => result.current.update({ open: false }))
    expect(currentHref()).toBe('/home?settings=users')
  })
})

describe('useRequestsUrl while a navigation has not committed', () => {
  it('a search written after closing does not reopen the drawer', () => {
    setUrl('/home?drawer=requests')
    const { result } = renderHook(() => useRequestsUrl())
    const release = holdNavigation()

    act(() => result.current.update({ open: false }))
    act(() => result.current.update({ search: 'Exemplo' }))
    act(() => release())

    expect(currentHref()).toBe('/home')
  })

  it('a search written after opening a detail keeps the detail', () => {
    setUrl('/home?drawer=requests')
    const { result } = renderHook(() => useRequestsUrl())
    const release = holdNavigation()

    act(() => result.current.update({ detail: 'sol-01' }))
    act(() => result.current.update({ search: 'Exemplo' }))
    act(() => release())

    expect(currentHref()).toBe(
      '/home?drawer=requests&search=Exemplo&detail=sol-01'
    )
  })
})
