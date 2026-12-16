// Pytania jednokrotnego wyboru: zestaw tematyczny z wyjaśnieniami od razu albo próbny egzamin pisemny na czas.
import React, { use, useEffect, useMemo, useRef } from 'react'
import { LessonBrief } from '../WorkspaceComponents.jsx'
import { EXAM, PASS, questionBank } from '../../features/inf04/theory.js'
import { drawQuestions, emptyHistory, mistakesOf, recordAttempt, shuffle } from '../../features/inf04/draw.js'
import { loadBundled, useQuestionBank } from './externalBank.js'
import SourcePicker from './SourcePicker.jsx'
import { clock, plural, useCountdown, useSession } from './session.js'
import './inf04.css'

const LETTERS = ['A', 'B', 'C', 'D']
const draw = (item, history, pool) => ({ questions: drawQuestions(item, history, pool).map((entry) => ({ id: entry.id, order: entry.order || shuffle([0, 1, 2, 3]) })), answers: {}, startedAt: Date.now(), finished: false })
// Fragmenty w odwrotnych apostrofach to kod.
const inline = (text) => text.split('`').map((part, index) => index % 2 ? <code key={index}>{part}</code> : part)
const day = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })

function Question({ entry, order, number, chosen, revealed, choose }) {
  return <fieldset className="quiz-question" id={`pytanie-${number}`}>
    <legend><span>{number}.</span> {inline(entry.question)}</legend>
    {entry.code && <pre className="quiz-code" tabIndex={0}><code>{entry.code}</code></pre>}
    {entry.codes?.map(([language, source]) => <figure key={language} className="quiz-variant">{entry.codes.length > 1 && <figcaption>{language}</figcaption>}<pre className="quiz-code" tabIndex={0}><code>{source}</code></pre></figure>)}
    {entry.images?.map((address) => <img key={address} className="quiz-image" src={address} alt="Ilustracja do pytania" referrerPolicy="no-referrer" />)}
    <div className="quiz-answers">{order.map((answer, position) => {
      const state = revealed ? answer === 0 ? 'quiz-correct' : answer === chosen ? 'quiz-wrong' : '' : chosen === answer ? 'quiz-chosen' : ''
      return <button type="button" key={answer} className={state} aria-pressed={chosen === answer} disabled={revealed} onClick={() => choose(answer)}><b>{LETTERS[position]}</b><span>{inline(entry.answers[answer])}{entry.pictures?.[answer] && <img src={entry.pictures[answer]} alt={`Ilustracja do odpowiedzi ${LETTERS[position]}`} referrerPolicy="no-referrer" />}</span>{state === 'quiz-correct' && <i>poprawna</i>}{state === 'quiz-wrong' && <i>Twoja odpowiedź</i>}</button>
    })}</div>
    {revealed && <p className="quiz-why">{chosen === undefined && <b>Brak odpowiedzi. </b>}{entry.notes ? <><b>{LETTERS[order.indexOf(0)]}:</b> {inline(entry.notes[0])}{entry.why && entry.why !== entry.notes[0] ? ` ${entry.why}` : ''}{chosen > 0 && entry.notes[chosen] && <><br /><b>{LETTERS[order.indexOf(chosen)]}:</b> {inline(entry.notes[chosen])}</>}</> : inline(entry.why)}{entry.source && <small className="quiz-source">Źródło: {entry.source[1] ? <a href={entry.source[1]} target="_blank" rel="noreferrer">{entry.source[0]}</a> : entry.source[0]}</small>}</p>}
  </fieldset>
}

function Progress({ history, questions }) {
  const seen = questions.filter((entry) => history.questions[entry.id]).length
  const wrong = mistakesOf(history, questions).length
  return <div className="quiz-progress"><p>Poznane pytania: <b>{seen} z {questions.length}</b>. Do powtórki: <b>{wrong}</b>.</p><progress max={questions.length} value={seen} aria-label="Poznane pytania" />
    {history.exams.length > 0 && <><h3>Ostatnie egzaminy</h3><ul>{[...history.exams].reverse().slice(0, 5).map((exam) => <li key={exam.at}><span>{day.format(exam.at)}</span><b className={exam.score >= EXAM.pass ? 'quiz-good' : 'quiz-bad'}>{exam.score} / {EXAM.count}, {Math.round((exam.score / EXAM.count) * 100)}%</b></li>)}</ul></>}</div>
}

export default function QuizWorkspace({ item, passed, markCompleted, ...brief }) {
  const exam = item.mode === 'exam'
  const review = item.mode === 'mistakes'
  const [saved, save] = useSession(item.id)
  const [stored, saveHistory] = useSession('historia')
  const history = stored?.questions ? stored : emptyHistory
  const top = useRef(null)
  // Rozpoczęty egzamin może zawierać pytania z folderu `pytania`, dlatego widok czeka na ich odczyt.
  use(loadBundled())
  const sources = useQuestionBank()
  // Zestawy tematyczne zostają przy pytaniach z podziałem na działy.
  const pool = item.mode ? sources.source.questions : questionBank
  const bank = useMemo(() => new Map(sources.all.map((entry) => [entry.id, entry])), [sources.all])
  // Zmiana treści pytań w nowej wersji aplikacji unieważnia stare podejście.
  const session = saved?.questions?.length && saved.questions.every((entry) => bank.has(entry.id)) ? saved : null
  const empty = review && !session && !mistakesOf(history, pool).length
  useEffect(() => { if (!session && !exam && !empty) save(draw(item, history, pool)) }, [session, exam, empty, item, save, history, pool])
  const left = useCountdown(session?.startedAt, EXAM.minutes, Boolean(exam && session && !session.finished))
  const answers = session?.answers || {}
  const total = session?.questions.length || 0
  const answered = Object.keys(answers).length
  const score = Object.values(answers).filter((answer) => answer === 0).length
  const needed = exam ? EXAM.pass : Math.ceil(total * PASS)
  const finished = Boolean(session && (session.finished || (!exam && answered === total)))
  const toTop = () => top.current?.scrollIntoView({ block: 'start' })
  const finish = () => { save((current) => ({ ...current, finished: true })); toTop() }
  useEffect(() => { if (left === 0) finish() }, [left]) // eslint-disable-line react-hooks/exhaustive-deps -- koniec czasu kończy podejście raz
  useEffect(() => { if (finished && score >= needed) markCompleted(item.id) }, [finished, score, needed, item.id, markCompleted])
  useEffect(() => { if (finished) saveHistory((current) => recordAttempt(current?.questions ? current : emptyHistory, item, session)) }, [finished, item, session, saveHistory])
  const restart = () => { const next = draw(item, history, pool); save(next.questions.length ? next : null); toTop() }
  // Przy jednym dziale (pytania zaimportowane) podział niczego nie wnosi.
  const topics = useMemo(() => { if (!finished || !exam) return []; const groups = new Map(); for (const { id } of session.questions) { const { topic } = bank.get(id); const [good, all] = groups.get(topic) || [0, 0]; groups.set(topic, [good + (answers[id] === 0 ? 1 : 0), all + 1]) } return groups.size > 1 ? [...groups].map(([title, counts]) => [title, ...counts]) : [] }, [finished, exam, session, answers, bank])

  return <>
    <LessonBrief {...brief} mode="tasks" track="quiz" item={item} passed={passed} />
    <section className="quiz-page">
      <div className="quiz-sheet" ref={top}>
        {exam && (!session || finished) && <SourcePicker bank={sources} />}
        {empty && <div className="exam-intro"><h2>Nie masz pytań do powtórki</h2><p>Rozwiąż próbny egzamin albo zestaw z działu „Teoria”. Pytania z błędną odpowiedzią pojawią się tutaj.</p></div>}
        {exam && !session && <div className="exam-intro"><h2>Zanim zaczniesz</h2><ul><li>{EXAM.count} pytań z wybranej bazy. Najpierw trafiają się te, których jeszcze nie widziałeś.</li><li>{EXAM.minutes} minut. Czas biegnie także po odświeżeniu strony.</li><li>Odpowiedź możesz zmienić do końca egzaminu.</li></ul><button type="button" className="exam-primary" onClick={restart}>Rozpocznij egzamin</button><Progress history={history} questions={pool} /></div>}
        {finished && <div className={`quiz-result ${score >= needed ? 'quiz-passed' : ''}`} role="status"><strong>{score >= needed ? 'Zaliczone' : 'Jeszcze nie tym razem'}</strong><span>{score} z {total} {plural(total, 'punktu', 'punktów', 'punktów')} ({Math.round((score / total) * 100)}%). Próg: {needed}.</span>
          {topics.length > 0 && <ul>{topics.map(([title, good, all]) => <li key={title}><span>{title}</span><b>{good} / {all}</b></li>)}</ul>}
          <button type="button" className="exam-primary" onClick={restart}>{exam ? 'Losuj nowy egzamin' : review ? 'Dalsza powtórka' : 'Losuj nowe pytania'}</button>{exam && <Progress history={history} questions={pool} />}</div>}
        {session?.questions.map((entry, index) => <Question key={entry.id} number={index + 1} entry={bank.get(entry.id)} order={entry.order} chosen={answers[entry.id]} revealed={exam ? finished : answers[entry.id] !== undefined} choose={(answer) => save((current) => ({ ...current, answers: { ...current.answers, [entry.id]: answer } }))} />)}
      </div>
      {session && !finished && <div className="exam-strip"><span>Odpowiedzi: <b>{answered} z {total}</b></span>{exam ? <><span className={left < 300 ? 'exam-late' : ''}>Pozostało <b>{clock(left ?? 0)}</b></span><button type="button" className="exam-primary" onClick={finish}>Zakończ egzamin</button></> : <span>Poprawne: <b>{score}</b></span>}</div>}
    </section>
  </>
}
