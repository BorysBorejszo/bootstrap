// Cel dzienny, seria dni i plan nauki do daty egzaminu. Same obliczenia, bez zapisu.
export const POINTS = { answer: 1, task: 5 }
export const GOALS = [10, 20, 30, 50]
export const dayKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
export const parseDay = (key) => { const [year, month, day] = String(key).split('-').map(Number); return new Date(year, month - 1, day) }
const shift = (date, days) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)

export const emptyDays = { goal: 20, days: {} }
// Wpis dnia: punkty i ukończone pozycje, żeby plan wiedział, co zrobiono dzisiaj.
export function logDay(state, points, done = null, date = new Date()) {
  const key = dayKey(date)
  const day = state.days[key] || { points: 0, done: [] }
  if (done && day.done.includes(done)) return state
  const days = { ...state.days, [key]: { points: day.points + points, done: done ? [...day.done, done] : day.done } }
  for (const old of Object.keys(days).sort().slice(0, -400)) delete days[old]
  return { ...state, days }
}
// Dzisiejszy dzień przedłuża serię po osiągnięciu celu, ale przed nim jej nie przerywa.
export function streakOf(state, date = new Date()) {
  const reached = (day) => (state.days[dayKey(day)]?.points || 0) >= state.goal
  let count = 0
  for (let day = reached(date) ? date : shift(date, -1); reached(day); day = shift(day, -1)) count += 1
  return count
}
export const lastDays = (state, count, date = new Date()) => Array.from({ length: count }, (_, index) => { const day = shift(date, index - count + 1); return { date: day, points: state.days[dayKey(day)]?.points || 0 } })

// items: lekcje i zadania w kolejności nauki, exams: próbne arkusze na koniec. Plan liczy się codziennie od nowa z tego, co zostało.
export function buildPlan({ plan, items, exams, done, state, today = new Date() }) {
  const end = parseDay(plan.date)
  const finished = new Set(done)
  const todayDone = new Set(state.days[dayKey(today)]?.done || [])
  const dates = []
  for (let day = shift(today, 0); day < end; day = shift(day, 1)) if (plan.days.includes(day.getDay())) dates.push(day)
  // Pozycje zrobione dzisiaj zostają w dzisiejszym dniu, żeby lista nie rosła w trakcie nauki.
  const open = (entry) => !finished.has(entry.id) || todayDone.has(entry.id)
  const rest = items.filter(open).sort((a, b) => todayDone.has(b.id) - todayDone.has(a.id))
  const trials = exams.filter(open)
  const reserve = Math.min(trials.length, Math.floor(dates.length / 4))
  const normal = dates.length - reserve
  const days = dates.map((date, index) => {
    if (index >= normal) return { date, items: [trials[index - normal]], trial: true }
    const from = Math.round((index * rest.length) / normal)
    return { date, items: rest.slice(from, Math.round(((index + 1) * rest.length) / normal)), trial: false }
  })
  const isToday = days[0] && dayKey(days[0].date) === dayKey(today)
  return { days, today: isToday ? days[0] : null, left: items.concat(exams).filter((entry) => !finished.has(entry.id)).length, total: items.length + exams.length, remainingDays: Math.max(0, Math.round((end - shift(today, 0)) / 86400000)) }
}
