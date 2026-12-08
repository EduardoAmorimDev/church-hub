import { act, render, screen } from '@testing-library/react'
import { useExitPresence } from '.'

// why: `motion` reads the reduced-motion preference through matchMedia,
// which jsdom does not provide (same stub as BottomSheet.spec).
let prefersReducedMotion = false
const preferenceListeners = new Set<EventListenerOrEventListenerObject>()

const setReducedMotion = (reduce: boolean) => {
  prefersReducedMotion = reduce
  const change = new Event('change')
  preferenceListeners.forEach(listener =>
    typeof listener === 'function'
      ? listener(change)
      : listener.handleEvent(change)
  )
}

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (query: string): MediaQueryList => ({
      get matches() {
        return query.includes('prefers-reduced-motion') && prefersReducedMotion
      },
      media: query,
      onchange: null,
      addEventListener: (
        _type: string,
        listener: EventListenerOrEventListenerObject
      ) => {
        preferenceListeners.add(listener)
      },
      removeEventListener: (
        _type: string,
        listener: EventListenerOrEventListenerObject
      ) => {
        preferenceListeners.delete(listener)
      },
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false
    })
  })
})

beforeEach(() => {
  jest.useFakeTimers()
})

afterEach(() => {
  jest.useRealTimers()
  setReducedMotion(false)
})

const Panel = ({ open }: { open: boolean }) => {
  const { closing, mounted } = useExitPresence(open, 200)
  if (!mounted) return null
  return <div data-closing={closing || undefined}>Painel de exemplo</div>
}

const panelOf = () => screen.queryByText('Painel de exemplo')

describe('useExitPresence', () => {
  it('L2A stays mounted and closing for exitMs, then unmounts', () => {
    const { rerender } = render(<Panel open={false} />)
    expect(panelOf()).toBeNull()

    rerender(<Panel open />)
    expect(panelOf()).not.toHaveAttribute('data-closing')

    rerender(<Panel open={false} />)
    expect(panelOf()).toHaveAttribute('data-closing', 'true')
    act(() => jest.advanceTimersByTime(199))
    expect(panelOf()).toBeInTheDocument()
    act(() => jest.advanceTimersByTime(1))
    expect(panelOf()).toBeNull()
  })

  it('L2A reopening during the exit cancels the unmount', () => {
    const { rerender } = render(<Panel open />)

    rerender(<Panel open={false} />)
    act(() => jest.advanceTimersByTime(100))
    rerender(<Panel open />)
    act(() => jest.advanceTimersByTime(300))
    expect(panelOf()).toBeInTheDocument()
    expect(panelOf()).not.toHaveAttribute('data-closing')
  })

  it('L2A under reduced motion it unmounts at once', () => {
    setReducedMotion(true)
    const { rerender } = render(<Panel open />)

    rerender(<Panel open={false} />)
    expect(panelOf()).toBeNull()
  })
})
