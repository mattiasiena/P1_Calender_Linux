import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { app } from 'electron'
import type { Item, ItemDraft } from '../shared/item'

/**
 * Ogni voce porta il database alla versione successiva, conservando i dati. Quelle già usate
 * non vanno modificate: per cambiare la struttura se ne aggiunge una in fondo.
 */
const migrations = [
  `CREATE TABLE IF NOT EXISTS items (
     id        INTEGER PRIMARY KEY,
     title     TEXT    NOT NULL,
     kind      TEXT    NOT NULL CHECK (kind IN ('event', 'deadline')),
     start     TEXT    NOT NULL,
     end       TEXT,
     important INTEGER NOT NULL DEFAULT 0
   )`,
  `ALTER TABLE items ADD COLUMN reminder INTEGER;
   CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)`,
  `ALTER TABLE items ADD COLUMN category TEXT NOT NULL DEFAULT 'other'`,
  `ALTER TABLE items ADD COLUMN description TEXT NOT NULL DEFAULT ''`
]

let database: DatabaseSync | undefined

function open(): DatabaseSync {
  if (!database) {
    const opened = new DatabaseSync(join(app.getPath('userData'), 'calendario.db'))
    try {
      migrate(opened)
    } catch (error) {
      opened.close()
      throw error
    }
    database = opened
  }
  return database
}

function migrate(db: DatabaseSync): void {
  const version = Number(db.prepare('PRAGMA user_version').get()?.['user_version'])
  for (let next = version; next < migrations.length; next++) {
    db.exec(`BEGIN; ${migrations[next]}; PRAGMA user_version = ${next + 1}; COMMIT`)
  }
}

export function listItems(): Item[] {
  const rows = open()
    .prepare(
      'SELECT id, title, description, kind, category, start, end, important, reminder FROM items'
    )
    .all()
  return rows.map((row) => ({ ...row, important: row['important'] === 1 }) as Item)
}

/** Senza `id` crea un impegno nuovo, altrimenti aggiorna quello esistente. */
export function saveItem(draft: ItemDraft): void {
  const { id, title, description, kind, category, start, end, important, reminder } = draft
  open()
    .prepare(
      `INSERT INTO items (id, title, description, kind, category, start, end, important, reminder)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (id) DO UPDATE SET
         title = excluded.title, description = excluded.description,
         kind = excluded.kind, category = excluded.category,
         start = excluded.start, end = excluded.end, important = excluded.important,
         reminder = excluded.reminder`
    )
    .run(id ?? null, title, description, kind, category, start, end, Number(important), reminder)
}

export function deleteItem(id: number): void {
  open().prepare('DELETE FROM items WHERE id = ?').run(id)
}

/** L'ultima volta che i promemoria sono stati controllati, se è già successo. */
export function readLastCheck(): Date | undefined {
  const row = open().prepare("SELECT value FROM settings WHERE key = 'lastCheck'").get()
  return row && new Date(String(row['value']))
}

export function saveLastCheck(date: Date): void {
  open()
    .prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('lastCheck', ?)")
    .run(date.toISOString())
}
