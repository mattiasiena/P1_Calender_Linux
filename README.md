# Calendario

App desktop per gestire eventi, promemoria e attività personali.
Electron + TypeScript + React + FullCalendar.

## Comandi

| Comando             | Cosa fa                                                   |
| ------------------- | --------------------------------------------------------- |
| `npm install`       | Installa le dipendenze (solo la prima volta)              |
| `npm run dev`       | Avvia l'app in sviluppo, con aggiornamento automatico     |
| `npm run typecheck` | Controlla i tipi TypeScript                               |
| `npm test`          | Esegue i test (`tests/`)                                  |
| `npm run build`     | Controlla i tipi e compila in `out/`                      |
| `npm start`         | Avvia la versione compilata in `out/`                     |

## Struttura

- `src/main` – processo principale: finestra, icona nella tray, promemoria e database SQLite
- `src/preload` – ponte sicuro tra interfaccia e processo principale
- `src/renderer` – interfaccia React: home (`Home.tsx`), calendario (`Calendar.tsx`) e
  finestra di modifica (`ItemDialog.tsx`)
- `src/shared` – tipi comuni alle tre parti

Gli impegni sono salvati in `%APPDATA%\Calendario\calendario.db`.

Le tipologie (festa, bolletta, film…) e i loro colori si cambiano in `src/shared/categories.ts`.

Chiudendo la finestra il programma resta attivo nella tray per mostrare i promemoria:
per uscire, clic destro sull'icona e poi "Esci".

## Prossimi passi

- [x] Home: impegni di oggi e domani, scadenze in arrivo
- [x] Impegni: creazione, modifica, trascinamento, salvataggio in SQLite
- [x] Promemoria: notifiche di Windows, app attiva nella tray
- [x] Tipologie con colori e promemoria personalizzabile
- [ ] Attività: lista di cose da fare con scadenza facoltativa
- [ ] Installer `.exe`
