import { categories } from '../../shared/categories.ts'
import { addDays, daysUntil } from '../../shared/dates.ts'
import type { Item } from '../../shared/item'
import { DEADLINE_DAYS, summarize } from './summary'

const MAX_ITEMS = 5

const longDate = new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })

interface HomeProps {
  items: Item[]
  now: Date
  onOpenCalendar: () => void
}

export function Home({ items, now, onOpenCalendar }: HomeProps) {
  const { today, tomorrow, deadlines } = summarize(items, now)
  const nextDay = addDays(now, 1)

  return (
    <div className="home">
      <header className="home-header">
        <h1>{longDate.format(now)}</h1>
        <button type="button" className="button button-primary" onClick={onOpenCalendar}>
          Apri calendario
        </button>
      </header>
      <Section
        title="Oggi"
        items={today}
        empty="Nessun impegno per oggi."
        detail={(item) => timeLabel(item, now)}
      />
      <Section
        title="Domani"
        subtitle={longDate.format(nextDay)}
        items={tomorrow}
        empty="Nessun impegno per domani."
        detail={(item) => timeLabel(item, nextDay)}
      />
      <Section
        title="Scadenze in arrivo"
        subtitle={`prossimi ${DEADLINE_DAYS} giorni`}
        items={deadlines}
        empty={`Nessuna scadenza nei prossimi ${DEADLINE_DAYS} giorni.`}
        detail={(item) => `tra ${daysUntil(item.start, now)} giorni`}
      />
    </div>
  )
}

interface SectionProps {
  title: string
  subtitle?: string
  items: Item[]
  empty: string
  detail: (item: Item) => string
}

function Section({ title, subtitle, items, empty, detail }: SectionProps) {
  const hidden = items.length - MAX_ITEMS

  return (
    <section className="card">
      <h2>
        {title} {subtitle && <small>{subtitle}</small>}
      </h2>
      {items.length === 0 ? (
        <p className="muted">{empty}</p>
      ) : (
        <ul>
          {items.slice(0, MAX_ITEMS).map((item) => {
            const { label, color } = categories[item.category]
            return (
              <li key={item.id} style={{ borderLeftColor: color }}>
                <span className="item-title">{item.title}</span>
                {item.category !== 'other' && (
                  <span className="badge" style={{ background: color }}>
                    {label}
                  </span>
                )}
                {item.important && <span className="badge">Importante</span>}
                {item.kind === 'deadline' && <span className="badge badge-deadline">Scadenza</span>}
                <span className="item-detail">{detail(item)}</span>
              </li>
            )
          })}
        </ul>
      )}
      {hidden > 0 && <p className="muted">+{hidden} nel calendario</p>}
    </section>
  )
}

function timeLabel(item: Item, day: Date): string {
  if (daysUntil(item.start, day) < 0) return 'in corso'
  const time = item.start.slice(11)
  if (item.kind === 'deadline') return time ? `entro le ${time}` : 'entro fine giornata'
  return time || 'tutto il giorno'
}
