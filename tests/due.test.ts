import assert from 'node:assert/strict'
import { test } from 'node:test'
import { describe, dueReminders } from '../src/main/due.ts'
import type { Item } from '../src/shared/item.ts'

const at = (day: number, hour: number, minute = 0) => new Date(2026, 11, day, hour, minute)

function item(start: string, reminder: number | null, extra: Partial<Item> = {}): Item {
  return { id: 1, title: 'x', description: '', kind: 'event', category: 'other', start, end: null, important: false, reminder, ...extra }
}

const isDue = (i: Item, since: Date, now: Date) => dueReminders([i], since, now).length === 1

test('avvisa una volta sola, al minuto giusto', () => {
  const meeting = item('2026-12-24T10:00', 15)
  assert.equal(isDue(meeting, at(24, 9, 40), at(24, 9, 44)), false)
  assert.equal(isDue(meeting, at(24, 9, 44), at(24, 9, 45)), true)
  assert.equal(isDue(meeting, at(24, 9, 45), at(24, 9, 46)), false)
})

test('senza promemoria non avvisa mai', () => {
  assert.equal(isDue(item('2026-12-24T10:00', null), at(1, 0), at(24, 10)), false)
})

test('gli impegni senza orario avvisano alle 9', () => {
  assert.equal(isDue(item('2026-12-24', 0), at(24, 8, 59), at(24, 9)), true)
  assert.equal(isDue(item('2026-12-24', 1440), at(23, 8, 59), at(23, 9)), true)
})

test('gli impegni senza orario possono avvisare a un’ora scelta', () => {
  const eveningBefore = item('2026-12-24', 15 * 60)
  assert.equal(isDue(eveningBefore, at(23, 17, 59), at(23, 18)), true)
  const sameDayNoon = item('2026-12-24', -3 * 60)
  assert.equal(isDue(sameDayNoon, at(24, 11, 59), at(24, 12)), true)
})

test('recupera i promemoria persi, ma non quelli di impegni finiti', () => {
  const since = at(20, 12)
  const now = at(24, 10, 30)
  assert.equal(isDue(item('2026-12-24T10:00', 15, { end: '2026-12-24T11:00' }), since, now), true)
  assert.equal(isDue(item('2026-12-24T09:00', 15, { end: '2026-12-24T10:00' }), since, now), false)
  assert.equal(isDue(item('2026-12-24T08:00', 15, { kind: 'deadline' }), since, now), true)
  assert.equal(isDue(item('2026-12-23T08:00', 15, { kind: 'deadline' }), since, now), false)
  assert.equal(isDue(item('2026-12-22', 0, { end: '2026-12-26' }), since, now), true)
})

test('"un giorno prima" resta alla stessa ora col cambio di ora legale', () => {
  const sunday = item('2026-03-29T10:00', 1440)
  assert.equal(isDue(sunday, new Date(2026, 2, 28, 9, 59), new Date(2026, 2, 28, 10)), true)
})

test('descrive quando si svolge l’impegno', () => {
  const now = at(24, 9)
  assert.equal(describe(item('2026-12-24T15:30', 0), now), 'Oggi alle 15:30')
  assert.equal(describe(item('2026-12-25', 0), now), 'Domani')
  assert.equal(describe(item('2026-12-31T10:00', 0), now), 'Giovedì 31 dicembre alle 10:00')
  const deadline = item('2026-12-24T18:00', 0, { kind: 'deadline' })
  assert.equal(describe(deadline, now), 'Scadenza: oggi entro le 18:00')
})
