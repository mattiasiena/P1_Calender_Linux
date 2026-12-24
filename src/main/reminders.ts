import { app, Notification } from 'electron'
import type { Item } from '../shared/item'
import { listItems, readLastCheck, saveLastCheck } from './database'
import { describe, dueReminders } from './due.ts'

const MINUTE = 60_000

// Senza riferimento il garbage collector eliminerebbe la notifica, e il clic non farebbe nulla.
const shown = new Set<Notification>()

/** Controlla allo scoccare di ogni minuto e mostra una notifica per ogni promemoria arrivato all'ora. */
export function startReminders(onClick: () => void): void {
  let lastCheck: Date | undefined

  function check(): void {
    try {
      const now = new Date()
      const since = lastCheck ?? readLastCheck()
      const due = since ? dueReminders(listItems(), since, now) : []
      // Prima di notificare: se qualcosa va storto non si ripete la stessa notifica ogni volta.
      lastCheck = now
      for (const item of due) notify(item, now, onClick)
      if (!since || due.length > 0) saveLastCheck(now)
    } catch (error) {
      console.error('Controllo dei promemoria non riuscito:', error)
    }
    setTimeout(check, MINUTE - (Date.now() % MINUTE))
  }

  check()

  // Alla prossima apertura si riparte da qui, recuperando i promemoria persi nel frattempo.
  app.on('before-quit', () => {
    try {
      if (lastCheck) saveLastCheck(lastCheck)
    } catch (error) {
      console.error('Salvataggio dell’ultimo controllo non riuscito:', error)
    }
  })
}

function notify(item: Item, now: Date, onClick: () => void): void {
  const notification = new Notification({ title: item.title, body: describe(item, now) })
  shown.add(notification)
  notification.on('click', () => {
    shown.delete(notification)
    onClick()
  })
  notification.on('failed', (_event, error) => {
    shown.delete(notification)
    console.error('Notifica non mostrata:', error)
  })
  notification.show()
}
