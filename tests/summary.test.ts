import assert from 'node:assert/strict'
import { test } from 'node:test'
import { summarize } from '../src/renderer/src/summary.ts'
import { daysUntil } from '../src/shared/dates.ts'
import type { Item } from '../src/shared/item.ts'

const now = new Date(2026, 11, 24, 18, 30)

function item(title: string, start: string, extra: Partial<Item> = {}): Item {
  return { id: 0, title, description: '', kind: 'event', category: 'other', start, end: null, important: false, reminder: null, ...extra }
}

const titles = (items: Item[]) => items.map((i) => i.title)

test('divide gli impegni tra oggi e domani', () => {
  const result = summarize(
    [
      item('ieri', '2026-12-23T23:59'),
      item('oggi presto', '2026-12-24T00:00'),
      item('oggi tardi', '2026-12-24T23:59'),
      item('domani', '2026-12-25'),
      item('dopodomani', '2026-12-26T00:00')
    ],
    now
  )
  assert.deepEqual(titles(result.today), ['oggi presto', 'oggi tardi'])
  assert.deepEqual(titles(result.tomorrow), ['domani'])
})

test('importanti e scadenze vengono prima, poi conta l’orario', () => {
  const result = summarize(
    [
      item('normale', '2026-12-24T08:00'),
      item('importante', '2026-12-24T17:00', { important: true }),
      item('scadenza', '2026-12-24T12:00', { kind: 'deadline' })
    ],
    now
  )
  assert.deepEqual(titles(result.today), ['scadenza', 'importante', 'normale'])
})

test('gli impegni di più giorni compaiono in ogni giorno che occupano', () => {
  const result = summarize(
    [
      item('fino a oggi', '2026-12-20', { end: '2026-12-25' }),
      item('fino a domani', '2026-12-20', { end: '2026-12-26' }),
      item('finisce a mezzanotte', '2026-12-24T20:00', { end: '2026-12-25T00:00' }),
      item('oltre mezzanotte', '2026-12-24T22:00', { end: '2026-12-25T02:00' }),
      item('già finito', '2026-12-20', { end: '2026-12-24' })
    ],
    now
  )
  assert.deepEqual(titles(result.today), [
    'fino a oggi',
    'fino a domani',
    'finisce a mezzanotte',
    'oltre mezzanotte'
  ])
  assert.deepEqual(titles(result.tomorrow), ['fino a domani', 'oltre mezzanotte'])
})

test('le scadenze in arrivo vanno da dopodomani a 14 giorni, anche a cavallo d’anno', () => {
  const deadline = (title: string, start: string) => item(title, start, { kind: 'deadline' })
  const result = summarize(
    [
      deadline('troppo lontana', '2027-01-08'),
      deadline('ultimo giorno', '2027-01-07T23:00'),
      deadline('dopodomani', '2026-12-26'),
      deadline('domani', '2026-12-25'),
      deadline('passata', '2026-12-10'),
      item('evento normale', '2026-12-28')
    ],
    now
  )
  assert.deepEqual(titles(result.deadlines), ['dopodomani', 'ultimo giorno'])
  assert.deepEqual(titles(result.tomorrow), ['domani'])
})

test('i giorni mancanti sono corretti anche con il cambio di ora legale', () => {
  assert.equal(daysUntil('2026-03-30T00:00', new Date(2026, 2, 28, 23, 59)), 2)
  assert.equal(daysUntil('2026-10-26', new Date(2026, 9, 24, 0, 1)), 2)
})
