// Strona główna: na pierwszym ekranie wybór kursu, a po przewinięciu dalsza nauka, mapa kursów i wszystkie narzędzia.
import React, { useRef, useState } from 'react'
import { categoriesOf, courses, isExamCategory, itemsOf, parsePath, sequenceOf } from '../courses.js'
import { SearchButton, SettingsMenu } from './WorkspaceComponents.jsx'
import CourseIcon from './CourseIcon.jsx'
import './home.css'
import WrittenExamCard, { ExamTools, TodayPanel } from './inf04/WrittenExamCard.jsx'
import { useSession } from './inf04/session.js'

const LEVELS = { ŁATWY: 'łatwe', ŚREDNI: 'średnie', TRUDNY: 'trudne' }
const shortTitle = (title) => title.replace(/^INF\.04: (.)/, (_, letter) => letter.toUpperCase())
const placeText = ({ track, mode, id }) => {
  const category = categoriesOf(track, mode).find((entry) => itemsOf(track, mode, entry.id).some((item) => item.id === id))
  const items = itemsOf(track, mode, category.id)
  const index = items.findIndex((item) => item.id === id)
  return { item: items[index], text: `${courses[track].name}, ${shortTitle(category.title)}. ${mode === 'tasks' ? 'Zadanie' : 'Lekcja'} ${index + 1} z ${items.length}${LEVELS[items[index].level] ? `, ${LEVELS[items[index].level]}` : ''}.` }
}

// Kafelek to jedno zadanie lub lekcja. Wskazany kafelek pokazuje swój tytuł w miejscu licznika.
function Category({ track, mode, category, isDone, current, open }) {
  const [pointed, setPointed] = useState(null)
  const items = itemsOf(track, mode, category.id)
  const done = items.filter(isDone).length
  const name = mode === 'tasks' ? 'Zadanie' : 'Lekcja'
  return <li className={done === items.length ? 'home-category home-category-done' : 'home-category'}>
    <div className="home-category-head"><button type="button" title={`Otwórz: ${shortTitle(category.title)}`} onClick={(event) => open({ track, mode, id: (items.find((item) => !isDone(item)) || items[0]).id }, event)}>{shortTitle(category.title)}</button>
      <span className={pointed ? 'home-pointed' : ''} aria-hidden={Boolean(pointed)}>{pointed ? pointed.title : `${done} z ${items.length}`}</span></div>
    <div className="home-cells" onPointerLeave={() => setPointed(null)}>{items.map((item, index) => <button type="button" key={item.id} className={`${isDone(item) ? 'home-cell-done' : ''} ${item.id === current ? 'home-cell-current' : ''}`} aria-label={`${name} ${index + 1}: ${item.title}${isDone(item) ? ', zrobione' : ''}`} onPointerEnter={(event) => { if (event.pointerType === 'mouse') setPointed(item) }} onFocus={() => setPointed(item)} onBlur={() => setPointed(null)} onClick={(event) => open({ track, mode, id: item.id }, event)}>{index + 1}</button>)}</div>
  </li>
}

function CourseMap({ paths, completed, quizzes, last, open, chooseTrack, view, setView }) {
  const { track, mode } = view
  const path = paths.find((entry) => entry.id === track)
  const isDone = (item) => mode === 'tasks' ? completed.includes(item.id) : quizzes?.[item.id] >= 2
  const categories = categoriesOf(track, mode)
  const groups = [['Kurs', categories.filter((entry) => !isExamCategory(entry.id))], ['Egzamin INF.04', categories.filter((entry) => isExamCategory(entry.id))]]
  return <section className={`home-courses home-course-${track}`} aria-labelledby="home-courses-title">
    <h2 id="home-courses-title">Kursy</h2>
    <div className="home-browser">
      <div className="home-tracks" role="group" aria-label="Kurs">{paths.map((entry) => <button type="button" key={entry.id} className={`home-course-${entry.id}`} aria-pressed={entry.id === track} onClick={(event) => { setView({ ...view, track: entry.id }); event.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center' }) }}>
        <i aria-hidden="true"><CourseIcon id={entry.id} /></i><span><strong>{entry.name}</strong><small>{entry.done} z {entry.taskCount}</small></span><em aria-hidden="true"><u style={{ width: `${entry.percent}%` }} /></em></button>)}</div>
      <div className="home-map">
        <header><div><h3>{path.name}</h3><p>{path.description}</p></div>
          <button type="button" className="home-primary" onClick={(event) => chooseTrack(track, event)}>{path.started ? 'Kontynuuj kurs' : 'Zacznij kurs'}</button></header>
        <div className="home-modes" role="group" aria-label="Co pokazać">{[['tasks', 'Zadania', path.taskCount], ['study', 'Lekcje', path.lessonCount]].map(([id, label, count]) => <button type="button" key={id} aria-pressed={mode === id} onClick={() => setView({ ...view, mode: id })}>{label} <small>{count}</small></button>)}</div>
        <div className="home-groups" key={`${track}-${mode}`}>{groups.map(([title, list]) => <div key={title}><h4>{title}</h4><ul>{list.map((category) => <Category key={category.id} track={track} mode={mode} category={category} isDone={isDone} current={last?.track === track && last.mode === mode ? last.id : null} open={open} />)}</ul></div>)}</div>
      </div>
    </div>
  </section>
}

export default function HomePage({ paths, completed, positions, chooseTrack, open, openWritten, openSearch, settings }) {
  const more = useRef(null)
  const [place] = useSession('miejsce')
  const [stored, saveView] = useSession('strona')
  const [quizzes] = useSession('lekcje')
  const last = parsePath(place?.path || Object.values(positions).at(-1) || '')
  const view = { track: courses[stored?.track] ? stored.track : last?.track || 'python', mode: stored?.mode === 'study' ? 'study' : 'tasks' }
  // Po zaliczeniu ostatniego zadania proponujemy najbliższe niezrobione.
  const passed = last?.mode === 'tasks' && completed.includes(last.id)
  const sequence = last ? sequenceOf(last.track, last.mode) : []
  const index = sequence.findIndex((item) => item.id === last?.id)
  const following = passed ? [...sequence.slice(index + 1), ...sequence.slice(0, index)].find((item) => !completed.includes(item.id)) : null
  const target = following ? { ...last, id: following.id } : last
  const info = target && placeText(target)
  const word = target?.mode === 'study' ? 'lekcję' : 'zadanie'
  return <main className="home-page">
    <div className="home-classic">
      <div className="home-settings"><SearchButton onClick={openSearch} /><SettingsMenu {...settings} /></div>
      <header className="home-hero">
        <div className="home-eyebrow"><span /> PROGRAMMING STUDY STUDIO</div>
        <h1>Wybierz swoją ścieżkę nauki</h1>
        <p>Wybierz język i wróć do zapisanych ćwiczeń. Każdy kurs zawiera też pełne przygotowanie do egzaminu INF.04.</p>
      </header>
      <WrittenExamCard openWritten={openWritten} />
      <section className="home-course-grid" aria-label="Dostępne ścieżki nauki">
        {paths.map((path) => <article className={`home-course-card home-course-${path.id}`} key={path.id}>
          <div className="home-course-heading"><span className="home-course-icon" aria-hidden="true"><CourseIcon id={path.id} /></span><h2>{path.name}</h2></div>
          <p>{path.description}</p>
          <div className="home-course-meta"><span>Zadania kursu: {path.done - path.examDone} z {path.taskCount - path.examCount}</span><span>INF.04: {path.examDone} z {path.examCount}</span><span>Lekcje: {path.lessonCount}</span></div>
          <div className="home-progress-track" role="progressbar" aria-label={`Postęp w nauce ${path.name}`} aria-valuemin={0} aria-valuemax={path.taskCount} aria-valuenow={path.done}><span style={{ width: `${path.percent}%` }} /></div>
          <button type="button" className="home-course-button" onClick={(event) => chooseTrack(path.id, event)}>{path.done === path.taskCount ? 'Powtórz materiał' : path.started ? 'Kontynuuj naukę' : 'Rozpocznij naukę'} <span aria-hidden="true">→</span></button>
        </article>)}
      </section>
      <button type="button" className="home-scroll" onClick={() => more.current.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}><i aria-hidden="true" />Kategorie, zadania i narzędzia</button>
    </div>
    <div className="home-more" ref={more}>
    <div className="home-start">
      <header>{info ? <><p>{following ? 'Następne do zrobienia' : 'Ostatnio otwarte'}</p><h2>{info.item.title}</h2><p>{info.text}</p>
        <div className="home-buttons"><button type="button" className="home-primary" onClick={(event) => open(target, event)}>{following ? `Zacznij ${word}` : `Wróć do ${target.mode === 'study' ? 'lekcji' : 'zadania'}`}</button></div></>
        : <><h2>Naucz się programować i zdaj INF.04</h2><p>Wybierz kategorię z mapy poniżej albo sprawdź się na próbnym egzaminie.</p>
          <div className="home-buttons"><button type="button" className="home-primary" onClick={(event) => chooseTrack('python', event)}>Zacznij od Pythona</button></div></>}</header>
      <TodayPanel openWritten={openWritten} />
    </div>
    <CourseMap paths={paths} completed={completed} quizzes={quizzes} last={last} open={open} chooseTrack={chooseTrack} view={view} setView={saveView} />
    <ExamTools track={view.track} completed={completed} open={open} openWritten={openWritten} />
    <footer className="home-footer">Postęp zapisuje się automatycznie tylko w tej przeglądarce. Kopię pobierzesz w Ustawieniach.<button type="button" onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}>Wróć na górę</button></footer>
    </div>
  </main>
}
