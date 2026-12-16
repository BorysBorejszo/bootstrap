// Losowanie pytań, historia odpowiedzi, powtórki w odstępach i statystyki. Bez dostępu do przeglądarki, żeby dało się to testować.
import { EXAM, questionBank, SET_SIZE } from './theory.js'
import { TOPICS, topicOf } from './topics.js'

export const emptyHistory = { questions: {}, exams: [], recorded: {} }
export function shuffle(list) { const copy = [...list]; for (let i = copy.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]] } return copy }

// Najpierw pytania, które pojawiły się najmniej razy. Dzięki temu kolejne egzaminy przechodzą przez całą bazę, zanim coś się powtórzy.
const rarest = (questions, history, count) => shuffle(questions).sort((a, b) => (history.questions[a.id]?.seen || 0) - (history.questions[b.id]?.seen || 0)).slice(0, count)

// Liczba pytań z działu zależy od jego wielkości, a suma zawsze wynosi tyle, ile ma egzamin.
export function examQuotas(pool = questionBank, count = EXAM.count) {
  const topics = [...new Set(pool.map((entry) => entry.topic))]
  const shares = topics.map((topic) => ({ topic, exact: (pool.filter((entry) => entry.topic === topic).length / pool.length) * count }))
  const quotas = new Map(shares.map(({ topic, exact }) => [topic, Math.floor(exact)]))
  const missing = count - [...quotas.values()].reduce((sum, value) => sum + value, 0)
  for (const { topic } of [...shares].sort((first, second) => (second.exact % 1) - (first.exact % 1)).slice(0, missing)) quotas.set(topic, quotas.get(topic) + 1)
  return quotas
}

export const mistakesOf = (history, bank = questionBank) => bank.filter((entry) => history.questions[entry.id]?.ok === false)

// pool to baza wybrana na stronie egzaminu. Zestawy tematyczne mają własne pytania.
export function drawQuestions(item, history = emptyHistory, pool = questionBank) {
  if (item.mode === 'mistakes') return shuffle(mistakesOf(history, pool)).slice(0, SET_SIZE * 2)
  if (item.mode !== 'exam') return shuffle(rarest(item.questions, history, SET_SIZE))
  return shuffle([...examQuotas(pool)].flatMap(([topic, count]) => rarest(pool.filter((entry) => entry.topic === topic), history, count)))
}

// Własny egzamin: działy, liczba pytań i kolejność. order: 'new' (najpierw nowe), 'weak' (najpierw błędne) albo 'random'.
export const customPool = (pool, topics = []) => topics.length ? pool.filter((entry) => topics.includes(topicOf(entry))) : pool
export function drawCustom({ topics, count, order }, history, pool) {
  const chosen = customPool(pool, topics)
  if (order === 'random') return shuffle(chosen).slice(0, count)
  if (order === 'new') return shuffle(rarest(chosen, history, count))
  const weight = (entry) => { const past = history.questions[entry.id]; return !past ? 1 : past.ok ? 2 : 0 }
  return shuffle(shuffle(chosen).sort((a, b) => weight(a) - weight(b)).slice(0, count))
}

// --- powtórki w odstępach ---
// Dobra odpowiedź przesuwa pytanie do następnego pudełka, zła do pierwszego. Liczba dni rośnie z numerem pudełka.
export const INTERVALS = [0, 1, 3, 7, 14, 30, 60]
const DAY = 86400000
export const startOfDay = (now) => { const day = new Date(now); day.setHours(0, 0, 0, 0); return day.getTime() }
const later = (now, days) => { const day = new Date(startOfDay(now)); day.setDate(day.getDate() + days); return day.getTime() }
export const isDue = (past, now = Date.now()) => Boolean(past) && (past.due === undefined || past.due <= now)
export function answerCard(past, ok, now = Date.now()) {
  const good = (past?.good ?? (past?.ok ? 1 : 0)) + (ok ? 1 : 0)
  // Kilka dobrych odpowiedzi jednego dnia nie może przesunąć pytania o wiele tygodni.
  const box = !ok ? 0 : isDue(past, now) || !past ? Math.min((past?.box ?? 0) + 1, INTERVALS.length - 1) : past.box
  return { seen: (past?.seen || 0) + 1, ok, good, box, due: !ok || isDue(past, now) || !past ? later(now, INTERVALS[box]) : past.due }
}
export const dueOf = (history, pool, now = Date.now()) => pool.filter((entry) => isDue(history.questions[entry.id], now))
export function recordAnswers(history, results, now = Date.now()) {
  const questions = { ...history.questions }
  for (const [id, ok] of Object.entries(results)) questions[id] = answerCard(questions[id], ok, now)
  return { ...history, questions }
}

// Dopisuje zakończone podejście. Powtórne wywołanie dla tego samego podejścia niczego nie zmienia.
export function recordAttempt(history, item, session, now = Date.now()) {
  if (history.recorded[item.id] === session.startedAt) return history
  const next = recordAnswers(history, Object.fromEntries(session.questions.map(({ id }) => [id, session.answers[id] === 0])), now)
  const score = session.questions.filter(({ id }) => session.answers[id] === 0).length
  const result = { at: session.startedAt, score, ...(session.custom ? { total: session.questions.length, custom: true } : {}) }
  return { ...next, exams: item.mode === 'exam' ? [...history.exams, result].slice(-40) : history.exams, recorded: { ...history.recorded, [item.id]: session.startedAt } }
}

// --- raport gotowości ---
// Dla każdego działu: ile pytań widziałeś i jaka część ostatnich odpowiedzi była dobra.
export function readiness(history, pool) {
  const topics = TOPICS.map((topic) => ({ topic, total: 0, seen: 0, ok: 0 }))
  const rows = new Map(topics.map((row) => [row.topic, row]))
  for (const entry of pool) { const row = rows.get(topicOf(entry)); const past = history.questions[entry.id]; row.total += 1; if (past) { row.seen += 1; if (past.ok) row.ok += 1 } }
  const used = topics.filter((row) => row.total).map((row) => ({ ...row, rate: row.seen ? row.ok / row.seen : null }))
  const seen = used.reduce((sum, row) => sum + row.seen, 0)
  const total = used.reduce((sum, row) => sum + row.total, 0)
  // Mała liczba odpowiedzi nie może dać wyniku 0% ani 100%, więc każdy dział zaczyna od jednej dobrej i trzech złych, czyli od zgadywania.
  const expected = total ? used.reduce((sum, row) => sum + (row.total / total) * ((row.ok + 1) / (row.seen + 4)), 0) : 0
  const weakest = used.filter((row) => row.seen >= 3 && row.rate < 0.8).sort((a, b) => a.rate - b.rate).slice(0, 3)
  return { topics: used, seen, total, points: seen >= EXAM.count ? Math.round(expected * EXAM.count) : null, weakest }
}
export const daysUntil = (from, to) => Math.round((startOfDay(to) - startOfDay(from)) / DAY)
