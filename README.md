# Calendario per Linux

App desktop per gestire eventi, promemoria e attività personali. Questa è la versione per Linux;
quella per Windows 10 e 11 è in [P1_calender](https://github.com/mattiasiena/P1_calender).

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
| `npm run dist`      | Crea i pacchetti in `dist/`, da un computer Linux         |

## Struttura

- `src/main` – processo principale: finestra, icona nella tray, promemoria e database SQLite
- `src/preload` – ponte sicuro tra interfaccia e processo principale
- `src/renderer` – interfaccia React: home (`Home.tsx`), calendario (`Calendar.tsx`) e
  finestra di modifica (`ItemDialog.tsx`)
- `src/shared` – tipi comuni alle tre parti

Gli impegni sono salvati in `~/.config/Calendario/calendario.db`.

Le tipologie (festa, bolletta, film…) e i loro colori si cambiano in `src/shared/categories.ts`.

Chiudendo la finestra il programma resta attivo nella tray per mostrare i promemoria:
per uscire, clic destro sull'icona e poi "Esci".

## Pacchetti

I pacchetti, a 64 bit, si scaricano dalla
[pagina delle versioni](https://github.com/mattiasiena/P1_Calender_Linux/releases/latest). A ogni push GitHub
li ricrea, li installa e li apre su Ubuntu 22.04 e 24.04 (`.github/workflows/linux.yml`).

- `Calendario-<versione>-linux-amd64.deb` per Ubuntu, Debian e Mint:
  `sudo apt install ./Calendario-<versione>-linux-amd64.deb`
- `Calendario-<versione>-linux-x86_64.AppImage` per le altre distribuzioni: si rende eseguibile con
  `chmod +x` e si apre, senza installare nulla. Serve FUSE, già presente in quasi tutti i desktop.

Alcuni desktop, come GNOME senza l'estensione AppIndicator, non mostrano le icone nella tray. Chiusa
la finestra il programma resta comunque attivo: per riaprirla basta avviarlo di nuovo, e per uscire
si preme Ctrl+Q con la finestra aperta.

## Prossimi passi

- [x] Home: impegni di oggi e domani, scadenze in arrivo
- [x] Impegni: creazione, modifica, trascinamento, salvataggio in SQLite
- [x] Promemoria: notifiche, app attiva nella tray
- [x] Tipologie con colori e promemoria personalizzabile
- [ ] Attività: lista di cose da fare con scadenza facoltativa
- [x] Pacchetti `deb` e `AppImage`
