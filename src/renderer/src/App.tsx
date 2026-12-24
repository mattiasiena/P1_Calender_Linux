import { useCallback, useEffect, useState } from 'react'
import { toText } from '../../shared/dates.ts'
import { developer } from '../../shared/developer'
import type { Item, ItemDraft } from '../../shared/item'
import { Calendar } from './Calendar'
import { Home } from './Home'
import { ItemDialog } from './ItemDialog'
import { defaultReminder } from './reminder.ts'

const pages = { home: 'Home', calendar: 'Calendario' }

type Page = keyof typeof pages

export function App() {
  const [page, setPage] = useState<Page>('home')
  const [items, setItems] = useState<Item[]>()
  const [draft, setDraft] = useState<ItemDraft>()
  const [error, setError] = useState<string>()
  const now = useNow()

  const refresh = useCallback(
    () =>
      window.api.listItems().then(setItems, () => {
        setError('Non riesco a leggere gli impegni salvati. Riavvia il programma.')
      }),
    []
  )

  useEffect(() => {
    void refresh()
  }, [refresh])

  async function save(item: ItemDraft) {
    await window.api.saveItem(item)
    await afterChange()
  }

  async function remove(id: number) {
    await window.api.deleteItem(id)
    await afterChange()
  }

  function afterChange() {
    setDraft(undefined)
    setError(undefined)
    return refresh()
  }

  async function move(item: Item) {
    try {
      await save(item)
    } catch (cause) {
      setError('Non riesco a salvare lo spostamento: l’impegno è tornato dov’era.')
      throw cause
    }
  }

  return (
    <>
      <nav aria-label="Schermate">
        {(Object.keys(pages) as Page[]).map((key) => (
          <button
            key={key}
            type="button"
            className="button"
            aria-current={page === key ? 'page' : undefined}
            onClick={() => setPage(key)}
          >
            {pages[key]}
          </button>
        ))}
        {items && (
          <button type="button" className="button nav-new" onClick={() => setDraft(newDraft(now))}>
            Nuovo impegno
          </button>
        )}
      </nav>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <main>
        {items && page === 'home' && (
          <Home items={items} now={now} onOpenCalendar={() => setPage('calendar')} />
        )}
        {items && page === 'calendar' && <Calendar items={items} onEdit={setDraft} onMove={move} />}
      </main>
      <footer className="credits">
        Sviluppato da {developer.name} ·{' '}
        <a href={developer.url} target="_blank" rel="noreferrer">
          {developer.url.replace('https://', '')}
        </a>
      </footer>
      {draft && (
        <ItemDialog
          draft={draft}
          onSave={save}
          onDelete={remove}
          onClose={() => setDraft(undefined)}
        />
      )}
    </>
  )
}

/** Un evento di un'ora che parte dalla prossima ora piena. */
function newDraft(now: Date): ItemDraft {
  const start = new Date(now)
  start.setHours(now.getHours() + 1, 0)
  return {
    title: '',
    description: '',
    kind: 'event',
    category: 'other',
    start: toText(start, false),
    end: null,
    important: false,
    reminder: defaultReminder(false)
  }
}

/** L'ora attuale, aggiornata ogni minuto: a mezzanotte "oggi" e "domani" cambiano da soli. */
function useNow(): Date {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(timer)
  }, [])
  return now
}
