// Strony do samodzielnej nauki: powtórki, szybki test, fiszki, ściągi, szablony, raport i plan.
import React, { use, useDeferredValue, useMemo, useState } from 'react'
import { courses, itemsOf, categoriesOf, isExamCategory } from '../../courses.js'
import { cards } from '../../features/inf04/cards.js'
import { customPool, daysUntil, drawCustom, dueOf, emptyHistory, readiness, shuffle } from '../../features/inf04/draw.js'
import { studyPage, writtenExams } from '../../features/inf04/index.js'
import { sheets } from '../../features/inf04/sheets.js'
import { buildPlan, dayKey, GOALS, lastDays, parseDay, streakOf } from '../../features/inf04/study.js'
import { templates, templateText } from '../../features/inf04/templates.js'
import { EXAM } from '../../features/inf04/theory.js'
import { TOPICS, topicOf } from '../../features/inf04/topics.js'
import { ConfirmDialog } from '../WorkspaceComponents.jsx'
import { Sections } from './ArticleWorkspace.jsx'
import { loadBundled, useQuestionBank } from './externalBank.js'
import OwnWork from './OwnWork.jsx'
import Runner, { amount, useRunner } from './Runner.jsx'
import { plural, useDays, useSession } from './session.js'
import './inf04.css'

const asQuestion = (entry) => ({ type: 'question', entry, order: entry.order || shuffle([0, 1, 2, 3]) })
const asCard = (card) => ({ type: 'card', card })
const useHistory = () => { const [stored] = useSession('historia'); return stored?.questions ? stored : emptyHistory }
// Do raportu liczą się też odpowiedzi na pytania z innych baz niż wybrana.
const known = (sources, history) => { const chosen = new Set(sources.source.questions); return sources.all.filter((entry) => chosen.has(entry) || history.questions[entry.id]) }
const useCards = () => { const [stored] = useSession('fiszki'); return stored?.questions ? stored : emptyHistory }
const tomorrow = () => { const day = new Date(); day.setHours(24, 0, 0, 0); return day.getTime() }

// Ile pytań wróci w najbliższych dniach.
function Upcoming({ history, pool }) {
  const limit = tomorrow()
  const counts = [0, 0, 0]
  for (const entry of pool) { const due = history.questions[entry.id]?.due; if (due === undefined || due < limit) continue; const days = Math.round((due - limit) / 86400000); counts[days < 1 ? 0 : days < 7 ? 1 : 2] += 1 }
  return <dl className="facts">{[['Jutro', counts[0]], ['W ciągu tygodnia', counts[1]], ['Później', counts[2]]].map(([label, count]) => <div key={label}><dt>{label}</dt><dd>{count}</dd></div>)}</dl>
}

function Spaced({ sources }) {
  const history = useHistory()
  const now = Date.now()
  const due = dueOf(history, sources.all, now)
  const fresh = sources.source.questions.filter((entry) => !history.questions[entry.id])
  const [run, start, stop] = useRunner(() => { const old = [...due].sort((a, b) => (history.questions[a.id].due || 0) - (history.questions[b.id].due || 0)).slice(0, 20); return { items: shuffle([...old, ...shuffle(fresh).slice(0, Math.min(10, 20 - old.length))]).map(asQuestion) } })
  if (run) return <Runner key={run.key} title="Powtórka" items={run.items} again={() => start()} close={stop} />
  return <><p>{due.length ? <>Na dziś: <b>{amount(due.length)}</b> do powtórki.</> : 'Na dziś nie masz nic do powtórki.'} {fresh.length > 0 && `Do zestawu dołączą nowe pytania, najwyżej 10.`}</p>
    <div className="exam-buttons"><button type="button" className="exam-primary" disabled={!due.length && !fresh.length} onClick={() => start()}>{due.length ? 'Zacznij powtórkę' : 'Poznaj nowe pytania'}</button></div>
    <h2>Następne powtórki</h2><Upcoming history={history} pool={sources.all} />
    <p className="import-note">Po dobrej odpowiedzi pytanie wraca za 1, 3, 7, 14, 30 i 60 dni. Po złej wraca jeszcze dziś. Liczą się odpowiedzi z egzaminów, szybkich testów i zestawów.</p></>
}

function Quick({ sources, start: initial }) {
  const history = useHistory()
  const learned = useCards()
  const [topic, setTopic] = useSession('dzial')
  const [records, saveRecords] = useSession('rekord')
  const pool = sources.source.questions
  const chosen = topic && customPool(pool, [topic]).length ? topic : ''
  const [run, start, stop] = useRunner((kind) => {
    if (kind === 'ten') return { kind, title: 'Szybki test', items: drawCustom({ topics: chosen ? [chosen] : [], count: 10, order: chosen ? 'weak' : 'new' }, history, pool).map(asQuestion) }
    // Długi kod i ilustracje nie nadają się do gry na czas.
    if (kind === 'speed') return { kind, title: 'Na czas', seconds: 60, bonus: 5, auto: true, items: shuffle(customPool(pool, chosen ? [chosen] : []).filter((entry) => !entry.code && !entry.codes?.length && !entry.images?.length && !entry.pictures)).map(asQuestion) }
    const weak = chosen ? [chosen] : readiness(history, known(sources, history)).weakest.map((row) => row.topic)
    const questions = drawCustom({ topics: weak, count: 8, order: 'weak' }, history, pool).map(asQuestion)
    const order = (card) => { const past = learned.questions[card.id]; return !past ? 1 : past.ok ? 2 : 0 }
    const flash = shuffle(cards.filter((card) => !weak.length || weak.includes(card.topic))).sort((a, b) => order(a) - order(b)).slice(0, 8).map(asCard)
    return { kind, title: 'Pięć minut', seconds: 300, items: questions.flatMap((entry, index) => flash[index] ? [entry, flash[index]] : [entry]) }
  }, initial)
  if (run) return <Runner key={run.key} title={run.title} items={run.items} seconds={run.seconds} bonus={run.bonus} auto={run.auto} again={() => start(run.kind)} close={stop} done={run.kind === 'speed' ? (good) => saveRecords((current) => good > (current?.speed || 0) ? { ...current, speed: good } : current) : undefined} />
  return <><label className="study-field">Dział<select value={chosen} onChange={(event) => setTopic(event.target.value || null)}><option value="">wszystkie</option>{TOPICS.filter((entry) => pool.some((question) => topicOf(question) === entry)).map((entry) => <option key={entry}>{entry}</option>)}</select></label>
    <div className="study-rows">
      {[['ten', '10 pytań', 'Wyjaśnienie widzisz od razu po odpowiedzi.'], ['speed', 'Na czas', `Masz 60 sekund, a każda dobra odpowiedź dodaje 5.${records?.speed ? ` Twój rekord: ${records.speed}.` : ''}`], ['five', 'Mam 5 minut', chosen ? 'Pytania i fiszki z wybranego działu.' : 'Pytania i fiszki z działów, które idą Ci najsłabiej.']].map(([kind, title, text]) => <div key={kind}><span><strong>{title}</strong>{text}</span><button type="button" className="exam-primary" aria-label={`Zacznij: ${title}`} onClick={() => start(kind)}>Zacznij</button></div>)}
    </div><p className="import-note">Odpowiedź wybierzesz też klawiszami 1–4 albo A–D.</p></>
}

const plain = (text) => text.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[̀-ͯ]/g, '')
function Cards({ start: initial }) {
  const learned = useCards()
  const [topic, setTopic] = useState('')
  const [front, setFront] = useState('term')
  const [query, setQuery] = useState(() => initial?.startsWith('szukaj:') ? initial.slice(7) : '')
  const words = plain(useDeferredValue(query)).split(/\s+/).filter(Boolean)
  const pool = topic ? cards.filter((card) => card.topic === topic) : cards
  const due = dueOf(learned, pool)
  const fresh = pool.filter((card) => !learned.questions[card.id])
  const [run, start, stop] = useRunner(() => ({ items: [...shuffle(due), ...shuffle(fresh)].slice(0, 15).map(asCard) }), initial === 'learn' ? initial : null)
  if (run) return <Runner key={run.key} title="Fiszki" items={run.items} front={front} again={() => start()} close={stop} />
  const found = pool.filter((card) => words.every((word) => plain(`${card.term} ${card.english} ${card.text}`).includes(word)))
  return <><div className="exam-custom-row"><label>Dział<select value={topic} onChange={(event) => setTopic(event.target.value)}><option value="">wszystkie</option>{TOPICS.filter((entry) => cards.some((card) => card.topic === entry)).map((entry) => <option key={entry}>{entry}</option>)}</select></label>
    <label>Najpierw pokaż<select value={front} onChange={(event) => setFront(event.target.value)}><option value="term">pojęcie</option><option value="english">nazwę po angielsku</option><option value="text">wyjaśnienie</option></select></label></div>
    <p>Do powtórki: <b>{due.length}</b>. Nowe: <b>{fresh.length}</b>. Zestaw ma najwyżej 15 fiszek.</p>
    <div className="exam-buttons"><button type="button" className="exam-primary" disabled={!due.length && !fresh.length} onClick={() => start()}>Ucz się</button></div>
    <h2>Słownik</h2><input type="search" className="study-search" aria-label="Szukaj w słowniku" placeholder="Szukaj pojęcia, także po angielsku" value={query} onChange={(event) => setQuery(event.target.value)} />
    <dl className="glossary">{found.map((card) => <div key={card.id}><dt>{card.term}<span lang="en">{card.english}</span></dt><dd>{card.text}</dd></div>)}</dl>{!found.length && <p role="status">Nic nie znaleziono.</p>}</>
}

function Sheets({ start: initial }) {
  const [last, remember] = useSession('sciaga')
  const [id, choose] = useState(initial || last)
  const setId = (next) => { choose(next); remember(next) }
  const sheet = sheets.find((entry) => entry.id === id) || sheets[0]
  return <><div className="study-tabs" role="group" aria-label="Ściągi">{sheets.map((entry) => <button type="button" key={entry.id} aria-pressed={entry === sheet} onClick={() => setId(entry.id)}>{entry.title}</button>)}</div>
    <article className="study-article"><Sections sections={sheet.sections} /></article></>
}

const download = (name, text) => { const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown' })); Object.assign(document.createElement('a'), { href: url, download: name }).click(); setTimeout(() => URL.revokeObjectURL(url), 1000) }
function Templates({ start: initial }) {
  const [saved, save] = useSession('szablony')
  const [id, setId] = useState(initial || templates[0].id)
  const [note, setNote] = useState('')
  const [asking, setAsking] = useState(false)
  const template = templates.find((entry) => entry.id === id)
  const values = saved?.[id] || {}
  const filled = template.fields.filter((field) => values[field.id]?.trim()).length
  const copy = () => navigator.clipboard.writeText(templateText(template, values)).then(() => setNote('Skopiowano.'), () => setNote('Przeglądarka nie pozwala kopiować. Pobierz plik.'))
  return <><div className="study-tabs" role="group" aria-label="Rodzaj dokumentu">{templates.map((entry) => <button type="button" key={entry.id} aria-pressed={entry === template} onClick={() => { setId(entry.id); setNote('') }}>{entry.title}</button>)}</div>
    <p>{template.text} Wypełnione pola: <b>{filled} z {template.fields.length}</b>.</p>
    <div className="template-fields">{template.fields.map((field) => <label key={`${id}-${field.id}`}>{field.label}<textarea rows={field.rows} placeholder={`Np. ${field.example}`} value={values[field.id] || ''} onChange={(event) => { const { value } = event.target; setNote(''); save((current) => ({ ...current, [id]: { ...current?.[id], [field.id]: value } })) }} /></label>)}</div>
    <div className="exam-buttons"><button type="button" className="exam-primary" onClick={copy}>Kopiuj dokument</button><button type="button" className="exam-secondary" onClick={() => download(`${id}.md`, templateText(template, values))}>Pobierz plik .md</button><button type="button" className="exam-secondary" disabled={!filled} onClick={() => setAsking(true)}>Wyczyść pola</button><span role="status">{note}</span></div>
    {asking && <ConfirmDialog title="Wyczyścić pola?" text={`Treść dokumentu „${template.title}” zniknie. Tego nie da się cofnąć.`} action="Wyczyść" danger run={() => save((current) => ({ ...current, [id]: {} }))} close={() => setAsking(false)} />}</>
}

const date = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'short' })
function Report({ sources, completed, openWritten }) {
  const history = useHistory()
  const [, setTopic] = useSession('dzial')
  const report = useMemo(() => readiness(history, known(sources, history)), [history, sources])
  const exams = history.exams.slice(-12)
  const sheetsAll = [...new Map(Object.values(courses).flatMap((course) => course.tasks.filter((task) => task.workspace === 'exam' && !task.custom).map((task) => [task.id, task]))).keys()]
  const practise = (topic, event) => { setTopic(topic); openWritten(studyPage('szybko'), event) }
  const good = report.points >= EXAM.pass
  return <><div className="report-head"><div><small>Przewidywany wynik</small><strong className={report.points === null ? '' : good ? 'quiz-good' : 'quiz-bad'}>{report.points === null ? '—' : `około ${report.points} z ${EXAM.count}`}</strong></div>
    <div><small>Poznane pytania</small><strong>{report.seen} z {report.total}</strong></div><div><small>Zaliczone arkusze praktyczne</small><strong>{sheetsAll.filter((id) => completed.includes(id)).length} z {sheetsAll.length}</strong></div></div>
    <p className="import-note">{report.points === null ? `Przewidywanie pojawi się po ${EXAM.count} pytaniach.` : 'To przybliżenie na podstawie Twoich ostatnich odpowiedzi. Pytania, których nie znasz, liczą się jak zgadywane.'} Baza: {sources.source.name}.</p>
    {report.weakest.length > 0 && <><h2>Najpierw poćwicz</h2><div className="study-rows">{report.weakest.map((row) => <div key={row.topic}><span><strong>{row.topic}</strong>Poprawne: {Math.round(row.rate * 100)}%</span><button type="button" className="exam-primary" aria-label={`Ćwicz: ${row.topic}`} onClick={(event) => practise(row.topic, event)}>Ćwicz</button></div>)}</div></>}
    <h2>Skuteczność w działach</h2>
    <ul className="topic-bars">{report.topics.map((row) => <li key={row.topic}><span>{row.topic}</span><b>{row.rate === null ? '—' : `${Math.round(row.rate * 100)}%`}</b><div aria-hidden="true"><i className={row.rate === null || row.rate >= EXAM.pass / EXAM.count ? '' : 'bar-low'} style={{ width: `${(row.rate || 0) * 100}%` }} /></div><small>poznane {row.seen} z {row.total}</small></li>)}</ul>
    <h2>Wyniki egzaminów</h2>
    {exams.length ? <><div className="result-chart" role="img" aria-label={`Wyniki kolejnych egzaminów: ${exams.map((exam) => `${Math.round((exam.score / (exam.total || EXAM.count)) * 100)}%`).join(', ')}. Próg 50%.`}>{exams.map((exam) => { const percent = Math.round((exam.score / (exam.total || EXAM.count)) * 100); return <div key={exam.at}><span><em style={{ bottom: `${percent}%` }}>{percent}%</em><i className={percent >= 50 ? '' : 'bar-low'} style={{ height: `${Math.max(percent, 1)}%` }} /></span><small>{date.format(exam.at)}</small></div> })}</div><p className="import-note">Linia oznacza próg 50%.{exams.some((exam) => exam.custom) && ' Wykres obejmuje też własne egzaminy.'}</p></> : <><p>Nie masz jeszcze żadnego wyniku.</p><div className="exam-buttons"><button type="button" className="exam-primary" onClick={(event) => openWritten(writtenExams[0].task, event)}>Rozwiąż egzamin</button></div></>}</>
}

// Lekcje i zadania przeplatają się równomiernie, najpierw z kursu, potem z egzaminu.
const mix = (first, second) => [...first.map((entry, index) => [index / first.length, entry]), ...second.map((entry, index) => [(index + 0.5) / second.length, entry])].sort((a, b) => a[0] - b[0]).map(([, entry]) => entry)
export function studyItems(track) {
  const of = (mode, exam) => categoriesOf(track, mode).filter((category) => isExamCategory(category.id) === exam).flatMap((category) => itemsOf(track, mode, category.id).filter((item) => !item.custom).map((item) => ({ id: item.id, title: item.title, mode, track, trial: item.workspace === 'exam' })))
  const exam = of('tasks', true)
  return { items: [...mix(of('study', false), of('tasks', false)), ...mix(of('study', true), exam.filter((entry) => !entry.trial))], exams: exam.filter((entry) => entry.trial) }
}
const WEEK = [[1, 'pon.'], [2, 'wt.'], [3, 'śr.'], [4, 'czw.'], [5, 'pt.'], [6, 'sob.'], [0, 'niedz.']]
const longDay = new Intl.DateTimeFormat('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' })
function Plan({ sources, completed, open, openWritten }) {
  const [saved, save] = useSession('plan')
  const [state, saveDays] = useDays()
  const [quizzes] = useSession('lekcje')
  const history = useHistory()
  const now = new Date()
  const plan = { date: '', days: [1, 2, 3, 4, 5], track: 'python', ...saved }
  const done = useMemo(() => [...completed, ...Object.keys(quizzes || {}).filter((id) => quizzes[id] >= 2)], [completed, quizzes])
  const source = useMemo(() => studyItems(plan.track), [plan.track])
  const left = plan.date ? daysUntil(now, parseDay(plan.date)) : 0
  const result = left > 0 && plan.days.length ? buildPlan({ plan, ...source, done, state, today: now }) : null
  const busiest = Math.max(0, ...(result?.days || []).map((entry) => entry.items.length))
  const today = state.days[dayKey(now)]?.points || 0
  const streak = streakOf(state, now)
  const due = dueOf(history, sources.all).length
  const week = lastDays(state, 14, now)
  const top = Math.max(state.goal, ...week.map((entry) => entry.points))
  const set = (change) => save({ ...plan, ...change })
  const list = (entries) => <ul className="plan-list">{entries.map((entry) => <li key={entry.id}><button type="button" onClick={() => open({ track: entry.track, mode: entry.mode, id: entry.id })}><span aria-hidden="true">{done.includes(entry.id) ? '✓' : '○'}</span>{entry.title}<small>{entry.mode === 'study' ? 'lekcja' : entry.trial ? 'próbny arkusz' : 'zadanie'}{done.includes(entry.id) ? ', zrobione' : ''}</small></button></li>)}</ul>
  return <><section><h2>Dzisiaj</h2>
    <div className="report-head"><div><small>Punkty</small><strong>{today} z {state.goal}</strong></div><div><small>Seria</small><strong>{streak} {plural(streak, 'dzień', 'dni', 'dni')}</strong></div>{plan.date && left > 0 && <div><small>Do egzaminu</small><strong>{left} {plural(left, 'dzień', 'dni', 'dni')}</strong></div>}</div>
    <progress className="goal-bar" max={state.goal} value={Math.min(today, state.goal)} aria-label="Cel dzienny" />
    <div className="day-chart" role="img" aria-label={`Punkty z ostatnich 14 dni: ${week.map((entry) => entry.points).join(', ')}`}>{week.map((entry) => <div key={dayKey(entry.date)} title={`${date.format(entry.date)}: ${entry.points}`}><span><i className={entry.points >= state.goal ? 'day-done' : ''} style={{ height: `${(entry.points / top) * 100}%` }} /></span><small>{entry.date.getDate()}</small></div>)}</div>
    <label className="study-field">Cel dzienny<select value={state.goal} onChange={(event) => { const goal = Number(event.target.value); saveDays((current) => ({ days: {}, ...current, goal })) }}>{GOALS.map((goal) => <option key={goal} value={goal}>{goal} punktów</option>)}</select></label>
    <p className="import-note">Pytanie lub fiszka to 1 punkt, zaliczone zadanie lub quiz po lekcji 5 punktów.</p></section>
    <section><h2>Plan do egzaminu</h2>
      <div className="exam-custom-row"><label>Data egzaminu<input type="date" min={dayKey(new Date(now.getTime() + 86400000))} value={plan.date} onChange={(event) => set({ date: event.target.value })} /></label>
        <label>Kurs<select value={plan.track} onChange={(event) => set({ track: event.target.value })}>{Object.entries(courses).map(([id, course]) => <option key={id} value={id}>{course.name}</option>)}</select></label></div>
      <div className="day-picks" role="group" aria-label="Dni nauki">{WEEK.map(([day, label]) => <label key={day}><input type="checkbox" checked={plan.days.includes(day)} onChange={(event) => set({ days: event.target.checked ? [...plan.days, day] : plan.days.filter((entry) => entry !== day) })} />{label}</label>)}</div>
      {!plan.date ? <p>Podaj datę, a materiał z kursu rozłoży się na wybrane dni.</p> : left <= 0 ? <p>Ta data już minęła. Wybierz następny termin.</p> : !plan.days.length ? <p>Zaznacz co najmniej jeden dzień tygodnia.</p> : !result.days.length ? <p>Przed egzaminem nie ma żadnego z wybranych dni. Zaznacz więcej dni.</p> : <>
        <p>Zostało <b>{result.left} z {result.total}</b> pozycji na <b>{result.days.length} {plural(result.days.length, 'dzień', 'dni', 'dni')}</b> nauki. Plan przelicza się sam, gdy coś zrobisz albo opuścisz.</p>
        {busiest > 8 && <p className="time-note">Wychodzi nawet {busiest} {plural(busiest, 'pozycja', 'pozycje', 'pozycji')} dziennie. Zaznacz więcej dni albo zacznij od próbnych arkuszy i powtórek, a lekcje czytaj tylko z najsłabszych działów.</p>}
        {due > 0 && <div className="study-rows"><div><span><strong>Powtórki na dziś</strong>{amount(due)}</span><button type="button" className="exam-primary" onClick={(event) => openWritten(studyPage('powtorki'), event)}>Powtórz</button></div></div>}
        {result.days.slice(0, 7).map((entry, index) => <details key={dayKey(entry.date)} className="plan-day" open={index === 0}><summary>{dayKey(entry.date) === dayKey(now) ? 'Dzisiaj' : longDay.format(entry.date)}<b>{entry.trial ? 'próbny arkusz' : `${entry.items.length} ${plural(entry.items.length, 'pozycja', 'pozycje', 'pozycji')}`}</b></summary>{entry.items.length ? list(entry.items) : <p>Nic nowego. Zrób powtórkę.</p>}</details>)}
        {result.days.length > 7 && <p className="import-note">Widzisz najbliższe 7 dni nauki z {result.days.length}.</p>}</>}
    </section></>
}

const PAGES = { powtorki: Spaced, szybko: Quick, fiszki: Cards, sciagi: Sheets, dokumenty: Templates, sprawdz: OwnWork, raport: Report, plan: Plan }
export default function StudyPage({ task, ...rest }) {
  use(loadBundled())
  const sources = useQuestionBank()
  const Page = PAGES[task.page]
  return <section className="quiz-page"><div className={`quiz-sheet study-page ${['sciagi', 'sprawdz'].includes(task.page) ? 'study-wide' : ''}`}><header><h1>{task.title}</h1><p>{task.text}</p></header><Page sources={sources} {...rest} /></div></section>
}
