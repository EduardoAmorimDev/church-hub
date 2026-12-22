import { arrangeCards, cardTone, type HomeCard } from './homeGrid'

const card = (kind: HomeCard['kind'], id: string = kind): HomeCard => ({
  id,
  kind
})

const ids = (cards: HomeCard[]) => cards.map(c => c.id)

describe('arrangeCards — C24: groups and their order', () => {
  it('C24 orders group 1 as late → requests → birthdays, whatever the input order', () => {
    const { hero, support } = arrangeCards([
      card('birthdays'),
      card('requests'),
      card('late')
    ])

    expect(hero.id).toBe('late')
    expect(ids(support)).toEqual(['requests', 'birthdays'])
  })

  it('C24 puts group 2 after group 1 and the Panorama last', () => {
    const { hero, support } = arrangeCards([
      card('panorama'),
      card('resolved'),
      card('birthdays'),
      card('done')
    ])

    expect(hero.id).toBe('birthdays')
    expect(ids(support)).toEqual(['done', 'resolved', 'panorama'])
  })
})

describe('arrangeCards — every late GC nudged today', () => {
  it('N18 leaves the hero to a pending card, and goes before group 2', () => {
    const { hero, support } = arrangeCards([
      card('done'),
      card('nudged'),
      card('requests')
    ])

    expect(hero.id).toBe('requests')
    expect(ids(support)).toEqual(['nudged', 'done'])
    expect(cardTone('nudged')).toBe('neutral')
  })

  it('N18b leaves the hero to "Tudo em dia" with nothing pending', () => {
    expect(arrangeCards([card('nudged')]).hero.kind).toBe('allClear')
  })
})

describe('arrangeCards — C29: an empty group 1', () => {
  it('C29 makes "Tudo em dia" the hero, in the positive tone', () => {
    const { hero, support } = arrangeCards([card('panorama'), card('done')])

    expect(hero).toEqual({ id: 'all-clear', kind: 'allClear' })
    expect(cardTone(hero.kind)).toBe('positive')
    expect(ids(support)).toEqual(['done', 'panorama'])
  })

  it('C29 holds with no card at all', () => {
    expect(arrangeCards([]).hero.kind).toBe('allClear')
  })
})

describe('arrangeCards — at most 4 task cards', () => {
  it('keeps the hero and three task cards, counts the rest, keeps the Panorama', () => {
    const { hero, support, hiddenTasks } = arrangeCards([
      card('late'),
      card('requests'),
      card('birthdays'),
      card('done', 'done-1'),
      card('done', 'done-2'),
      card('resolved'),
      card('panorama')
    ])

    expect(hero.id).toBe('late')
    expect(ids(support)).toEqual([
      'requests',
      'birthdays',
      'done-1',
      'panorama'
    ])
    expect(hiddenTasks).toBe(2)
  })
})
