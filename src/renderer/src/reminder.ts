import { ALL_DAY_REMINDER_HOUR } from '../../shared/dates.ts'

// Un promemoria è salvato come minuti di anticipo. Per gli impegni senza orario si contano dalle
// 9 del giorno stesso: "il giorno prima alle 18" sono quindi 15 ore.

const DAY = 24 * 60
const ALL_DAY_BASE = ALL_DAY_REMINDER_HOUR * 60

export const units = {
  minutes: { label: 'minuti', minutes: 1 },
  hours: { label: 'ore', minutes: 60 },
  days: { label: 'giorni', minutes: DAY },
  weeks: { label: 'settimane', minutes: 7 * DAY }
}

export type Unit = keyof typeof units

/** Un anticipo scelto liberamente. `time` conta solo per gli impegni senza orario. */
export interface CustomReminder {
  amount: number
  unit: Unit
  time: string
}

/** L'anticipo proposto per un impegno nuovo. */
export const defaultReminder = (allDay: boolean) => (allDay ? 0 : 15)

/** Gli anticipi già pronti, in minuti, con la loro descrizione. */
export function reminderPresets(allDay: boolean): [number, string][] {
  if (allDay) {
    const time = `alle ${ALL_DAY_REMINDER_HOUR}:00`
    return [
      [0, `Il giorno stesso ${time}`],
      [DAY, `Il giorno prima ${time}`],
      [7 * DAY, `Una settimana prima ${time}`]
    ]
  }
  return [
    [0, 'All’orario indicato'],
    [5, '5 minuti prima'],
    [15, '15 minuti prima'],
    [30, '30 minuti prima'],
    [60, 'Un’ora prima'],
    [DAY, 'Un giorno prima'],
    [7 * DAY, 'Una settimana prima']
  ]
}

/** Giorni di anticipo e minuto del giorno in cui avvisare, per un impegno senza orario. */
function splitAllDay(reminder: number): { days: number; minuteOfDay: number } {
  // Diviso per i giorni e arrotondato per eccesso.
  const days = Math.floor((reminder - ALL_DAY_BASE + DAY - 1) / DAY)
  return { days, minuteOfDay: days * DAY + ALL_DAY_BASE - reminder }
}

export function toCustom(reminder: number, allDay: boolean): CustomReminder {
  const { days, minuteOfDay } = splitAllDay(reminder)
  const minutes = allDay ? days * DAY : reminder
  const smallest: Unit = allDay ? 'days' : 'minutes'
  const unit =
    (['weeks', 'days', 'hours'] as const).find(
      (key) => minutes > 0 && minutes % units[key].minutes === 0
    ) ?? smallest
  const pad = (n: number) => String(n).padStart(2, '0')
  return {
    amount: minutes / units[unit].minutes,
    unit,
    time: `${pad(Math.floor(minuteOfDay / 60))}:${pad(minuteOfDay % 60)}`
  }
}

export function fromCustom({ amount, unit, time }: CustomReminder, allDay: boolean): number {
  const minutes = amount * units[unit].minutes
  if (!allDay) return minutes
  const [hour, minute] = time.split(':').map(Number)
  return minutes + ALL_DAY_BASE - (hour * 60 + minute)
}

/**
 * Adatta il promemoria quando un impegno acquista o perde l'orario: restano i giorni di anticipo,
 * mentre "15 minuti prima" di un giorno intero non ha senso e diventa il giorno stesso.
 */
export function fitReminder(
  reminder: number | null,
  wasAllDay: boolean,
  allDay: boolean
): number | null {
  if (reminder === null || wasAllDay === allDay) return reminder
  if (wasAllDay) return splitAllDay(reminder).days * DAY
  return reminder % DAY === 0 ? reminder : 0
}
