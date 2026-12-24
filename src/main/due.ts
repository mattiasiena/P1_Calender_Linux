import { addDays, ALL_DAY_REMINDER_HOUR, daysUntil, parse } from '../shared/dates.ts'
import type { Item } from '../shared/item'

const longDate = new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })

function remindAt(item: Item): Date | null {
  if (item.reminder === null) return null
  const date = parse(item.start)
  if (!item.start.includes('T')) date.setHours(ALL_DAY_REMINDER_HOUR)
  // Sull'orologio locale: "un giorno prima" resta alla stessa ora anche col cambio di ora legale.
  date.setMinutes(date.getMinutes() - item.reminder)
  return date
}

/** Da questo momento ricordare l'impegno non serve più. */
function expiry(item: Item): Date {
  return item.end ? parse(item.end) : addDays(parse(item.start), 1)
}

/**
 * Gli impegni da ricordare tra `since` (escluso) e `now`. L'intervallo può essere lungo, se il
 * programma era chiuso o il PC sospeso: gli impegni nel frattempo finiti vengono saltati.
 */
export function dueReminders(items: Item[], since: Date, now: Date): Item[] {
  return items.filter((item) => {
    const at = remindAt(item)
    return at !== null && at > since && at <= now && expiry(item) > now
  })
}

/** Quando si svolge l'impegno, per esempio "Oggi alle 15:30". */
export function describe(item: Item, now: Date): string {
  const days = daysUntil(item.start, now)
  const day = days === 0 ? 'oggi' : days === 1 ? 'domani' : longDate.format(parse(item.start))
  const time = item.start.slice(11)
  const deadline = item.kind === 'deadline'
  const text = time ? `${day} ${deadline ? 'entro le' : 'alle'} ${time}` : day
  return deadline ? `Scadenza: ${text}` : text[0].toUpperCase() + text.slice(1)
}
