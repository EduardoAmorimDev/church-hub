import { act, renderHook } from '@testing-library/react'
import { currentHref, setUrl } from '~/test/navigation'
import {
  firstVisitFrom,
  readVisitorsUrl,
  visitorsQuery,
  type VisitorsUrlState,
  useVisitorsUrl
} from './visitorsUrl'

jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  ...jest.requireActual('~/test/navigation').fakeNavigation
}))

const EMPTY: VisitorsUrlState = {
  search: '',
  group: null,
  firstVisit: null,
  page: 1,
  detail: null,
  modal: null
}

const read = (query: string) => readVisitorsUrl(new URLSearchParams(query))

describe('visitorsUrl — criterion 11', () => {
  it('C11 reads search, group, first-visit and page from the URL', () => {
    expect(read('search=x&group=gc-1&first-visit=7d&page=2')).toEqual({
      ...EMPTY,
      search: 'x',
      group: 'gc-1',
      firstVisit: '7d',
      page: 2
    })
  })

  it('C11 reads detail and modal=add-visitor', () => {
    expect(read('detail=vis-07&modal=add-visitor')).toEqual({
      ...EMPTY,
      detail: 'vis-07',
      modal: 'add-visitor'
    })
  })

  it.each([
    ['first-visit=15d', 'an unknown range'],
    ['page=0', 'page 0'],
    ['page=-2', 'a negative page'],
    ['page=abc', 'a page that is no number'],
    ['page=1.5', 'a fractional page'],
    ['modal=outro', 'another modal'],
    ['group=&detail=', 'empty values']
  ])('C11 ignores %s (%s)', query => {
    expect(read(query)).toEqual(EMPTY)
  })

  it('C11 writes the four values back, keeping tab, in the URL key names', () => {
    const query = visitorsQuery('visitors', {
      ...EMPTY,
      search: 'Exemplo 07',
      group: 'gc-1',
      firstVisit: '30d',
      page: 3
    })

    expect(query).toBe(
      '?tab=visitors&search=Exemplo+07&group=gc-1&first-visit=30d&page=3'
    )
  })

  it('C11 a round trip keeps the state', () => {
    const state: VisitorsUrlState = {
      search: 'x',
      group: 'gc-1',
      firstVisit: '7d',
      page: 2,
      detail: 'vis-07',
      modal: 'add-visitor'
    }

    expect(read(visitorsQuery('visitors', state).slice(1))).toEqual(state)
  })

  it('C11 page 1 and empty values are not written', () => {
    expect(visitorsQuery('visitors', EMPTY)).toBe('?tab=visitors')
    expect(visitorsQuery(null, EMPTY)).toBe('')
  })
})

describe('firstVisitFrom', () => {
  it('counts back from the church day, not the UTC one', () => {
    // why: 02:30 UTC on the 15th is still the 14th in São Paulo.
    const now = new Date('2026-12-15T02:30:00Z')

    expect(firstVisitFrom('7d', now)).toBe('2026-12-07')
    expect(firstVisitFrom('30d', now)).toBe('2026-11-14')
    expect(firstVisitFrom('90d', now)).toBe('2026-09-15')
  })
})

describe('useVisitorsUrl under the settings modal', () => {
  it('ST1 a change of the page keeps the settings open', () => {
    setUrl('/people?tab=visitors&settings=profile')
    const { result } = renderHook(() => useVisitorsUrl())

    act(() => result.current.update({ search: 'a' }))
    expect(currentHref()).toBe('/people?tab=visitors&search=a&settings=profile')
  })
})
