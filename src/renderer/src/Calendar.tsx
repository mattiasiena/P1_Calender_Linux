import FullCalendar, {
  type DateSelectInfo,
  type EventApi,
  type EventChangeInfo,
  type EventInput
} from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/react/daygrid'
import interactionPlugin from '@fullcalendar/react/interaction'
import itLocale from '@fullcalendar/react/locales/it'
import classicThemePlugin from '@fullcalendar/react/themes/classic'
import timeGridPlugin from '@fullcalendar/react/timegrid'
import { useMemo } from 'react'

import '@fullcalendar/react/skeleton.css'
import '@fullcalendar/react/themes/classic/theme.css'
import { categories } from '../../shared/categories.ts'
import { toText } from '../../shared/dates.ts'
import type { Item, ItemDraft } from '../../shared/item'
import { defaultReminder, fitReminder } from './reminder.ts'

const plugins = [dayGridPlugin, timeGridPlugin, interactionPlugin, classicThemePlugin]

const headerToolbar = {
  left: 'prev,next today',
  center: 'title',
  right: 'dayGridMonth,timeGridWeek,timeGridDay'
}

const views = {
  timeGridDay: { viewClass: 'day-view' }
}

function toEvent(item: Item): EventInput {
  return {
    id: String(item.id),
    // Il colore indica la tipologia: le scadenze si riconoscono dalla bandierina.
    title: item.kind === 'deadline' ? `⚑ ${item.title}` : item.title,
    start: item.start,
    end: item.end ?? undefined,
    allDay: !item.start.includes('T'),
    durationEditable: item.kind === 'event',
    color: categories[item.category].color
  }
}

interface CalendarProps {
  items: Item[]
  onEdit: (draft: ItemDraft) => void
  onMove: (item: Item) => Promise<void>
}

export function Calendar({ items, onEdit, onMove }: CalendarProps) {
  const events = useMemo(() => items.map(toEvent), [items])

  const itemOf = (event: EventApi) => items.find((item) => item.id === Number(event.id))!

  function create({ start, end, allDay }: DateSelectInfo) {
    onEdit({
      title: '',
      description: '',
      kind: 'event',
      category: 'other',
      start: toText(start, allDay),
      end: toText(end, allDay),
      important: false,
      reminder: defaultReminder(allDay)
    })
  }

  function move({ event, revert }: EventChangeInfo) {
    const item = itemOf(event)
    onMove({
      ...item,
      start: toText(event.start!, event.allDay),
      end: event.end && toText(event.end, event.allDay),
      reminder: fitReminder(item.reminder, !item.start.includes('T'), event.allDay)
    }).catch(revert)
  }

  return (
    <FullCalendar
      plugins={plugins}
      locale={itLocale}
      initialView="dayGridMonth"
      views={views}
      headerToolbar={headerToolbar}
      height="100%"
      tableClass="calendar-table"
      tableHeaderClass="calendar-header"
      nowIndicator
      timedText="Con orario"
      events={events}
      selectable
      select={create}
      eventClick={({ event }) => onEdit(itemOf(event))}
      editable
      eventDrop={move}
      eventResize={move}
    />
  )
}
