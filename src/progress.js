// Zapis postępu w przeglądarce oraz kopia do pliku.
import { courses, parsePath } from './courses.js'

const KEY = 'bootstrap-react-lab-progress-v1'
const THEME = 'programming-lab-theme'
const EDITOR = 'programming-lab-editor'
export { KEY as PROGRESS_KEY, THEME as THEME_KEY, EDITOR as EDITOR_KEY }
const OWN = /^(bootstrap-react-lab-progress-v1|programming-lab-|django-|wpf-|android-)/

// Skróty dawnych wersji kodu startowego. Nieruszony stary szkic zastępujemy poprawioną wersją zadania.
const RETIRED = { inf04Gallery: 'krn9rp', inf04Utilities: '900epi', 'python-exam-mail': 'xbsebj', 'python-polymorphism': '1s6wp4t', 'wpf-hello-window': '1gf5y82', 'wpf-window-properties': 'iylz4a', 'wpf-grid': '1ows95m', 'wpf-button-event': '1cpks2c', 'wpf-checkbox': 'mc9v2s' }
const hash = (text) => { let value = 5381; for (const char of text) value = ((value * 33) ^ char.codePointAt(0)) >>> 0; return value.toString(36) }

function read(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback } }
function write(key, value) { try { localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value)); return true } catch { return false } }

const drafts = (items, saved) => Object.fromEntries(items.flatMap((item) => {
  let code = saved?.[item.id]
  if (typeof code !== 'string' || code === item.code || RETIRED[item.id] === hash(code)) return []
  // Starsze szkice tego zadania nie miały identyfikatora sekcji, bez którego nie da się go zaliczyć.
  if (item.id === 'inf04Utilities' && !code.includes('data-lab-id="section"')) code = code.replace(/<section\b/, '<section data-lab-id="section"')
  return [[item.id, code]]
}))

export function loadProgress() {
  const saved = read(KEY, {})
  const source = saved && typeof saved === 'object' ? saved : {}
  // Zadania INF.04 powtarzają się w kursach, części próbnego egzaminu mają własne szkice, a MAUI drugi plik.
  const every = (name) => [...new Set(Object.values(courses).flatMap((course) => course[name]))].flatMap((item) => [item, ...item.parts || []]).flatMap((item) => item.workspace === 'maui' ? [item, { id: `${item.id}#cs`, code: item.codeBehind }] : [item])
  const tasks = every('tasks')
  const lessons = every('lessons')
  const known = new Set(tasks.map((item) => item.id))
  const positions = Object.fromEntries(Object.entries(source.positions || {}).filter(([track, path]) => typeof path === 'string' && parsePath(path)?.track === track))
  return {
    positions,
    completed: Array.isArray(source.completed) ? [...new Set(source.completed)].filter((id) => known.has(id)) : [],
    drafts: drafts(tasks, source.drafts),
    studyDrafts: drafts(lessons, source.studyDrafts),
  }
}
export const saveProgress = (progress) => write(KEY, progress)

export function loadTheme() { try { const theme = localStorage.getItem(THEME); return ['light', 'dark', 'oled'].includes(theme) ? theme : 'oled' } catch { return 'oled' } }
export const saveTheme = (theme) => write(THEME, theme)
export const loadEditor = () => ({ autocomplete: true, syntax: true, ...read(EDITOR, {}) })
export const saveEditor = (settings) => write(EDITOR, settings)

const ownKeys = () => Object.keys(localStorage).filter((key) => OWN.test(key))
export function exportProgress() {
  const data = Object.fromEntries(ownKeys().map((key) => [key, localStorage.getItem(key)]))
  const url = URL.createObjectURL(new Blob([JSON.stringify({ app: 'programming-study-studio', version: 1, data }, null, 2)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `postep-nauki-${new Date().toLocaleDateString('sv')}.json`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// Zwraca dane z pliku albo zgłasza błąd zrozumiały dla użytkownika.
export async function readBackup(file) {
  let content
  try { content = JSON.parse(await file.text()) } catch { throw new Error('To nie jest plik z kopią postępu.') }
  const entries = Object.entries(content?.data || {}).filter(([key, value]) => OWN.test(key) && typeof value === 'string')
  if (content?.app !== 'programming-study-studio' || !entries.some(([key]) => key === KEY)) throw new Error('To nie jest plik z kopią postępu.')
  return entries
}
export async function replaceProgress(entries) {
  const before = ownKeys().map((key) => [key, localStorage.getItem(key)])
  before.forEach(([key]) => localStorage.removeItem(key))
  try { entries.forEach(([key, value]) => localStorage.setItem(key, value)) } catch (error) {
    ownKeys().forEach((key) => localStorage.removeItem(key))
    before.forEach(([key, value]) => localStorage.setItem(key, value))
    throw new Error('W przeglądarce zabrakło miejsca. Nic nie zostało zmienione.', { cause: error })
  }
  // Bazy danych ćwiczeń Django powstaną od nowa z plików projektu.
  await new Promise((resolve) => { try { const request = indexedDB.deleteDatabase('django-studio'); request.onsuccess = request.onerror = request.onblocked = resolve } catch { resolve() } })
}
