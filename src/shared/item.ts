import type { Category } from './categories'

/** Un impegno del calendario. */
export interface Item {
  id: number
  title: string
  /** Testo libero, anche su più righe; vuoto se non c'è. */
  description: string
  kind: 'event' | 'deadline'
  category: Category
  /** Ora locale: `YYYY-MM-DD` se dura tutto il giorno, altrimenti `YYYY-MM-DDTHH:mm`. */
  start: string
  /** Stesso formato di `start`. Escluso: un impegno che finisce il 26 non occupa il 26. */
  end: string | null
  important: boolean
  /**
   * Minuti di anticipo del promemoria; `null` se non c'è. Senza orario si contano dalle 9 del
   * giorno stesso, e sono negativi se l'avviso arriva più tardi.
   */
  reminder: number | null
}

/** Un impegno da salvare: senza `id` è nuovo. */
export type ItemDraft = Omit<Item, 'id'> & { id?: number }

/** Funzioni che il processo principale mette a disposizione dell'interfaccia. */
export interface Api {
  listItems: () => Promise<Item[]>
  saveItem: (draft: ItemDraft) => Promise<void>
  deleteItem: (id: number) => Promise<void>
}
