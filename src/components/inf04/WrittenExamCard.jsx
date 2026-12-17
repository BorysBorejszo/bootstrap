// Część egzaminacyjna strony głównej: karta egzaminu, dzisiejsza nauka i skróty do wszystkich narzędzi.
import React from 'react'
import { courses } from '../../courses.js'
import { studyPage, writtenExams } from '../../features/inf04/index.js'
import { daysUntil, dueOf, emptyHistory, mistakesOf } from '../../features/inf04/draw.js'
import { cards } from '../../features/inf04/cards.js'
import { sheets } from '../../features/inf04/sheets.js'
import { dayKey, lastDays, parseDay, streakOf } from '../../features/inf04/study.js'
import { templates } from '../../features/inf04/templates.js'
import { EXAM } from '../../features/inf04/theory.js'
import { useQuestionBank } from './externalBank.js'
import { plural, store, useDays, useSession } from './session.js'

const exam = writtenExams[0].task
const review = writtenExams[1].task
// Karta na górze strony ma tylko najczęstsze wejścia. Pełna lista jest niżej, w ExamTools.
const SHORTCUTS = writtenExams.filter((entry) => ['powtorki', 'szybko', 'sprawdz'].includes(entry.task.page))
const days = (count) => `${count} ${plural(count, 'dzień', 'dni', 'dni')}`
const useHistory = () => { const [stored] = useSession('historia'); return stored?.questions ? stored : emptyHistory }

const isRunning = (session) => { const limit = session?.minutes ?? EXAM.minutes; return Boolean(session && !session.finished && (!limit || Date.now() < session.startedAt + limit * 60000)) }

export function TodayPanel({ openWritten }) {
  const { all } = useQuestionBank()
  const history = useHistory()
  const [plan] = useSession('plan')
  const [state] = useDays()
  const now = new Date()
  const today = state.days[dayKey(now)]?.points || 0
  const streak = streakOf(state, now)
  const due = dueOf(history, all).length
  const left = plan?.date ? daysUntil(now, parseDay(plan.date)) : 0
  const week = lastDays(state, 7, now)
  const rows = [
    ['Powtórki na dziś', due ? `${due} ${plural(due, 'pytanie', 'pytania', 'pytań')}` : 'brak', 'powtorki'],
    ['Seria', streak ? days(streak) : 'jeszcze nie trwa', 'plan'],
    ['Egzamin', left > 0 ? `za ${days(left)}` : 'ustaw datę', 'plan'],
  ]
  return <section className="home-today" aria-labelledby="home-today-title">
    <h2 id="home-today-title">Dzisiaj</h2>
    <div className="home-goal"><p><b>{today}</b> z {state.goal} punktów</p>
      <div role="img" aria-label={`Punkty z ostatnich 7 dni: ${week.map((day) => day.points).join(', ')}`}>{week.map((day) => <span key={dayKey(day.date)}><i className={day.points >= state.goal ? 'home-goal-done' : ''}><u style={{ height: `${Math.min(100, (day.points / state.goal) * 100)}%` }} /></i><small>{['nd', 'pn', 'wt', 'śr', 'cz', 'pt', 'sb'][day.date.getDay()]}</small></span>)}</div></div>
    {rows.map(([label, value, page]) => <button type="button" key={label} onClick={(event) => openWritten(studyPage(page), event)}><span>{label}</span><b>{value}</b></button>)}
  </section>
}

export function ExamTools({ track, completed, open, openWritten }) {
  const { source, all, waiting } = useQuestionBank()
  const history = useHistory()
  const [session] = useSession(exam.id)
  const [records] = useSession('rekord')
  const [learned] = useSession('fiszki')
  const wrong = mistakesOf(history, all).length
  const last = history.exams.findLast((entry) => !entry.custom)
  const running = isRunning(session)
  const page = (slug, start) => (event) => openWritten(studyPage(slug), event, start)
  // Stary wynik nie może zasłonić ustawień nowego egzaminu, ale trwające podejście zostaje.
  const start = (on) => (event) => { if (!running) { store(exam.id, null); store('ustawienia', (current) => ({ ...current, on })) } openWritten(exam, event) }
  const tasks = courses[track].tasks
  const papers = tasks.filter((task) => task.workspace === 'exam')
  const submit = tasks.find((task) => task.workspace === 'submit')
  const toTask = (task) => (event) => open({ track, mode: 'tasks', id: task.id }, event)
  const groups = [
    ['Część pisemna', [
      [running ? 'Wróć do egzaminu' : 'Próbny egzamin', running ? 'Masz rozpoczęte podejście.' : last ? `Ostatni wynik: ${last.score} z ${EXAM.count}.` : `${EXAM.count} pytań, ${EXAM.minutes} minut.`, start(false)],
      ['Własny egzamin', 'Wybierz działy, liczbę pytań i czas.', start(true)],
      ['Powtórka błędów', wrong ? `Do poprawy: ${wrong}.` : 'Nie masz błędnych odpowiedzi.', (event) => openWritten(review, event)],
      ['Powtórki', 'Pytania wracają w rosnących odstępach.', page('powtorki')],
      ['Raport gotowości', 'Najsłabsze działy i przewidywany wynik.', page('raport')],
    ]],
    ['Szybka nauka', [
      ['10 pytań', 'Wyjaśnienie od razu po odpowiedzi.', page('szybko', 'ten')],
      ['Na czas', records?.speed ? `Twój rekord: ${records.speed}.` : 'Dobra odpowiedź dodaje 5 sekund.', page('szybko', 'speed')],
      ['Mam 5 minut', 'Pytania i fiszki z najsłabszych działów.', page('szybko', 'five')],
      ['Fiszki', `Poznane: ${cards.filter((card) => learned?.questions?.[card.id]).length} z ${cards.length}.`, page('fiszki', 'learn')],
      ['Słownik pojęć', 'Po polsku i angielsku, z wyszukiwaniem.', page('fiszki')],
    ]],
    ['Część praktyczna', [
      ...papers.map((task) => [task.title.replace('Próbny arkusz: wariant ', 'Arkusz: '), task.custom ? 'Wybierz części, zadania i czas.' : completed.includes(task.id) ? 'Zaliczony.' : `180 minut, konsola w ${track === 'wpf' ? 'C#' : 'Pythonie'}.`, toTask(task)]),
      ['Oddanie pracy', 'Foldery, zrzuty i archiwa na próbnym pulpicie.', toTask(submit)],
      ['Sprawdź swoją pracę', 'Wczytaj rozwiązanie z dysku.', page('sprawdz')],
      ['Plan nauki', 'Materiał rozłożony na dni do egzaminu.', page('plan')],
    ]],
  ]
  return <section className="home-tools" aria-labelledby="home-tools-title">
    <h2 id="home-tools-title">Przygotowanie do egzaminu</h2>
    <p>{waiting ? 'Wczytywanie bazy pytań…' : `Pytania z bazy: ${source.name}, ${source.questions.length}.`}</p>
    <div className="home-tool-groups">{groups.map(([title, list]) => <div key={title}><h3>{title}</h3><ul>{list.map(([name, text, run]) => <li key={name}><button type="button" onClick={run}><strong>{name}</strong><span>{text}</span></button></li>)}</ul></div>)}</div>
    <div className="home-links"><h3>Ściągi</h3><div>{sheets.map((sheet) => <button type="button" key={sheet.id} onClick={page('sciagi', sheet.id)}>{sheet.title}</button>)}</div>
      <h3>Szablony</h3><div>{templates.map((template) => <button type="button" key={template.id} onClick={page('dokumenty', template.id)}>{template.title}</button>)}</div></div>
  </section>
}

export default function WrittenExamCard({ openWritten }) {
  const { source, all, waiting } = useQuestionBank()
  const history = useHistory()
  const [session] = useSession(exam.id)
  const due = dueOf(history, all).length
  const last = history.exams.findLast((entry) => !entry.custom)
  const count = source.questions.length
  return <section className="home-exam" aria-labelledby="home-exam-title">
    <div className="home-exam-top"><div><h2 id="home-exam-title">Egzamin pisemny INF.04</h2>
      <p>{EXAM.count} losowych pytań, {EXAM.minutes} minut, próg 50%. {waiting ? 'Wczytywanie bazy…' : `Baza: ${source.name}, ${count} ${plural(count, 'pytanie', 'pytania', 'pytań')}.`}</p>
      {last && <p>Ostatni wynik: <b>{last.score} / {EXAM.count}</b>.</p>}</div>
      <button type="button" className="home-primary" onClick={(event) => openWritten(exam, event)}>{isRunning(session) ? 'Wróć do egzaminu' : 'Rozwiąż egzamin'}</button></div>
    <nav className="home-exam-links" aria-label="Nauka do egzaminu pisemnego">{SHORTCUTS.map((entry) => <button type="button" key={entry.path} onClick={(event) => openWritten(entry.task, event)}>{entry.tab}{entry.task.page === 'powtorki' && due > 0 && <b>{due}<span className="visually-hidden"> do powtórki</span></b>}</button>)}</nav>
  </section>
}
