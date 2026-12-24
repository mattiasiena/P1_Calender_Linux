import { useEffect, useRef, useState } from 'react'
import { type Category, categories } from '../../shared/categories.ts'
import type { ItemDraft } from '../../shared/item'
import { findError, type Form, moveStart, toDraft, toForm } from './form.ts'
import { fitReminder } from './reminder.ts'
import { ReminderField } from './ReminderField'

interface ItemDialogProps {
  draft: ItemDraft
  onSave: (draft: ItemDraft) => Promise<void>
  onDelete: (id: number) => Promise<void>
  onClose: () => void
}

export function ItemDialog({ draft, onSave, onDelete, onClose }: ItemDialogProps) {
  const { id } = draft
  const dialog = useRef<HTMLDialogElement>(null)
  const [form, setForm] = useState(() => toForm(draft))
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [confirming, setConfirming] = useState(false)

  useEffect(() => dialog.current?.showModal(), [])

  const change = (fields: Partial<Form>) => setForm({ ...form, ...fields })
  const isEvent = form.kind === 'event'

  // Se va a buon fine la finestra viene chiusa da chi l'ha aperta.
  async function run(action: () => Promise<void>, failure: string) {
    setBusy(true)
    setError(null)
    try {
      await action()
    } catch {
      setError(failure)
      setBusy(false)
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="dialog-title" onCancel={onClose}>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          const problem = findError(form)
          if (problem) setError(problem)
          else void run(() => onSave(toDraft(form, id)), 'Non riesco a salvare l’impegno. Riprova.')
        }}
      >
        <h2 id="dialog-title">{id === undefined ? 'Nuovo impegno' : 'Modifica impegno'}</h2>

        <label className="field">
          Titolo
          <input required value={form.title} onChange={(e) => change({ title: e.target.value })} />
        </label>

        <label className="field">
          Descrizione (facoltativa)
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => change({ description: e.target.value })}
          />
        </label>

        <label className="field">
          Tipologia
          <select
            className="category"
            style={{ borderLeftColor: categories[form.category].color }}
            value={form.category}
            onChange={(e) => change({ category: e.target.value as Category })}
          >
            {Object.entries(categories).map(([category, { label, color }]) => (
              <option key={category} value={category} style={{ borderLeftColor: color }}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <div className="options" role="radiogroup" aria-label="Tipo">
          <label>
            <input
              type="radio"
              name="kind"
              checked={isEvent}
              onChange={() => change({ kind: 'event' })}
            />
            Evento
          </label>
          <label>
            <input
              type="radio"
              name="kind"
              checked={!isEvent}
              onChange={() => change({ kind: 'deadline' })}
            />
            Scadenza
          </label>
        </div>

        <DateTimeField
          label={isEvent ? 'Inizio' : 'Entro'}
          day={form.startDay}
          time={form.startTime}
          allDay={form.allDay}
          onDay={(startDay) => setForm(moveStart(form, { startDay }))}
          onTime={(startTime) => setForm(moveStart(form, { startTime }))}
        />
        {isEvent && (
          <DateTimeField
            label="Fine"
            day={form.endDay}
            time={form.endTime}
            allDay={form.allDay}
            onDay={(endDay) => change({ endDay })}
            onTime={(endTime) => change({ endTime })}
          />
        )}

        <div className="options">
          <label>
            <input
              type="checkbox"
              checked={form.allDay}
              onChange={(e) => {
                const allDay = e.target.checked
                change({ allDay, reminder: fitReminder(form.reminder, form.allDay, allDay) })
              }}
            />
            {isEvent ? 'Tutto il giorno' : 'Senza orario'}
          </label>
          <label>
            <input
              type="checkbox"
              checked={form.important}
              onChange={(e) => change({ important: e.target.checked })}
            />
            Importante
          </label>
        </div>

        <ReminderField
          key={String(form.allDay)}
          reminder={form.reminder}
          allDay={form.allDay}
          onChange={(reminder) => change({ reminder })}
        />

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        <footer>
          {id !== undefined && (
            <button
              type="button"
              className="button button-danger"
              disabled={busy}
              onClick={() => {
                if (confirming) void run(() => onDelete(id), 'Non riesco a eliminare l’impegno. Riprova.')
                else setConfirming(true)
              }}
            >
              {confirming ? 'Conferma eliminazione' : 'Elimina'}
            </button>
          )}
          <button type="button" className="button" onClick={onClose}>
            Annulla
          </button>
          <button type="submit" className="button button-primary" disabled={busy}>
            Salva
          </button>
        </footer>
      </form>
    </dialog>
  )
}

interface DateTimeFieldProps {
  label: string
  day: string
  time: string
  allDay: boolean
  onDay: (day: string) => void
  onTime: (time: string) => void
}

function DateTimeField({ label, day, time, allDay, onDay, onTime }: DateTimeFieldProps) {
  return (
    <div className="field">
      {label}
      <div className="date-time">
        <input
          type="date"
          aria-label={`${label}, data`}
          required
          max="9999-12-31"
          value={day}
          onChange={(e) => onDay(e.target.value)}
        />
        {!allDay && (
          <input
            type="time"
            aria-label={`${label}, ora`}
            required
            value={time}
            onChange={(e) => onTime(e.target.value)}
          />
        )}
      </div>
    </div>
  )
}
