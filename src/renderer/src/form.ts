import { addDays, parse, toDay, toTime } from '../../shared/dates.ts'
import type { ItemDraft } from '../../shared/item'

/** I campi della finestra di modifica. Qui la data di fine è compresa, come la legge una persona. */
export interface Form {
  title: string
  description: string
  kind: ItemDraft['kind']
  category: ItemDraft['category']
  allDay: boolean
  startDay: string
  startTime: string
  endDay: string
  endTime: string
  important: boolean
  reminder: number | null
}

const HOUR = 3_600_000

export function toForm(draft: ItemDraft): Form {
  const allDay = !draft.start.includes('T')
  const start = parse(draft.start)
  // Orari proposti se si toglie "Tutto il giorno".
  if (allDay) start.setHours(9)

  let end = new Date(start.getTime() + HOUR)
  if (draft.end && allDay) {
    end = addDays(parse(draft.end), -1)
    end.setHours(10)
  } else if (draft.end) {
    end = parse(draft.end)
  }

  return {
    title: draft.title,
    description: draft.description,
    kind: draft.kind,
    category: draft.category,
    allDay,
    startDay: toDay(start),
    startTime: toTime(start),
    endDay: toDay(end),
    endTime: toTime(end),
    important: draft.important,
    reminder: draft.reminder
  }
}

const startOf = (form: Form) => parse(`${form.startDay}T${form.startTime}`)
const endOf = (form: Form) => parse(`${form.endDay}T${form.endTime}`)

/** Cambia l'inizio spostando anche la fine, così la durata resta la stessa. */
export function moveStart(form: Form, change: Partial<Pick<Form, 'startDay' | 'startTime'>>): Form {
  const next = { ...form, ...change }
  const end = new Date(startOf(next).getTime() + endOf(form).getTime() - startOf(form).getTime())
  // Mentre si digita la data può essere incompleta: la fine si sposta quando torna valida.
  if (Number.isNaN(end.getTime())) return next
  return { ...next, endDay: toDay(end), endTime: toTime(end) }
}

/** Il problema da segnalare, oppure `null` se i campi vanno bene. */
export function findError(form: Form): string | null {
  if (!form.title.trim()) return 'Scrivi un titolo.'
  if (form.kind === 'deadline') return null
  if (form.allDay) {
    return form.endDay < form.startDay ? 'La fine non può essere prima dell’inizio.' : null
  }
  return endOf(form) <= startOf(form) ? 'La fine deve essere dopo l’inizio.' : null
}

export function toDraft(form: Form, id?: number): ItemDraft {
  let end: string | null = null
  if (form.kind === 'event') {
    end = form.allDay ? toDay(addDays(parse(form.endDay), 1)) : `${form.endDay}T${form.endTime}`
  }
  return {
    id,
    title: form.title.trim(),
    description: form.description.trim(),
    kind: form.kind,
    category: form.category,
    start: form.allDay ? form.startDay : `${form.startDay}T${form.startTime}`,
    end,
    important: form.important,
    reminder: form.reminder
  }
}
