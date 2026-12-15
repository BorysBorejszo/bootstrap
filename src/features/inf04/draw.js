// Losowanie pytań i historia odpowiedzi. Bez dostępu do przeglądarki, żeby dało się to testować.
import { EXAM, questionBank, SET_SIZE } from './theory.js'

export const emptyHistory = { questions: {}, exams: [], recorded: {} }
export function shuffle(list) { const copy = [...list]; for (let i = copy.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]] } return copy }

// Najpierw pytania, które pojawiły się najmniej razy. Dzięki temu kolejne egzaminy przechodzą przez całą bazę, zanim coś się powtórzy.
const rarest = (questions, history, count) => shuffle(questions).sort((a, b) => (history.questions[a.id]?.seen || 0) - (history.questions[b.id]?.seen || 0)).slice(0, count)

// Liczba pytań z działu zależy od jego wielkości, a suma zawsze wynosi 40.
export function examQuotas(pool = questionBank) {
  const topics = [...new Set(pool.map((entry) => entry.topic))]
  const shares = topics.map((topic) => ({ topic, exact: (pool.filter((entry) => entry.topic === topic).length / pool.length) * EXAM.count }))
  const quotas = new Map(shares.map(({ topic, exact }) => [topic, Math.floor(exact)]))
  const missing = EXAM.count - [...quotas.values()].reduce((sum, value) => sum + value, 0)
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

// Dopisuje zakończone podejście. Powtórne wywołanie dla tego samego podejścia niczego nie zmienia.
export function recordAttempt(history, item, session) {
  if (history.recorded[item.id] === session.startedAt) return history
  const questions = { ...history.questions }
  for (const { id } of session.questions) questions[id] = { seen: (questions[id]?.seen || 0) + 1, ok: session.answers[id] === 0 }
  const score = session.questions.filter(({ id }) => session.answers[id] === 0).length
  return { questions, exams: item.mode === 'exam' ? [...history.exams, { at: session.startedAt, score }].slice(-20) : history.exams, recorded: { ...history.recorded, [item.id]: session.startedAt } }
}
