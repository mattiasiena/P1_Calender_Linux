import { contextBridge, ipcRenderer } from 'electron'
import type { Api } from '../shared/item'

// Unico punto di contatto tra interfaccia e sistema.
const api: Api = {
  listItems: () => ipcRenderer.invoke('items:list'),
  saveItem: (draft) => ipcRenderer.invoke('items:save', draft),
  deleteItem: (id) => ipcRenderer.invoke('items:delete', id)
}

contextBridge.exposeInMainWorld('api', api)
