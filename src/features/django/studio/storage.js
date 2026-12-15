// Pliki projektu trafiają do localStorage (tylko różnice względem plików startowych), a baza SQLite do IndexedDB.
const filesKey = (id) => `django-files-${id}`

export function loadChanges(id) {
  try {
    const saved = JSON.parse(localStorage.getItem(filesKey(id)))
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? Object.fromEntries(Object.entries(saved).filter(([, content]) => content === null || typeof content === 'string')) : {}
  } catch { return {} }
}

export function saveChanges(id, changes) {
  try {
    if (Object.keys(changes).length) localStorage.setItem(filesKey(id), JSON.stringify(changes))
    else localStorage.removeItem(filesKey(id))
    return true
  } catch { return false }
}

export function readSetting(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback } }
export function writeSetting(key, value) { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* Ustawienia działają też bez zapisu. */ } }

let connection = null
function open() {
  connection ||= new Promise((resolve, reject) => {
    const request = indexedDB.open('django-studio', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('databases')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  return connection
}

async function run(mode, action) {
  try {
    const store = (await open()).transaction('databases', mode).objectStore('databases')
    return await new Promise((resolve, reject) => { const request = action(store); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error) })
  } catch { return null }
}

export const loadDatabase = (id) => run('readonly', (store) => store.get(id))
export const saveDatabase = (id, bytes) => run('readwrite', (store) => bytes ? store.put(bytes, id) : store.delete(id))
