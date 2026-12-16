// Egzamin pisemny na stronie głównej: start, ostatni wynik i powtórka błędów.
import React from 'react'
import { writtenExams } from '../../features/inf04/index.js'
import { emptyHistory, mistakesOf } from '../../features/inf04/draw.js'
import { EXAM } from '../../features/inf04/theory.js'
import { useQuestionBank } from './externalBank.js'
import { plural, useSession } from './session.js'

export default function WrittenExamCard({ openWritten }) {
  const [exam, review] = writtenExams.map((entry) => entry.task)
  const { source, all, waiting } = useQuestionBank()
  const [stored] = useSession('historia')
  const [session] = useSession(exam.id)
  const history = stored?.questions ? stored : emptyHistory
  const { questions } = source
  const wrong = mistakesOf(history, all).length
  const last = history.exams.at(-1)
  const running = session && !session.finished && Date.now() < session.startedAt + EXAM.minutes * 60000
  return <section className="home-exam" aria-labelledby="home-exam-title">
    <div><h2 id="home-exam-title">Egzamin pisemny INF.04</h2>
      <p>{EXAM.count} losowych pytań, {EXAM.minutes} minut, próg 50%. {waiting ? 'Wczytywanie bazy…' : <>Baza: {source.name}, {questions.length} {plural(questions.length, 'pytanie', 'pytania', 'pytań')}.</>}</p>
      {last && <p>Ostatni wynik: <b>{last.score} / {EXAM.count}</b>{wrong > 0 && <>. Do powtórki: <b>{wrong}</b></>}.</p>}</div>
    <div className="home-exam-actions"><button type="button" className="home-exam-start" onClick={(event) => openWritten(exam, event)}>{running ? 'Wróć do egzaminu' : 'Rozwiąż egzamin'}</button><button type="button" onClick={(event) => openWritten(review, event)}>Powtórka błędów</button></div>
  </section>
}
