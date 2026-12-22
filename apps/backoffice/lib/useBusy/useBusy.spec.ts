import { act, renderHook } from '@testing-library/react'
import { redirect } from 'next/navigation'
import { useBusy } from './useBusy'

afterEach(() => jest.useRealTimers())

describe('useBusy', () => {
  it('ST59 drops a second run until the first settles', async () => {
    let finish: () => void = () => undefined
    const action = jest.fn(
      () =>
        new Promise<void>(resolve => {
          finish = resolve
        })
    )
    const { result } = renderHook(() => useBusy())

    act(() => {
      void result.current.run(action)
      void result.current.run(action)
    })
    expect(action).toHaveBeenCalledTimes(1)
    expect(result.current.busy).toBe(true)

    await act(async () => finish())
    expect(result.current.busy).toBe(false)
  })

  it('ST59 a failed run frees the next one', async () => {
    const { result } = renderHook(() => useBusy())

    await act(async () => {
      await expect(
        result.current.run(() => Promise.reject(new Error('falhou')))
      ).rejects.toThrow('falhou')
    })
    expect(result.current.busy).toBe(false)
  })

  it('SI4 SI39 a redirect holds the screen, but not for good', async () => {
    jest.useFakeTimers()
    const { result } = renderHook(() => useBusy())
    const second = jest.fn(() => Promise.resolve())
    const onStuck = jest.fn()

    await act(async () => {
      await expect(
        result.current.run(async () => redirect('/home'), onStuck)
      ).rejects.toThrow('NEXT_REDIRECT')
      await result.current.run(second)
    })
    expect(result.current.busy).toBe(true)
    expect(second).not.toHaveBeenCalled()
    expect(onStuck).not.toHaveBeenCalled()

    act(() => jest.advanceTimersByTime(10_000))
    expect(result.current.busy).toBe(false)
    expect(onStuck).toHaveBeenCalledTimes(1)
    await act(() => result.current.run(second))
    expect(second).toHaveBeenCalledTimes(1)
  })
})
