// Pytania jednokrotnego wyboru: zestaw tematyczny z wyjaśnieniami od razu albo próbny egzamin pisemny na czas.
import React, { useEffect, useMemo, useRef } from 'react'
import { LessonBrief } from '../WorkspaceComponents.jsx'
import { EXAM, questionBank, questionSets } from '../../features/inf04/theory.js'
import { clock, plural, shuffle, useCountdown, useSession } from './session.js'
import './inf04.css'

const LETTERS = ['A', 'B', 'C', 'D']
const draw = (item) => {
  // W egzaminie każdy dział daje tyle samo pytań.
  const picked = item.exam ? shuffle(questionSets.flatMap((set) => shuffle(set.questions).slice(0, EXAM.count / questionSets.length))) : shuffle(item.questions)
  return { questions: picked.map((entry) => ({ id: entry.id, order: shuffle([0, 1, 2, 3]) })), answers: {}, startedAt: Date.now(), finished: false }
}

function Question({ entry, order, number, chosen, revealed, choose }) {
  return <fieldset className="quiz-question" id={`pytanie-${number}`}>
    <legend><span>{number}.</span> {entry.question}</legend>
    <div className="quiz-answers">{order.map((answer, position) => {
      const state = revealed ? answer === 0 ? 'quiz-correct' : answer === chosen ? 'quiz-wrong' : '' : chosen === answer ? 'quiz-chosen' : ''
      return <button type="button" key={answer} className={state} aria-pressed={chosen === answer} disabled={revealed} onClick={() => choose(answer)}><b>{LETTERS[position]}</b><span>{entry.answers[answer]}</span>{state === 'quiz-correct' && <i>poprawna</i>}{state === 'quiz-wrong' && <i>Twoja odpowiedź</i>}</button>
    })}</div>
    {revealed && <p className="quiz-why">{chosen === undefined && <b>Brak odpowiedzi. </b>}{entry.why}</p>}
  </fieldset>
}

export default function QuizWorkspace({ item, passed, markCompleted, ...brief }) {
  const [saved, save] = useSession(item.id)
  const top = useRef(null)
  const bank = useMemo(() => new Map(questionBank.map((entry) => [entry.id, entry])), [])
  // Zmiana treści pytań w nowej wersji aplikacji unieważnia stare podejście.
  const session = saved?.questions?.every((entry) => bank.has(entry.id)) ? saved : null
  useEffect(() => { if (!session && !item.exam) save(draw(item)) }, [session, item, save])
  const left = useCountdown(session?.startedAt, EXAM.minutes, Boolean(item.exam && session && !session.finished))
  const answers = session?.answers || {}
  const total = session?.questions.length || 0
  const answered = Object.keys(answers).length
  const score = Object.values(answers).filter((answer) => answer === 0).length
  const needed = item.exam ? EXAM.pass : item.pass
  const finished = Boolean(session && (session.finished || (!item.exam && answered === total)))
  const finish = () => { save((current) => ({ ...current, finished: true })); top.current?.scrollIntoView({ block: 'start' }) }
  useEffect(() => { if (left === 0) finish() }, [left]) // eslint-disable-line react-hooks/exhaustive-deps -- koniec czasu kończy podejście raz
  useEffect(() => { if (finished && score >= needed) markCompleted(item.id) }, [finished, score, needed, item.id, markCompleted])
  const restart = () => { save(draw(item)); top.current?.scrollIntoView({ block: 'start' }) }
  const topics = useMemo(() => !finished || !item.exam ? [] : questionSets.map((set) => { const own = session.questions.filter((entry) => bank.get(entry.id).topic === set.title); return [set.title, own.filter((entry) => answers[entry.id] === 0).length, own.length] }), [finished, item, session, answers, bank])

  return <>
    <LessonBrief {...brief} mode="tasks" track="quiz" item={item} passed={passed} />
    <section className="quiz-page">
      <div className="quiz-sheet" ref={top}>
        {!session && <div className="exam-intro"><h2>Zanim zaczniesz</h2><ul><li>{EXAM.count} pytań wylosowanych ze wszystkich działów.</li><li>{EXAM.minutes} minut. Czas biegnie także po odświeżeniu strony.</li><li>Odpowiedź możesz zmienić do końca egzaminu.</li></ul><button type="button" className="exam-primary" onClick={restart}>Rozpocznij egzamin</button></div>}
        {finished && <div className={`quiz-result ${score >= needed ? 'quiz-passed' : ''}`} role="status"><strong>{score >= needed ? 'Zaliczone' : 'Jeszcze nie tym razem'}</strong><span>{score} z {total} {plural(total, 'punktu', 'punktów', 'punktów')} ({Math.round((score / total) * 100)}%). Próg: {needed}.</span>
          {topics.length > 0 && <ul>{topics.map(([title, good, all]) => <li key={title}><span>{title}</span><b>{good} / {all}</b></li>)}</ul>}
          <button type="button" className="exam-primary" onClick={restart}>{item.exam ? 'Losuj nowy egzamin' : 'Rozwiąż jeszcze raz'}</button></div>}
        {session?.questions.map((entry, index) => <Question key={entry.id} number={index + 1} entry={bank.get(entry.id)} order={entry.order} chosen={answers[entry.id]} revealed={item.exam ? finished : answers[entry.id] !== undefined} choose={(answer) => save((current) => ({ ...current, answers: { ...current.answers, [entry.id]: answer } }))} />)}
      </div>
      {session && !finished && <div className="exam-strip"><span>Odpowiedzi: <b>{answered} z {total}</b></span>{item.exam ? <><span className={left < 300 ? 'exam-late' : ''}>Pozostało <b>{clock(left ?? 0)}</b></span><button type="button" className="exam-primary" onClick={finish}>Zakończ egzamin</button></> : <span>Poprawne: <b>{score}</b></span>}</div>}
    </section>
  </>
}
