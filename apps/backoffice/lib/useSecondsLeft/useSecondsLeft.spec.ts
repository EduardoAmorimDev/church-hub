import { act, renderHook } from '@testing-library/react'
import { useSecondsLeft } from './useSecondsLeft'

const NOW = 1_800_000_000_000

beforeEach(() => jest.useFakeTimers({ now: NOW }))
afterEach(() => jest.useRealTimers())

describe('useSecondsLeft', () => {
  it('counts down to zero and stays there', () => {
    const { result } = renderHook(() => useSecondsLeft(NOW + 2000))

    expect(result.current).toBe(2)
    act(() => jest.advanceTimersByTime(1000))
    expect(result.current).toBe(1)
    act(() => jest.advanceTimersByTime(5000))
    expect(result.current).toBe(0)
  })

  it('is zero without a deadline or past it', () => {
    expect(renderHook(() => useSecondsLeft(null)).result.current).toBe(0)
    expect(renderHook(() => useSecondsLeft(NOW - 1)).result.current).toBe(0)
  })
})
