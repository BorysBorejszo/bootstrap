import { defineConfig } from 'vite'
import wpfRunner from './tools/vite-plugin-wpf.js'

export default defineConfig({
  plugins: [wpfRunner()],
})
