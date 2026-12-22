export type CardTone = 'danger' | 'neutral' | 'positive'

/**
 * invariant: a kind of task, never a module (Figma 796:40493). `nudged` is
 * the late card once every GC was nudged today, so no longer pending;
 * `allClear` exists only as the hero of an empty group 1.
 */
export type HomeCardKind =
  | 'late'
  | 'requests'
  | 'birthdays'
  | 'nudged'
  | 'done'
  | 'resolved'
  | 'allClear'
  | 'panorama'

export type HomeCard = { id: string; kind: HomeCardKind }

export type AllClearCard = { id: 'all-clear'; kind: 'allClear' }

export const ALL_CLEAR: AllClearCard = { id: 'all-clear', kind: 'allClear' }

/** invariant: group 1 (pending) in this order, then group 2, then Panorama. */
const ORDER: ReadonlyArray<HomeCardKind> = [
  'late',
  'requests',
  'birthdays',
  'nudged',
  'done',
  'resolved',
  'allClear',
  'panorama'
]

const PENDING: ReadonlyArray<HomeCardKind> = ['late', 'requests', 'birthdays']

/** invariant: hero plus three support cards (Figma "Até 4 cards de tarefa"). */
export const MAX_TASK_CARDS = 4

const TONE: Record<HomeCardKind, CardTone> = {
  late: 'danger',
  requests: 'neutral',
  birthdays: 'neutral',
  nudged: 'neutral',
  done: 'positive',
  resolved: 'positive',
  allClear: 'positive',
  panorama: 'neutral'
}

export function cardTone(kind: HomeCardKind): CardTone {
  return TONE[kind]
}

export type ArrangedCards<T extends HomeCard> = {
  hero: T | AllClearCard
  /** invariant: task cards first, the Panorama (if any) last. */
  support: T[]
  /** invariant: task cards left out beyond the fourth ("Mais N tarefas"). */
  hiddenTasks: number
}

export function arrangeCards<T extends HomeCard>(cards: T[]): ArrangedCards<T> {
  const sorted = [...cards].sort(
    (a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind)
  )
  const [first, ...rest] = sorted
  const hero = first && PENDING.includes(first.kind) ? first : ALL_CLEAR
  const others = hero === first ? rest : sorted
  const tasks = others.filter(card => card.kind !== 'panorama')
  const panorama = others.filter(card => card.kind === 'panorama')
  const shownTasks = tasks.slice(0, MAX_TASK_CARDS - 1)

  return {
    hero,
    support: [...shownTasks, ...panorama],
    hiddenTasks: tasks.length - shownTasks.length
  }
}
