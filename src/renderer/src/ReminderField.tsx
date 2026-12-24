import { useState } from 'react'
import {
  type CustomReminder,
  fromCustom,
  reminderPresets,
  toCustom,
  type Unit,
  units
} from './reminder.ts'

const timedUnits: Unit[] = ['minutes', 'hours', 'days', 'weeks']
const allDayUnits: Unit[] = ['days', 'weeks']

interface ReminderFieldProps {
  reminder: number | null
  allDay: boolean
  onChange: (reminder: number | null) => void
}

/** Va montato di nuovo quando cambia `allDay`, perché cambiano le scelte possibili. */
export function ReminderField({ reminder, allDay, onChange }: ReminderFieldProps) {
  const presets = reminderPresets(allDay)
  const [custom, setCustom] = useState<CustomReminder | null>(() =>
    reminder === null || presets.some(([minutes]) => minutes === reminder)
      ? null
      : toCustom(reminder, allDay)
  )

  function choose(value: string) {
    if (value === 'custom') {
      const initial = reminder || (allDay ? 0 : 10)
      setCustom(toCustom(initial, allDay))
      onChange(initial)
    } else {
      setCustom(null)
      onChange(value ? Number(value) : null)
    }
  }

  function edit(fields: Partial<CustomReminder>) {
    if (!custom) return
    const next = { ...custom, ...fields }
    setCustom(next)
    // Un campo svuotato mentre si scrive non è un anticipo: il modulo non si salva finché manca.
    const minutes = fromCustom(next, allDay)
    if (!Number.isNaN(minutes)) onChange(minutes)
  }

  return (
    <div className="field">
      <label className="field">
        Promemoria
        <select value={custom ? 'custom' : (reminder ?? '')} onChange={(e) => choose(e.target.value)}>
          <option value="">Nessuno</option>
          {presets.map(([minutes, label]) => (
            <option key={minutes} value={minutes}>
              {label}
            </option>
          ))}
          <option value="custom">Personalizzato…</option>
        </select>
      </label>
      {custom && (
        <div className="reminder-custom">
          <input
            type="number"
            aria-label="Anticipo"
            required
            min={allDay ? 0 : 1}
            max={999}
            value={Number.isNaN(custom.amount) ? '' : custom.amount}
            onChange={(e) => edit({ amount: e.target.valueAsNumber })}
          />
          <select
            aria-label="Unità di tempo"
            value={custom.unit}
            onChange={(e) => edit({ unit: e.target.value as Unit })}
          >
            {(allDay ? allDayUnits : timedUnits).map((unit) => (
              <option key={unit} value={unit}>
                {units[unit].label}
              </option>
            ))}
          </select>
          <span>{allDay ? 'prima alle' : 'prima'}</span>
          {allDay && (
            <input
              type="time"
              aria-label="Ora del promemoria"
              required
              value={custom.time}
              onChange={(e) => edit({ time: e.target.value })}
            />
          )}
        </div>
      )}
    </div>
  )
}
