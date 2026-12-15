// Zapis podejścia do testu lub próbnego egzaminu, żeby odświeżenie strony nie zerowało czasu ani odpowiedzi.
import { useCallback, useEffect, useState } from 'react'

const key = (id) => `programming-lab-exam-${id}`
export function useSession(id) {
  const [session, setSession] = useState(() => { try { return JSON.parse(localStorage.getItem(key(id))) } catch { return null } })
  const save = useCallback((next) => setSession((current) => {
    const value = typeof next === 'function' ? next(current) : next
    try { if (value) localStorage.setItem(key(id), JSON.stringify(value)); else localStorage.removeItem(key(id)) } catch { /* Podejście zostaje w pamięci do zamknięcia karty. */ }
    return value
  }), [id])
  return [session, save]
}

// Sekundy do końca albo 0. Liczone od godziny rozpoczęcia, więc działa też po odświeżeniu.
export function useCountdown(startedAt, minutes, active) {
  const left = () => Math.max(0, Math.round((startedAt + minutes * 60000 - Date.now()) / 1000))
  const [, tick] = useState(0)
  useEffect(() => { if (!active) return undefined; const timer = setInterval(() => tick((value) => value + 1), 1000); return () => clearInterval(timer) }, [active])
  return active ? left() : null
}
export const clock = (seconds) => { const hours = Math.floor(seconds / 3600); return `${hours ? `${hours}:` : ''}${String(Math.floor(seconds / 60) % 60).padStart(hours ? 2 : 1, '0')}:${String(seconds % 60).padStart(2, '0')}` }
export const shuffle = (list) => { const copy = [...list]; for (let i = copy.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]] } return copy }
// Polska odmiana: plural(5, 'punkt', 'punkty', 'punktów').
export const plural = (count, one, few, many) => count === 1 ? one : count % 10 >= 2 && count % 10 <= 4 && !(count % 100 >= 12 && count % 100 <= 14) ? few : many
