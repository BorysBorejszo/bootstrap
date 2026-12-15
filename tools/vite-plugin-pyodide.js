// Udostępnia pliki Pyodide (Python w WebAssembly) pod adresem /pyodide/ — bez internetu i bez kopiowania do repozytorium.
import { createReadStream, existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const TYPES = { 'pyodide.mjs': 'text/javascript', 'pyodide.asm.mjs': 'text/javascript', 'pyodide.asm.wasm': 'application/wasm', 'python_stdlib.zip': 'application/zip', 'pyodide-lock.json': 'application/json' }

export default function pyodideFiles() {
  let folder = ''
  let building = false
  const serve = (server) => {
    server.middlewares.use((request, response, next) => {
      const name = /\/pyodide\/([\w.-]+)(?:\?.*)?$/.exec(request.url || '')?.[1]
      if (!name || !TYPES[name]) { next(); return }
      const path = join(folder, name)
      if (!existsSync(path)) { response.statusCode = 404; response.end('Brak pakietu pyodide. Uruchom: npm install'); return }
      response.setHeader('Content-Type', TYPES[name])
      response.setHeader('Cache-Control', 'no-cache')
      createReadStream(path).pipe(response)
    })
  }
  return {
    name: 'pyodide-files',
    config: () => ({ worker: { format: 'es' } }),
    configResolved(config) { folder = join(config.root, 'node_modules', 'pyodide'); building = config.command === 'build' },
    configureServer: serve,
    buildStart() {
      if (!building) return
      for (const name of Object.keys(TYPES)) {
        const path = join(folder, name)
        if (!existsSync(path)) this.error('Brak pakietu pyodide. Uruchom: npm install')
        this.emitFile({ type: 'asset', fileName: `pyodide/${name}`, source: readFileSync(path) })
      }
    },
  }
}
