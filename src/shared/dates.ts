// Le date viaggiano come testo in ora locale: `YYYY-MM-DD` oppure `YYYY-MM-DDTHH:mm`.

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

const pad = (n: number) => String(n).padStart(2, '0')

export function toDay(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0')
  return `${year}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function toTime(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function toText(date: Date, allDay: boolean): string {
  return allDay ? toDay(date) : `${toDay(date)}T${toTime(date)}`
}

export function parse(text: string): Date {
  // Senza orario `new Date` leggerebbe la data come UTC, non come ora locale.
  return new Date(text.includes('T') ? text : `${text}T00:00`)
}

/** Quanti giorni mancano a una data, contando i giorni di calendario e non le ore. */
export function daysUntil(text: string, now: Date): number {
  // L'arrotondamento assorbe l'ora in più o in meno dei cambi di ora legale.
  return Math.round((parse(text.slice(0, 10)).getTime() - addDays(now, 0).getTime()) / 86_400_000)
}

/** A che ora arriva il promemoria di un impegno senza orario. */
export const ALL_DAY_REMINDER_HOUR = 9
