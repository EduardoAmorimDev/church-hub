import { renderHook } from '@testing-library/react'
import { useLatestLoad } from './useLatestLoad'

function held() {
  let release: (value: string) => void = () => {}
  const promise = new Promise<string>(resolve => {
    release = resolve
  })
  return { promise, release }
}

const settle = () => new Promise(resolve => setTimeout(resolve, 0))

describe('useLatestLoad', () => {
  it('CR87 a superseded read neither paints nor resolves before the latest', async () => {
    const { result } = renderHook(() => useLatestLoad())
    const [first, second] = [held(), held()]
    const paint = jest.fn()
    const resolved = jest.fn()
    void result.current(first.promise, paint).then(() => resolved('first'))
    void result.current(second.promise, paint).then(() => resolved('second'))

    first.release('old')
    await settle()
    expect(paint).not.toHaveBeenCalled()
    expect(resolved).not.toHaveBeenCalled()

    second.release('new')
    await settle()
    expect(paint.mock.calls).toEqual([['new']])
    expect(resolved).toHaveBeenCalledTimes(2)
  })

  it('CR87 an older read that answers last does not paint over the latest', async () => {
    const { result } = renderHook(() => useLatestLoad())
    const [first, second] = [held(), held()]
    const paint = jest.fn()
    void result.current(first.promise, paint)
    void result.current(second.promise, paint)

    second.release('new')
    await settle()
    first.release('old')
    await settle()

    expect(paint.mock.calls).toEqual([['new']])
  })
})
