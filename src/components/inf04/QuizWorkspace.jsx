// Pytania jednokrotnego wyboru: zestaw tematyczny z wyjaśnieniami od razu albo próbny egzamin pisemny na czas.
import React, { use, useEffect, useMemo, useRef, useState } from 'react'
import { ConfirmDialog, LessonBrief } from '../WorkspaceComponents.jsx'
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

// Ilustracje z obcych stron wymagają internetu, więc brak obrazka trzeba nazwać wprost.
function Picture({ address, alt, ...rest }) {
  const [failed, setFailed] = useState(false)
  return failed ? <small className="quiz-no-image">Nie udało się wczytać ilustracji. Sprawdź połączenie z internetem.</small> : <img {...rest} src={address} alt={alt} referrerPolicy="no-referrer" onError={() => setFailed(true)} />
}

function Question({ entry, order, number, chosen, revealed, choose }) {
  return <fieldset className="quiz-question" id={`pytanie-${number}`}>
    <legend><span>{number}.</span> {inline(entry.question)}</legend>
    {entry.code && <pre className="quiz-code" tabIndex={0}><code>{entry.code}</code></pre>}
    {entry.codes?.map(([language, source]) => <figure key={language} className="quiz-variant">{entry.codes.length > 1 && <figcaption>{language}</figcaption>}<pre className="quiz-code" tabIndex={0}><code>{source}</code></pre></figure>)}
    {entry.images?.map((address) => <Picture key={address} className="quiz-image" address={address} alt="Ilustracja do pytania" />)}
    <div className="quiz-answers">{order.map((answer, position) => {
      const state = revealed ? answer === 0 ? 'quiz-correct' : answer === chosen ? 'quiz-wrong' : '' : chosen === answer ? 'quiz-chosen' : ''
      return <button type="button" key={answer} className={state} aria-pressed={chosen === answer} disabled={revealed} onClick={() => choose(answer)}><b>{LETTERS[position]}</b><span>{inline(entry.answers[answer])}{entry.pictures?.[answer] && <Picture address={entry.pictures[answer]} alt={`Ilustracja do odpowiedzi ${LETTERS[position]}`} />}</span>{state === 'quiz-correct' && <i>poprawna</i>}{state === 'quiz-wrong' && <i>Twoja odpowiedź</i>}</button>
    })}</div>
    {revealed && <p className="quiz-why">{chosen === undefined && <b>Brak odpowiedzi. </b>}{entry.notes ? <><b>{LETTERS[order.indexOf(0)]}:</b> {inline(entry.notes[0])}{entry.why && entry.why !== entry.notes[0] ? ` ${entry.why}` : ''}{chosen > 0 && entry.notes[chosen] && <><br /><b>{LETTERS[order.indexOf(chosen)]}:</b> {inline(entry.notes[chosen])}</>}</> : inline(entry.why)}{entry.source && <small className="quiz-source">Źródło: {entry.source[1] ? <a href={entry.source[1]} target="_blank" rel="noreferrer">{entry.source[0]}</a> : entry.source[0]}</small>}</p>}
  </fieldset>
}

// Numery pytań: skok do pytania i podgląd tego, co zostało bez odpowiedzi albo jest błędne.
function QuestionMap({ questions, answers, revealed, show }) {
  return <nav className="quiz-map" aria-label="Przejdź do pytania">{questions.map(({ id }, index) => {
    const state = answers[id] === undefined ? 'bez odpowiedzi' : !revealed ? 'z odpowiedzią' : answers[id] === 0 ? 'poprawna' : 'błędna'
    const wrong = revealed && answers[id] !== 0
    return <button type="button" key={id} className={revealed ? wrong ? 'quiz-map-wrong' : 'quiz-map-correct' : answers[id] !== undefined ? 'quiz-map-done' : ''} aria-label={`Pytanie ${index + 1}, ${state}`} title={`Pytanie ${index + 1}: ${state}`} onClick={() => show(index + 1)}>{index + 1}</button>
  })}</nav>
}

function Progress({ all, history, questions }) {
  const seen = questions.filter((entry) => history.questions[entry.id]).length
  const wrong = mistakesOf(history, all).length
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
  // Powtórka zbiera błędy ze wszystkich baz, bo po zmianie bazy wcześniejsze błędy nie mogą zniknąć.
  const pool = review ? sources.all : exam ? sources.source.questions : questionBank
  const [asking, setAsking] = useState(false)
  const [onlyWrong, setOnlyWrong] = useState(false)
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
  const toTop = () => top.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
  const finish = () => { setAsking(false); save((current) => ({ ...current, finished: true })); toTop() }
  useEffect(() => { if (left === 0) finish() }, [left]) // eslint-disable-line react-hooks/exhaustive-deps -- koniec czasu kończy podejście raz
  useEffect(() => { if (finished && score >= needed) markCompleted(item.id) }, [finished, score, needed, item.id, markCompleted])
  useEffect(() => { if (finished) saveHistory((current) => recordAttempt(current?.questions ? current : emptyHistory, item, session)) }, [finished, item, session, saveHistory])
  const show = (number) => { const shown = document.getElementById(`pytanie-${number}`) || (setOnlyWrong(false), null); requestAnimationFrame(() => { const target = shown || document.getElementById(`pytanie-${number}`); target?.scrollIntoView({ block: 'start', behavior: 'instant' }); target?.querySelector('button')?.focus({ preventScroll: true }) }) }
  const restart = () => { setOnlyWrong(false); if (exam) brief.setTaskDescriptionOpen?.(false); const next = draw(item, history, pool); save(next.questions.length ? next : null); toTop() }
  // Przy jednym dziale (pytania zaimportowane) podział niczego nie wnosi.
  const topics = useMemo(() => { if (!finished || !exam) return []; const groups = new Map(); for (const { id } of session.questions) { const { topic } = bank.get(id); const [good, all] = groups.get(topic) || [0, 0]; groups.set(topic, [good + (answers[id] === 0 ? 1 : 0), all + 1]) } return groups.size > 1 ? [...groups].map(([title, counts]) => [title, ...counts]) : [] }, [finished, exam, session, answers, bank])

  return <>
    <LessonBrief {...brief} mode="tasks" track="quiz" item={item} passed={passed} />
    <section className="quiz-page">
      <div className="quiz-sheet" ref={top}>
        {exam && !session && <SourcePicker bank={sources} />}
        {empty && <div className="exam-intro"><h2>Nie masz pytań do powtórki</h2><p>Rozwiąż próbny egzamin albo zestaw z działu „Teoria”. Pytania z błędną odpowiedzią pojawią się tutaj.</p></div>}
        {exam && !session && <div className="exam-intro"><h2>Zanim zaczniesz</h2><ul><li>{EXAM.count} pytań z wybranej bazy. Najpierw trafiają się te, których jeszcze nie widziałeś.</li><li>{EXAM.minutes} minut. Czas biegnie także po odświeżeniu strony.</li><li>Odpowiedź możesz zmienić do końca egzaminu.</li></ul><button type="button" className="exam-primary" onClick={restart}>Rozpocznij egzamin</button><Progress all={sources.all} history={history} questions={pool} /></div>}
        {finished && <div className={`quiz-result ${score >= needed ? 'quiz-passed' : ''}`} role="status"><strong>{score >= needed ? 'Zaliczone' : 'Jeszcze nie tym razem'}</strong><span>{score} z {total} {plural(total, 'punktu', 'punktów', 'punktów')} ({Math.round((score / total) * 100)}%). Próg: {needed}.</span>
          {topics.length > 0 && <ul>{topics.map(([title, good, all]) => <li key={title}><span>{title}</span><b>{good} / {all}</b></li>)}</ul>}
          <button type="button" className="exam-primary" onClick={restart}>{exam ? 'Losuj nowy egzamin' : review ? 'Dalsza powtórka' : 'Losuj nowe pytania'}</button>{exam && <Progress all={sources.all} history={history} questions={pool} />}</div>}
        {exam && finished && <details className="import-panel quiz-change"><summary><strong>Zmień bazę pytań</strong><span>{sources.source.name}</span></summary><SourcePicker bank={sources} /></details>}
        {finished && <div className="quiz-review"><QuestionMap questions={session.questions} answers={answers} revealed show={show} />{score > 0 && score < total && <label><input type="checkbox" checked={onlyWrong} onChange={(event) => setOnlyWrong(event.target.checked)} /> Pokaż tylko błędne ({total - score})</label>}</div>}
        {session?.questions.map((entry, index) => onlyWrong && finished && answers[entry.id] === 0 ? null : <Question key={entry.id} number={index + 1} entry={bank.get(entry.id)} order={entry.order} chosen={answers[entry.id]} revealed={exam ? finished : answers[entry.id] !== undefined} choose={(answer) => save((current) => ({ ...current, answers: { ...current.answers, [entry.id]: answer } }))} />)}
      </div>
      {session && !finished && <div className="exam-dock">{exam && <QuestionMap questions={session.questions} answers={answers} show={show} />}<div className="exam-strip"><span>Odpowiedzi: <b>{answered} z {total}</b></span>{exam ? <><span className={left < 300 ? 'exam-late' : ''}>Pozostało <b>{clock(left ?? 0)}</b></span><button type="button" className="exam-primary" onClick={() => setAsking(true)}>Zakończ</button></> : <span>Poprawne: <b>{score}</b></span>}</div></div>}
    </section>
    {asking && !finished && <ConfirmDialog title="Zakończyć egzamin?" text={answered < total ? `Bez odpowiedzi ${plural(total - answered, 'zostało', 'zostały', 'zostało')} ${total - answered} ${plural(total - answered, 'pytanie', 'pytania', 'pytań')}. Po zakończeniu nie zmienisz odpowiedzi.` : 'Po zakończeniu nie zmienisz odpowiedzi.'} action="Zakończ" cancel="Wróć do pytań" danger={answered < total} run={finish} close={() => setAsking(false)} />}
  </>
}
