import { defineConfig } from 'vite'
import wpfRunner from './tools/vite-plugin-wpf.js'
import pyodideFiles from './tools/vite-plugin-pyodide.js'

export default defineConfig({
  plugins: [wpfRunner(), pyodideFiles()],
})
