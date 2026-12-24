import react from '@vitejs/plugin-react'
import { defineConfig } from 'electron-vite'

// Gli entry point sono quelli predefiniti di electron-vite:
// src/main/index.ts, src/preload/index.ts, src/renderer/index.html
export default defineConfig({
  main: {},
  preload: {},
  renderer: {
    plugins: [react()]
  }
})
