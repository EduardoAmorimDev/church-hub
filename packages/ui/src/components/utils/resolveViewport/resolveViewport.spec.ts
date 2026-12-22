import {
  APP_MEDIA_QUERY,
  DESKTOP_MEDIA_QUERY,
  isDesktopUp,
  resolveViewport
} from '.'

const mediaQueryList = (query: string, matches: boolean): MediaQueryList => ({
  matches,
  media: query,
  onchange: null,
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  addListener: jest.fn(),
  removeListener: jest.fn(),
  dispatchEvent: jest.fn(() => false)
})

const stubMatchMedia = (narrow: boolean) => {
  const matchMedia = jest.fn((query: string) =>
    mediaQueryList(query, narrow && query === APP_MEDIA_QUERY)
  )
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: matchMedia,
    writable: true
  })
  return matchMedia
}

const inside = (viewport?: string) => {
  const host = document.createElement('div')
  if (viewport) host.setAttribute('data-viewport', viewport)
  const element = document.createElement('span')
  host.appendChild(element)
  document.body.appendChild(host)
  return element
}

afterEach(() => {
  document.body.innerHTML = ''
  Reflect.deleteProperty(window, 'matchMedia')
})

describe('resolveViewport', () => {
  it('L1B resolves the viewport one pixel below panel (C1)', () => {
    expect(APP_MEDIA_QUERY).toBe('(max-width: 767px)')

    const wide = stubMatchMedia(false)
    expect(resolveViewport(inside('mobile'))).toBe('mobile')
    expect(wide).not.toHaveBeenCalled()

    stubMatchMedia(true)
    expect(resolveViewport(inside('desktop'))).toBe('desktop')

    const narrow = stubMatchMedia(true)
    expect(resolveViewport(inside())).toBe('mobile')
    expect(narrow).toHaveBeenCalledWith('(max-width: 767px)')

    stubMatchMedia(false)
    expect(resolveViewport(inside())).toBe('desktop')
    expect(resolveViewport(null)).toBe('desktop')

    Reflect.deleteProperty(window, 'matchMedia')
    expect(typeof window.matchMedia).toBe('undefined')
    expect(resolveViewport(inside())).toBe('desktop')
  })
})

describe('isDesktopUp', () => {
  const stubWidth = (wide: boolean) => {
    const matchMedia = jest.fn((query: string) =>
      mediaQueryList(query, wide && query === DESKTOP_MEDIA_QUERY)
    )
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: matchMedia,
      writable: true
    })
    return matchMedia
  }

  it('L3B reads the desktop breakpoint token and honours data-viewport like desktop-up', () => {
    expect(DESKTOP_MEDIA_QUERY).toBe('(min-width: 1024px)')

    const open = stubWidth(true)
    expect(isDesktopUp(inside())).toBe(true)
    expect(open).toHaveBeenCalledWith('(min-width: 1024px)')
    expect(isDesktopUp(inside('tablet'))).toBe(false)
    expect(isDesktopUp(inside('mobile'))).toBe(false)

    stubWidth(false)
    expect(isDesktopUp(inside())).toBe(false)
    expect(isDesktopUp(inside('desktop'))).toBe(true)

    Reflect.deleteProperty(window, 'matchMedia')
    expect(isDesktopUp(inside())).toBe(true)
  })
})
