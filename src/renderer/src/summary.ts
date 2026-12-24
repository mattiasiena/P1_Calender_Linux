import type { Item } from '../../shared/item'
import { addDays, daysUntil, toDay } from '../../shared/dates.ts'

/** Quanti giorni in avanti guarda la sezione "Scadenze in arrivo". */
export const DEADLINE_DAYS = 14

export interface Summary {
  today: Item[]
  tomorrow: Item[]
  /** Scadenze da dopodomani in poi: quelle di oggi e domani sono già nelle loro sezioni. */
  deadlines: Item[]
}

// Le date sono testo nel formato ISO, quindi l'ordine alfabetico è quello cronologico.
function isOnDay(item: Item, date: Date): boolean {
  const day = toDay(date)
  if (item.start >= toDay(addDays(date, 1))) return false
  return item.start >= day || (item.end !== null && item.end > `${day}T00:00`)
}

const byStart = (a: Item, b: Item) => a.start.localeCompare(b.start)

const isPriority = (item: Item) => item.important || item.kind === 'deadline'

const byPriority = (a: Item, b: Item) =>
  Number(isPriority(b)) - Number(isPriority(a)) || byStart(a, b)

export function summarize(items: Item[], now: Date): Summary {
  const onDay = (date: Date) => items.filter((item) => isOnDay(item, date)).sort(byPriority)
  return {
    today: onDay(now),
    tomorrow: onDay(addDays(now, 1)),
    deadlines: items
      .filter((item) => {
        const days = daysUntil(item.start, now)
        return item.kind === 'deadline' && days >= 2 && days <= DEADLINE_DAYS
      })
      .sort(byStart)
  }
}
