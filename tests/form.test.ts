import assert from 'node:assert/strict'
import { test } from 'node:test'
import { findError, moveStart, toDraft, toForm } from '../src/renderer/src/form.ts'
import type { ItemDraft } from '../src/shared/item.ts'

function draft(start: string, end: string | null, extra: Partial<ItemDraft> = {}): ItemDraft {
  return { id: 7, title: 'Prova', description: 'Prima riga\nSeconda riga', kind: 'event', category: 'movie', start, end, important: false, reminder: 15, ...extra }
}

test('aprire e salvare senza modifiche non cambia l’impegno', () => {
  for (const original of [
    draft('2026-12-24T10:00', '2026-12-24T11:30'),
    draft('2026-12-31T22:00', '2027-01-01T02:00'),
    draft('2026-12-24', '2026-12-25'),
    draft('2026-12-30', '2027-01-03', { important: true }),
    draft('2026-12-24', null, { kind: 'deadline' }),
    draft('2026-12-24T18:00', null, { kind: 'deadline' })
  ]) {
    assert.deepEqual(toDraft(toForm(original), 7), original)
  }
})

test('la data di fine mostrata è compresa', () => {
  const form = toForm(draft('2026-12-25', '2026-12-28'))
  assert.equal(form.endDay, '2026-12-27')
})

test('togliendo "tutto il giorno" propone un orario', () => {
  const form = toForm(draft('2026-12-24', '2026-12-25'))
  const saved = toDraft({ ...form, allDay: false })
  assert.equal(saved.start, '2026-12-24T09:00')
  assert.equal(saved.end, '2026-12-24T10:00')
})

test('un evento senza fine riceve un’ora di durata', () => {
  const form = toForm(draft('2026-12-24T23:30', null))
  assert.equal(toDraft(form).end, '2026-12-25T00:30')
})

test('spostare l’inizio conserva la durata', () => {
  const form = toForm(draft('2026-12-24T10:00', '2026-12-24T11:30'))
  const later = moveStart(moveStart(form, { startDay: '2026-12-31' }), { startTime: '23:00' })
  assert.equal(toDraft(later).end, '2027-01-01T00:30')
})

test('una data incompleta non rovina la fine', () => {
  const form = toForm(draft('2026-12-24T10:00', '2026-12-24T11:30'))
  const incomplete = moveStart(form, { startDay: '' })
  assert.equal(incomplete.endDay, '2026-12-24')
})

test('segnala titolo vuoto e fine prima dell’inizio', () => {
  const form = toForm(draft('2026-12-24T10:00', '2026-12-24T11:00'))
  assert.equal(findError(form), null)
  assert.match(findError({ ...form, title: '   ' }) ?? '', /titolo/)
  assert.match(findError({ ...form, endTime: '10:00' }) ?? '', /dopo/)
  assert.match(findError({ ...form, allDay: true, endDay: '2026-12-23' }) ?? '', /prima/)
  assert.equal(findError({ ...form, kind: 'deadline', endTime: '09:00' }), null)
})
