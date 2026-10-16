import { act, renderHook } from '@testing-library/react'
import { useStoredColumnOrder } from './useStoredColumnOrder'

// invariant: the in-memory copy is module state, so every case uses its own key.
let keySeq = 0
const nextKey = () => `test:column-order:${++keySeq}`

afterEach(() => {
  jest.restoreAllMocks()
  window.localStorage.clear()
})

describe('useStoredColumnOrder', () => {
  it('is undefined when nothing is stored', () => {
    const { result } = renderHook(() => useStoredColumnOrder(nextKey()))

    expect(result.current[0]).toBeUndefined()
  })

  it('restores an order stored earlier', () => {
    const key = nextKey()
    window.localStorage.setItem(key, JSON.stringify(['b', 'a']))

    const { result } = renderHook(() => useStoredColumnOrder(key))

    expect(result.current[0]).toEqual(['b', 'a'])
  })

  it.each([['not json'], ['{"a":1}'], ['["a",2]'], ['null']])(
    'ignores a malformed stored value %p',
    raw => {
      const key = nextKey()
      window.localStorage.setItem(key, raw)

      const { result } = renderHook(() => useStoredColumnOrder(key))

      expect(result.current[0]).toBeUndefined()
    }
  )

  it('saves a new order and re-renders with it', () => {
    const key = nextKey()
    const { result } = renderHook(() => useStoredColumnOrder(key))

    act(() => result.current[1](['c', 'a', 'b']))

    expect(result.current[0]).toEqual(['c', 'a', 'b'])
    expect(window.localStorage.getItem(key)).toBe('["c","a","b"]')
  })

  it('keeps the order in memory when localStorage throws', () => {
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError')
    })
    const key = nextKey()
    const { result } = renderHook(() => useStoredColumnOrder(key))

    expect(result.current[0]).toBeUndefined()

    act(() => result.current[1](['b', 'a']))

    expect(result.current[0]).toEqual(['b', 'a'])
  })
})
