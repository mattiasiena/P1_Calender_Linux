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
| `npm run dist`      | Crea l'installer per Windows in `dist/`                   |
| `npm run dist:linux` | Crea i pacchetti per Linux in `dist/`, da un PC Linux    |

## Struttura

- `src/main` – processo principale: finestra, icona nella tray, promemoria e database SQLite
- `src/preload` – ponte sicuro tra interfaccia e processo principale
- `src/renderer` – interfaccia React: home (`Home.tsx`), calendario (`Calendar.tsx`) e
  finestra di modifica (`ItemDialog.tsx`)
- `src/shared` – tipi comuni alle tre parti

Gli impegni sono salvati in `%APPDATA%\Calendario\calendario.db` su Windows e in
`~/.config/Calendario/calendario.db` su Linux.

Le tipologie (festa, bolletta, film…) e i loro colori si cambiano in `src/shared/categories.ts`.

Chiudendo la finestra il programma resta attivo nella tray per mostrare i promemoria:
per uscire, clic destro sull'icona e poi "Esci".

## Installer per Windows

`npm run dist` crea `dist/Calendario-Setup-<versione>.exe`, per Windows 10 e 11 a 64 bit: basta
copiare quel file sull'altro computer e aprirlo. Non servono Node.js né permessi di amministratore.

- L'installer non è firmato, quindi Windows può mostrare "PC protetto da Windows": si prosegue
  con "Ulteriori informazioni" e poi "Esegui comunque".
- Per aggiornare si alza `version` in `package.json`, si ricrea l'installer e lo si apre sopra
  la versione installata. Gli impegni restano, anche disinstallando.
- Ogni computer ha i propri impegni: non c'è sincronizzazione.
- La versione installata e quella di sviluppo usano gli stessi impegni e non si aprono insieme:
  prima di passare dall'una all'altra, "Esci" dall'icona nella tray.

## Pacchetti per Linux

A ogni push GitHub crea i pacchetti a 64 bit, li installa e li apre su Ubuntu 22.04 e 24.04
(`.github/workflows/linux.yml`). Si scaricano dalla scheda Actions del repository.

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
- [x] Promemoria: notifiche di Windows, app attiva nella tray
- [x] Tipologie con colori e promemoria personalizzabile
- [ ] Attività: lista di cose da fare con scadenza facoltativa
- [x] Installer `.exe`
