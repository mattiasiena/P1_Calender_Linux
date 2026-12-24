import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fitReminder, fromCustom, toCustom } from '../src/renderer/src/reminder.ts'

const HOUR = 60
const DAY = 24 * HOUR

test('con orario: sceglie l’unità più comoda e torna allo stesso valore', () => {
  const expected: [number, number, string][] = [
    [45, 45, 'minutes'],
    [90, 90, 'minutes'],
    [3 * HOUR, 3, 'hours'],
    [2 * DAY, 2, 'days'],
    [14 * DAY, 2, 'weeks']
  ]
  for (const [minutes, amount, unit] of expected) {
    const custom = toCustom(minutes, false)
    assert.deepEqual([custom.amount, custom.unit], [amount, unit])
    assert.equal(fromCustom(custom, false), minutes)
  }
})

test('senza orario: giorni di anticipo e ora si contano dalle 9', () => {
  const eveningBefore = fromCustom({ amount: 1, unit: 'days', time: '18:00' }, true)
  assert.equal(eveningBefore, 15 * HOUR)
  const sameDayNoon = fromCustom({ amount: 0, unit: 'days', time: '12:30' }, true)
  assert.equal(sameDayNoon, -3.5 * HOUR)
})

test('senza orario: ogni ora del giorno si rilegge com’era', () => {
  for (const amount of [0, 1, 3]) {
    for (const time of ['00:00', '08:59', '09:00', '09:01', '23:59']) {
      const custom = { amount, unit: 'days' as const, time }
      assert.deepEqual(toCustom(fromCustom(custom, true), true), custom)
    }
  }
})

test('se non cambia "tutto il giorno" il promemoria resta identico', () => {
  assert.equal(fitReminder(45, false, false), 45)
  assert.equal(fitReminder(15 * HOUR, true, true), 15 * HOUR)
  assert.equal(fitReminder(null, false, true), null)
})

test('acquistando o perdendo l’orario restano i giorni di anticipo', () => {
  assert.equal(fitReminder(45, false, true), 0)
  assert.equal(fitReminder(2 * DAY, false, true), 2 * DAY)
  assert.equal(fitReminder(15 * HOUR, true, false), DAY)
  assert.equal(fitReminder(-3 * HOUR, true, false), 0)
})
