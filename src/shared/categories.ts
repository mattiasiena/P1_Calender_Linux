/**
 * Le tipologie di impegno, nell'ordine del menu. Per aggiungerne una basta una riga qui.
 * I nomi a sinistra sono salvati nel database: non vanno cambiati né tolti.
 */
export const categories = {
  party: { label: 'Festa', color: '#f472b6' },
  bill: { label: 'Bolletta', color: '#f05252' },
  movie: { label: 'Film', color: '#c084fc' },
  shopping: { label: 'Spesa', color: '#a3e635' },
  work: { label: 'Lavoro', color: '#cbd5e1' },
  study: { label: 'Studio', color: '#facc15' },
  health: { label: 'Salute', color: '#34d399' },
  sport: { label: 'Sport', color: '#fb923c' },
  travel: { label: 'Viaggio', color: '#22d3ee' },
  other: { label: 'Altro', color: '#6ea8fe' }
}

export type Category = keyof typeof categories
