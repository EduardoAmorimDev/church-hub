import { act, renderHook } from '@testing-library/react'
import { useBusy } from './useBusy'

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
})
