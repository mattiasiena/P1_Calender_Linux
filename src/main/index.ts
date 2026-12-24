import { join } from 'node:path'
import { app, BrowserWindow, ipcMain, Menu, nativeTheme, shell, Tray } from 'electron'
import windowsIcon from '../../resources/icon.ico?asset'
import linuxIcon from '../../resources/icon.png?asset'
import { developer } from '../shared/developer'
import type { ItemDraft } from '../shared/item'
import { deleteItem, listItems, saveItem } from './database'
import { startReminders } from './reminders'

// Lo stesso di appId in electron-builder.yml: Windows lo usa per dare alle notifiche il nome e
// l'icona dell'app installata. In sviluppo l'app installata non c'è e resta quello di Electron.
const APP_ID = 'it.calendario.app'
if (app.isPackaged) app.setAppUserModelId(APP_ID)

// Il formato .ico, che contiene l'icona in varie misure, funziona solo su Windows.
const icon = process.platform === 'win32' ? windowsIcon : linuxIcon

// Barra del titolo scura, in tinta con l'interfaccia.
nativeTheme.themeSource = 'dark'

function createWindow(): void {
  const window = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    show: false,
    autoHideMenuBar: true,
    icon,
    backgroundColor: '#0b1426', // come --app-background in palette.css
    webPreferences: {
      preload: join(__dirname, '../preload/index.js')
    }
  })

  // Mostra la finestra solo a pagina caricata, per evitare il lampo bianco iniziale. L'evento
  // 'ready-to-show' non va bene: su Linux con Wayland non arriva finché la finestra è nascosta.
  window.webContents.once('did-finish-load', () => window.show())

  // L'app è locale: non apre altre finestre, e nel browser solo il profilo dello sviluppatore.
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (url === developer.url) void shell.openExternal(url)
    return { action: 'deny' }
  })

  // In sviluppo carica dal server di Vite (hot reload), altrimenti dai file compilati.
  const devUrl = process.env['ELECTRON_RENDERER_URL']
  if (!app.isPackaged && devUrl) {
    void window.loadURL(devUrl)
  } else {
    void window.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

ipcMain.handle('items:list', listItems)
ipcMain.handle('items:save', (_event, draft: ItemDraft) => saveItem(draft))
ipcMain.handle('items:delete', (_event, id: number) => deleteItem(id))

function showWindow(): void {
  const [window] = BrowserWindow.getAllWindows()
  if (!window) return createWindow()
  if (window.isMinimized()) window.restore()
  window.show()
  window.focus()
}

// Senza riferimento il garbage collector eliminerebbe l'icona.
let tray: Tray | undefined

function createTray(): void {
  tray = new Tray(icon)
  tray.setToolTip('Calendario')
  tray.on('click', showWindow)
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: 'Apri', click: showWindow },
      { type: 'separator' },
      { label: 'Esci', click: () => app.quit() }
    ])
  )
}

// Una sola copia alla volta: due copie manderebbero ogni promemoria due volte.
if (app.requestSingleInstanceLock()) {
  app.on('second-instance', showWindow)
  // Chiusa la finestra il programma resta attivo per i promemoria: si esce dall'icona nella tray.
  app.on('window-all-closed', () => {})
  void app.whenReady().then(() => {
    createTray()
    startReminders(showWindow)
    createWindow()
  })
} else {
  app.quit()
}
