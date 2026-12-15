// Połączenie z wątkiem Pythona. Jeden wątek wystarcza na całą aplikację.
let worker = null
let counter = 0
let pending = new Map()
let readiness = null
let listener = () => {}

export const onOutput = (handler) => { listener = handler }

function launch() {
  worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module', name: 'django-studio' })
  const current = worker
  readiness = new Promise((resolve, reject) => {
    current.onmessage = ({ data }) => {
      if (current !== worker) return
      if (data.ready) resolve(data.ready)
      else if (data.failed) { reject(new Error(data.failed)); stopPython() }
      else if (data.stream) listener(data)
      else {
        const task = pending.get(data.id)
        pending.delete(data.id)
        if (data.error !== undefined) task?.reject(new Error(data.error))
        else task?.resolve(data.result)
      }
    }
    current.onerror = (event) => { event.preventDefault(); reject(new Error(event.message || 'Nie udało się uruchomić wątku Pythona.')); if (current === worker) stopPython() }
  })
  readiness.catch(() => {})
}

export function startPython() {
  if (!worker) launch()
  return readiness
}

export class Interrupted extends Error {}

// Przerwanie (np. nieskończonej pętli) wymaga zamknięcia wątku; projekt trzeba potem otworzyć ponownie.
export function stopPython() {
  worker?.terminate()
  worker = null
  const waiting = [...pending.values()]
  pending = new Map()
  waiting.forEach((task) => task.reject(new Interrupted('Przerwano')))
}

export async function call(name, args = [], channel = 'run') {
  await startPython()
  return new Promise((resolve, reject) => {
    if (!worker) { reject(new Interrupted('Przerwano')); return }
    const id = ++counter
    pending.set(id, { resolve, reject })
    worker.postMessage({ id, name, args, channel })
  })
}
