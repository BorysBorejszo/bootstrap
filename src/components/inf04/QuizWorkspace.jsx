// Pytania jednokrotnego wyboru: zestaw tematyczny z wyjaśnieniami od razu albo próbny egzamin pisemny na czas.
import React, { use, useEffect, useMemo, useRef, useState } from 'react'
import { ConfirmDialog, LessonBrief } from '../WorkspaceComponents.jsx'
import { EXAM, PASS, questionBank } from '../../features/inf04/theory.js'
import { customPool, drawCustom, drawQuestions, emptyHistory, mistakesOf, recordAttempt, shuffle } from '../../features/inf04/draw.js'
import { POINTS } from '../../features/inf04/study.js'
import { TOPICS, topicOf } from '../../features/inf04/topics.js'
import { loadBundled, useQuestionBank } from './externalBank.js'
import { printSheet } from './print.js'
import { Question } from './QuizParts.jsx'
import SourcePicker from './SourcePicker.jsx'
import { clock, logPoints, plural, useCountdown, useSession } from './session.js'
import './inf04.css'

const HALF = EXAM.pass / EXAM.count
const DEFAULTS = { on: false, topics: [], count: 20, minutes: 30, order: 'new' }
const day = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
const ordered = (questions) => questions.map((entry) => ({ id: entry.id, order: entry.order || shuffle([0, 1, 2, 3]) }))
const draw = (item, history, pool, options) => ({ questions: ordered(options ? drawCustom(options, history, pool) : drawQuestions(item, history, pool)), answers: {}, startedAt: Date.now(), finished: false, ...(options ? { custom: options, minutes: options.minutes } : {}) })

// Numery pytań: skok do pytania i podgląd tego, co zostało bez odpowiedzi, jest oznaczone albo błędne.
function QuestionMap({ questions, answers, flags = {}, revealed, show }) {
  return <nav className="quiz-map" aria-label="Przejdź do pytania">{questions.map(({ id }, index) => {
    const flagged = flags[id]
    const state = `${answers[id] === undefined ? 'bez odpowiedzi' : !revealed ? 'z odpowiedzią' : answers[id] === 0 ? 'poprawna' : 'błędna'}${flagged ? ', do sprawdzenia' : ''}`
    const wrong = revealed && answers[id] !== 0
    return <button type="button" key={id} className={`${revealed ? wrong ? 'quiz-map-wrong' : 'quiz-map-correct' : answers[id] !== undefined ? 'quiz-map-done' : ''} ${flagged ? 'quiz-map-flag' : ''}`} aria-label={`Pytanie ${index + 1}, ${state}`} title={`Pytanie ${index + 1}: ${state}`} onClick={() => show(index + 1)}>{index + 1}</button>
  })}</nav>
}

function Progress({ all, history, questions }) {
  const seen = questions.filter((entry) => history.questions[entry.id]).length
  const wrong = mistakesOf(history, all).length
  return <div className="quiz-progress"><p>Poznane pytania: <b>{seen} z {questions.length}</b>. Do powtórki: <b>{wrong}</b>.</p><progress max={questions.length} value={seen} aria-label="Poznane pytania" />
    {history.exams.length > 0 && <><h3>Ostatnie egzaminy</h3><ul>{[...history.exams].reverse().slice(0, 5).map((exam) => { const total = exam.total || EXAM.count; return <li key={exam.at}><span>{day.format(exam.at)}{exam.custom && ', własny'}</span><b className={exam.score >= total * HALF ? 'quiz-good' : 'quiz-bad'}>{exam.score} / {total}, {Math.round((exam.score / total) * 100)}%</b></li> })}</ul></>}</div>
}

// Zwykły egzamin albo własny: działy, liczba pytań, czas i kolejność.
function ExamSettings({ settings, save, pool }) {
  const set = (change) => save({ ...settings, ...change })
  const sizes = useMemo(() => { const counts = new Map(); for (const entry of pool) { const topic = topicOf(entry); counts.set(topic, (counts.get(topic) || 0) + 1) } return counts }, [pool])
  const available = customPool(pool, settings.topics).length
  return <fieldset className="exam-settings"><legend>Rodzaj egzaminu</legend>
    <label className="exam-kind"><input type="radio" name="rodzaj" checked={!settings.on} onChange={() => set({ on: false })} /><span>Jak na egzaminie</span><small>{EXAM.count} pytań, {EXAM.minutes} minut</small></label>
    <label className="exam-kind"><input type="radio" name="rodzaj" checked={settings.on} onChange={() => set({ on: true })} /><span>Własny</span><small>działy, liczba pytań i czas do wyboru</small></label>
    {settings.on && <div className="exam-custom">
      <div className="exam-custom-row">
        <label>Liczba pytań<select value={settings.count} onChange={(event) => set({ count: Number(event.target.value) })}>{[10, 20, 30, 40, 60, 100].map((count) => <option key={count}>{count}</option>)}</select></label>
        <label>Czas<select value={settings.minutes} onChange={(event) => set({ minutes: Number(event.target.value) })}><option value={0}>bez limitu</option>{[10, 15, 30, 45, 60, 90].map((minutes) => <option key={minutes} value={minutes}>{minutes} minut</option>)}</select></label>
        <label>Kolejność<select value={settings.order} onChange={(event) => set({ order: event.target.value })}><option value="new">najpierw nowe</option><option value="weak">najpierw błędne</option><option value="random">losowa</option></select></label>
      </div>
      <div className="topic-picks" role="group" aria-label="Działy">{TOPICS.filter((topic) => sizes.get(topic)).map((topic) => <label key={topic}><input type="checkbox" checked={settings.topics.includes(topic)} onChange={(event) => set({ topics: event.target.checked ? [...settings.topics, topic] : settings.topics.filter((entry) => entry !== topic) })} />{topic}<small>{sizes.get(topic)}</small></label>)}</div>
      <p className="import-note">{settings.topics.length ? `W wybranych działach: ${available} ${plural(available, 'pytanie', 'pytania', 'pytań')}.` : 'Bez zaznaczenia pytania będą ze wszystkich działów.'}{available < settings.count && ` Egzamin będzie miał ${available}.`}</p>
    </div>}
  </fieldset>
}

export default function QuizWorkspace({ item, passed, markCompleted, ...brief }) {
  const exam = item.mode === 'exam'
  const review = item.mode === 'mistakes'
  const [saved, save] = useSession(item.id)
  const [stored, saveHistory] = useSession('historia')
  const [kept, saveSettings] = useSession('ustawienia')
  const settings = { ...DEFAULTS, ...kept }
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
  const limit = session?.minutes ?? EXAM.minutes
  const left = useCountdown(session?.startedAt, limit, Boolean(exam && session && limit && !session.finished))
  const answers = session?.answers || {}
  const flags = session?.flags || {}
  const total = session?.questions.length || 0
  const answered = Object.keys(answers).length
  const flagged = session?.questions.filter(({ id }) => flags[id]).length || 0
  const score = Object.values(answers).filter((answer) => answer === 0).length
  const needed = exam && !session?.custom ? EXAM.pass : Math.ceil(total * (exam ? HALF : PASS))
  const finished = Boolean(session && (session.finished || (!exam && answered === total)))
  const toTop = () => top.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
  const finish = () => { setAsking(false); save((current) => ({ ...current, finished: true })); toTop() }
  useEffect(() => { if (left === 0) finish() }, [left]) // eslint-disable-line react-hooks/exhaustive-deps -- koniec czasu kończy podejście raz
  useEffect(() => { if (finished && score >= needed && !session.custom) markCompleted(item.id) }, [finished, score, needed, session, item.id, markCompleted])
  useEffect(() => {
    if (!finished || history.recorded[item.id] === session.startedAt) return
    logPoints(answered * POINTS.answer, `${item.id}@${session.startedAt}`)
    saveHistory((current) => recordAttempt(current?.questions ? current : emptyHistory, item, session))
  }, [finished, item, session, history, answered, saveHistory])
  const show = (number) => { const shown = document.getElementById(`pytanie-${number}`) || (setOnlyWrong(false), null); requestAnimationFrame(() => { const target = shown || document.getElementById(`pytanie-${number}`); target?.scrollIntoView({ block: 'start', behavior: 'instant' }); target?.querySelector('.quiz-answers button')?.focus({ preventScroll: true }) }) }
  const options = exam && settings.on ? { topics: settings.topics, count: settings.count, minutes: settings.minutes, order: settings.order } : null
  const begin = (chosen) => { setOnlyWrong(false); if (exam) brief.setTaskDescriptionOpen?.(false); const next = draw(item, history, pool, chosen); save(next.questions.length ? next : null); toTop() }
  const print = (questions, minutes) => printSheet({ title: 'Egzamin pisemny INF.04', questions: questions.map(({ id, order }) => ({ entry: bank.get(id), order })), minutes })
  // Przy jednym dziale podział niczego nie wnosi.
  const topics = useMemo(() => { if (!finished || !exam) return []; const groups = new Map(); for (const { id } of session.questions) { const topic = topicOf(bank.get(id)); const [good, all] = groups.get(topic) || [0, 0]; groups.set(topic, [good + (answers[id] === 0 ? 1 : 0), all + 1]) } return groups.size > 1 ? [...groups].map(([title, counts]) => [title, ...counts]) : [] }, [finished, exam, session, answers, bank])
  const count = options ? Math.min(options.count, customPool(pool, options.topics).length) : EXAM.count

  return <>
    <LessonBrief {...brief} mode="tasks" track="quiz" item={item} passed={passed} />
    <section className="quiz-page">
      <div className="quiz-sheet" ref={top}>
        {empty && <div className="exam-intro"><h2>Nie masz pytań do powtórki</h2><p>Rozwiąż próbny egzamin albo zestaw z działu „Teoria”. Pytania z błędną odpowiedzią pojawią się tutaj.</p></div>}
        {exam && !session && <><div className="exam-intro"><ExamSettings settings={settings} save={saveSettings} pool={pool} />
          <p>{options?.minutes === 0 ? 'Bez limitu czasu.' : 'Czas biegnie także po odświeżeniu strony.'} Odpowiedź możesz zmienić do końca egzaminu.</p>
          <div className="exam-buttons"><button type="button" className="exam-primary" disabled={!count} onClick={() => begin(options)}>Rozpocznij egzamin</button><button type="button" className="exam-secondary" disabled={!count} onClick={() => print(draw(item, history, pool, options).questions, options ? options.minutes : EXAM.minutes)}>Wydrukuj arkusz z kluczem</button></div>
          <Progress all={sources.all} history={history} questions={pool} /></div><SourcePicker bank={sources} /></>}
        {finished && <div className={`quiz-result ${score >= needed ? 'quiz-passed' : ''}`} role="status"><strong>{score >= needed ? 'Zaliczone' : 'Jeszcze nie tym razem'}</strong><span>{score} z {total} {plural(total, 'punktu', 'punktów', 'punktów')} ({Math.round((score / total) * 100)}%). Próg: {needed}.</span>
          {topics.length > 0 && <ul>{topics.map(([title, good, all]) => <li key={title}><span>{title}</span><b>{good} / {all}</b></li>)}</ul>}
          <div className="exam-buttons"><button type="button" className="exam-primary" onClick={() => begin(session.custom)}>{exam ? 'Losuj nowy egzamin' : review ? 'Dalsza powtórka' : 'Losuj nowe pytania'}</button>{exam && <><button type="button" className="exam-secondary" onClick={() => { save(null); toTop() }}>Zmień ustawienia</button><button type="button" className="exam-secondary" onClick={() => print(session.questions, limit)}>Wydrukuj</button></>}</div>{exam && <Progress all={sources.all} history={history} questions={pool} />}</div>}
        {finished && <div className="quiz-review"><QuestionMap questions={session.questions} answers={answers} flags={flags} revealed show={show} />{score > 0 && score < total && <label><input type="checkbox" checked={onlyWrong} onChange={(event) => setOnlyWrong(event.target.checked)} /> Pokaż tylko błędne ({total - score})</label>}</div>}
        {session?.questions.map((entry, index) => onlyWrong && finished && answers[entry.id] === 0 ? null : <Question key={entry.id} number={index + 1} entry={bank.get(entry.id)} order={entry.order} chosen={answers[entry.id]} revealed={exam ? finished : answers[entry.id] !== undefined} choose={(answer) => save((current) => ({ ...current, answers: { ...current.answers, [entry.id]: answer } }))} flagged={flags[entry.id]} flag={exam && !finished ? () => save((current) => ({ ...current, flags: { ...current.flags, [entry.id]: !current.flags?.[entry.id] } })) : null} />)}
      </div>
      {session && !finished && <div className="exam-dock">{exam && <QuestionMap questions={session.questions} answers={answers} flags={flags} show={show} />}<div className="exam-strip"><span>Odpowiedzi: <b>{answered} z {total}</b></span>{exam ? <>{left !== null && <span className={left < 300 ? 'exam-late' : ''}>Pozostało <b>{clock(left)}</b></span>}<button type="button" className="exam-primary" onClick={() => setAsking(true)}>Zakończ</button></> : <span>Poprawne: <b>{score}</b></span>}</div></div>}
    </section>
    {asking && !finished && <ConfirmDialog title="Zakończyć egzamin?" text={`${answered < total ? `Bez odpowiedzi ${plural(total - answered, 'zostało', 'zostały', 'zostało')} ${total - answered} ${plural(total - answered, 'pytanie', 'pytania', 'pytań')}. ` : ''}${flagged ? `Do sprawdzenia: ${flagged}. ` : ''}Po zakończeniu nie zmienisz odpowiedzi.`} action="Zakończ" cancel="Wróć do pytań" danger={answered < total || flagged > 0} run={finish} close={() => setAsking(false)} />}
  </>
}
