// Python (Pyodide) z Django działa tu, w osobnym wątku, więc nawet zapętlony kod nie blokuje strony.
import { createEngine } from './engine.js'
import django from './runtime/django-5.2.20.zip?url'
import source from './runtime/studio.py?raw'

let channel = 'run'
let engine = null

async function start() {
  const base = new URL(`${import.meta.env.BASE_URL}pyodide/`, self.location.origin).href
  const check = await fetch(`${base}pyodide.mjs`)
  if (!check.ok || !/javascript/.test(check.headers.get('content-type') || '')) throw new Error('missing-pyodide')
  const { loadPyodide } = await import(/* @vite-ignore */ `${base}pyodide.mjs`)
  const archive = await fetch(django)
  if (!archive.ok) throw new Error('Nie udało się wczytać Django.')
  engine = await createEngine({
    loadPyodide, source, indexURL: base,
    django: new Uint8Array(await archive.arrayBuffer()),
    emit: (stream, text) => self.postMessage({ stream, text, channel }),
    timezone: new Date().getTimezoneOffset(),
  })
  return { python: engine.python }
}

const ready = start()
ready.then((info) => self.postMessage({ ready: info }), (error) => self.postMessage({ failed: String(error?.message || error) }))

// Kolejne polecenia czekają na swoją kolej, dlatego kanał wydruku jest zawsze właściwy.
let queue = ready.catch(() => {})
self.onmessage = ({ data }) => {
  queue = queue.then(() => {
    channel = data.channel || 'run'
    try {
      if (!engine) throw new Error('Python nie został uruchomiony.')
      self.postMessage({ id: data.id, result: engine.api[data.name](...data.args) })
    } catch (error) {
      self.postMessage({ id: data.id, error: String(error?.message || error).slice(-1500) })
    }
  })
}
