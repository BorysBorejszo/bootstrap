// Trzy pytania po lekcji. Najlepszy wynik zostaje zapisany i widać go przy lekcji.
import React, { useState } from 'react'
import { useModal, useEscape } from '../WorkspaceComponents.jsx'
import { shuffle } from '../../features/inf04/draw.js'
import { lessonQuizzes } from '../../features/inf04/lessonQuiz.js'
import { POINTS } from '../../features/inf04/study.js'
import { Question } from './QuizParts.jsx'
import { logPoints, store } from './session.js'
import './inf04.css'

export default function LessonQuiz({ lesson, close }) {
  const questions = lessonQuizzes[lesson.id]
  const [orders, setOrders] = useState(() => questions.map(() => shuffle([0, 1, 2, 3])))
  const [answers, setAnswers] = useState({})
  const panel = useModal()
  useEscape(close)
  const finished = Object.keys(answers).length === questions.length
  const score = Object.values(answers).filter((answer) => answer === 0).length
  const choose = (index, answer) => {
    const next = { ...answers, [index]: answer }
    setAnswers(next)
    if (Object.keys(next).length < questions.length) return
    const points = Object.values(next).filter((entry) => entry === 0).length
    store('lekcje', (current) => ({ ...current, [lesson.id]: Math.max(points, current?.[lesson.id] || 0) }))
    if (points >= 2) logPoints(POINTS.task, lesson.id)
  }
  return <div className="solution-layer"><button className="solution-backdrop" aria-label="Zamknij quiz" onClick={close} tabIndex={-1} />
    <section ref={panel} className="solution-dialog lesson-quiz" role="dialog" aria-modal="true" aria-labelledby="lesson-quiz-title">
      <header><div><h2 id="lesson-quiz-title">Sprawdź się: {lesson.title}</h2><p>Trzy krótkie pytania z tej lekcji.</p></div><button className="solution-close" autoFocus onClick={close} aria-label="Zamknij quiz">×</button></header>
      <div className="lesson-quiz-body">{questions.map((entry, index) => <Question key={entry.id} number={index + 1} entry={entry} order={orders[index]} chosen={answers[index]} revealed={answers[index] !== undefined} choose={(answer) => choose(index, answer)} />)}</div>
      <footer><span role="status">{finished ? `Wynik: ${score} z ${questions.length}. ${score === questions.length ? 'Wszystko dobrze.' : score === 2 ? 'Lekcja zaliczona.' : 'Wróć do lekcji i spróbuj jeszcze raz.'}` : ''}</span>{finished && score < questions.length && <button type="button" onClick={() => { setAnswers({}); setOrders(questions.map(() => shuffle([0, 1, 2, 3]))) }}>Jeszcze raz</button>}<button type="button" className="confirm-primary" onClick={close}>{finished ? 'Gotowe' : 'Zamknij'}</button></footer>
    </section></div>
}
