import { act, renderHook } from '@testing-library/react'
import { currentHref, replaceSpy, setUrl } from '~/test/navigation'
import {
  keepSettings,
  readSettingsUrl,
  SETTINGS_STEPS,
  settingsQuery,
  useSettingsUrl
} from './settingsUrl'

jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  ...jest.requireActual('~/test/navigation').fakeNavigation
}))

const read = (query: string) => readSettingsUrl(new URLSearchParams(query))

describe('settingsUrl', () => {
  it.each(SETTINGS_STEPS)('ST4 reads the step %s', step => {
    const withId = ['edit', 'deactivate', 'revoke'].includes(step)

    expect(read(`settings=${step}&settings-id=x-1`)).toEqual({
      step,
      id: withId ? 'x-1' : null
    })
  })

  it.each(['', 'settings=', 'settings=xyz', 'settings=PROFILE'])(
    'ST4 %p opens nothing',
    query => {
      expect(read(query)).toEqual({ step: null, id: null })
    }
  )

  it.each(['edit', 'deactivate', 'revoke'])(
    'ST4 %s without an id is the list',
    step => {
      expect(read(`settings=${step}`)).toEqual({ step: 'users', id: null })
      expect(read(`settings=${step}&settings-id=%20`).step).toBe('users')
    }
  )

  it('ST5 closing takes out only the settings', () => {
    expect(
      settingsQuery('tab=visitors&settings=edit&settings-id=x-1&page=2', {
        step: null,
        id: null
      })
    ).toBe('?tab=visitors&page=2')
    expect(settingsQuery('settings=users', { step: null, id: null })).toBe('')
  })

  it('ST1 a page that rewrites its query keeps the settings', () => {
    const now = new URLSearchParams('tab=x&settings=edit&settings-id=u-1')

    expect(keepSettings('?tab=x&search=a', now)).toBe(
      '?tab=x&search=a&settings=edit&settings-id=u-1'
    )
    expect(keepSettings('', now)).toBe('?settings=edit&settings-id=u-1')
    expect(keepSettings('?a=1', new URLSearchParams())).toBe('?a=1')
  })

  it('ST6 writes only the step and the id over the query of the page', () => {
    setUrl('/people?tab=visitors')
    const { result } = renderHook(() => useSettingsUrl())

    act(() => result.current.go('edit', 'usuario-1'))
    expect(currentHref()).toBe(
      '/people?tab=visitors&settings=edit&settings-id=usuario-1'
    )
    expect(replaceSpy).toHaveBeenLastCalledWith(expect.any(String), {
      scroll: false
    })
    expect(result.current.state).toEqual({ step: 'edit', id: 'usuario-1' })

    act(() => result.current.go('users'))
    expect(currentHref()).toBe('/people?tab=visitors&settings=users')
  })
})
