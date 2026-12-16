// Zapis podejść, historii i ustawień nauki, żeby odświeżenie strony nie zerowało czasu ani odpowiedzi.
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { emptyDays, logDay } from '../../features/inf04/study.js'

const CHANGE = 'lab-store'
const key = (id) => `programming-lab-exam-${id}`
// Gdy przeglądarka odmówi zapisu, wartość zostaje w pamięci do zamknięcia karty.
const memory = new Map()
const rawOf = (id) => { if (memory.has(id)) return memory.get(id); try { return localStorage.getItem(key(id)) } catch { return null } }
const parse = (raw) => { try { return JSON.parse(raw) } catch { return null } }
export function store(id, next) {
  const before = rawOf(id)
  const value = typeof next === 'function' ? next(parse(before)) : next
  const raw = value ? JSON.stringify(value) : null
  if (raw === before) return
  try { if (raw) localStorage.setItem(key(id), raw); else localStorage.removeItem(key(id)); memory.delete(id) } catch { memory.set(id, raw) }
  window.dispatchEvent(new Event(CHANGE))
}
const subscribe = (listen) => { window.addEventListener(CHANGE, listen); window.addEventListener('storage', listen); return () => { window.removeEventListener(CHANGE, listen); window.removeEventListener('storage', listen) } }
// Wszystkie miejsca, które czytają ten sam zapis, odświeżają się razem, także w innych kartach.
export function useSession(id) {
  const raw = useSyncExternalStore(subscribe, () => rawOf(id))
  return [useMemo(() => parse(raw), [raw]), useCallback((next) => store(id, next), [id])]
}

// Punkty do celu dziennego. done to ukończona pozycja; ta sama nie liczy się drugi raz tego samego dnia.
export const logPoints = (points, done = null) => { if (points > 0) store('dni', (state) => logDay(state?.days ? state : emptyDays, points, done)) }
export const useDays = () => { const [state, save] = useSession('dni'); return [state?.days ? state : emptyDays, save] }

// Sekundy do końca albo 0. Liczone od godziny rozpoczęcia, więc działa też po odświeżeniu.
export function useCountdown(startedAt, minutes, active) {
  const left = () => Math.max(0, Math.round((startedAt + minutes * 60000 - Date.now()) / 1000))
  const [, tick] = useState(0)
  useEffect(() => { if (!active) return undefined; const timer = setInterval(() => tick((value) => value + 1), 1000); return () => clearInterval(timer) }, [active])
  return active ? left() : null
}
export const clock = (seconds) => { const hours = Math.floor(seconds / 3600); return `${hours ? `${hours}:` : ''}${String(Math.floor(seconds / 60) % 60).padStart(hours ? 2 : 1, '0')}:${String(seconds % 60).padStart(2, '0')}` }
// Polska odmiana: plural(5, 'punkt', 'punkty', 'punktów').
export const plural = (count, one, few, many) => count === 1 ? one : count % 10 >= 2 && count % 10 <= 4 && !(count % 100 >= 12 && count % 100 <= 14) ? few : many
