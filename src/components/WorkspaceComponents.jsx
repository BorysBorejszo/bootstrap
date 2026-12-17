import React, { lazy, Suspense, useEffect, useRef, useState, useId } from 'react'
import { strongerHints } from '../hints.js'
import { isExamCategory, writtenExams } from '../features/inf04/index.js'
import CourseIcon from './CourseIcon.jsx'
import { useSession } from './inf04/session.js'
import { FONT_SIZES } from './editorPrefs.js'

const LessonQuiz = lazy(() => import('./inf04/LessonQuiz.jsx'))
const GEAR = 'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm7.4 6.5.1.1a1.8 1.8 0 1 1-2.5 2.5l-.1-.1a1.8 1.8 0 0 0-3 .9v.2a1.8 1.8 0 1 1-3.6 0v-.2a1.8 1.8 0 0 0-3-.9l-.1.1a1.8 1.8 0 1 1-2.5-2.5l.1-.1a1.8 1.8 0 0 0-.9-3H3.700a1.8 1.8 0 1 1 0-3.600h.2a1.8 1.8 0 0 0 .9-3l-.1-.1a1.8 1.8 0 1 1 2.5-2.500l.1.1a1.8 1.8 0 0 0 3-.9v-.2a1.8 1.8 0 1 1 3.6 0v.2a1.8 1.8 0 0 0 3 .9l.1-.1a1.8 1.8 0 1 1 2.5 2.500l-.1.1a1.8 1.8 0 0 0 .9 3h.2a1.8 1.8 0 1 1 0 3.600h-.2a1.8 1.8 0 0 0-.9 3Z'

export function useEscape(close, active = true) {
  const action = useRef(close)
  action.current = close
  useEffect(() => {
    if (!active) return undefined
    const listen = (event) => { if (event.key === 'Escape') action.current() }
    document.addEventListener('keydown', listen)
    return () => document.removeEventListener('keydown', listen)
  }, [active])
}

// Okno modalne: Tab krąży po jego przyciskach, a po zamknięciu fokus wraca tam, gdzie był.
export function useModal() {
  const panel = useRef(null)
  // Odczyt przy pierwszym renderze, bo autoFocus przenosi fokus jeszcze przed efektami.
  const [before] = useState(() => document.activeElement)
  useEffect(() => {
    const listen = (event) => {
      if (event.key !== 'Tab' || !panel.current) return
      const stops = [...panel.current.querySelectorAll('a[href], button:not(:disabled), input:not([hidden]), select, textarea, [tabindex="0"]')]
      const last = event.shiftKey ? stops[0] : stops.at(-1)
      if (stops.length && (document.activeElement === last || !panel.current.contains(document.activeElement))) { event.preventDefault(); (event.shiftKey ? stops.at(-1) : stops[0]).focus() }
    }
    document.addEventListener('keydown', listen)
    return () => { document.removeEventListener('keydown', listen); before?.focus?.({ preventScroll: true }) }
  }, [before])
  return panel
}

export function SettingsMenu({ theme, chooseTheme, editor, setEditor, backup, startTour }) {
  const [open, setOpen] = useState(false)
  const wrap = useRef(null)
  const input = useRef(null)
  useEscape(() => setOpen(false), open)
  useEffect(() => {
    if (!open) return undefined
    const outside = (event) => { if (!event.composedPath().includes(wrap.current)) setOpen(false) }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])
  return <div className="settings-wrap" ref={wrap}>
    <button type="button" className="settings-trigger" aria-label="Ustawienia" aria-expanded={open} aria-controls="editor-settings" onClick={() => setOpen(!open)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={GEAR} /></svg><span>Ustawienia</span></button>
    {open && <div className="settings-popover" id="editor-settings" role="group" aria-label="Ustawienia">
      <span className="settings-section-label">Motyw aplikacji</span>
      <div className="theme-options" role="group" aria-label="Motyw aplikacji">
        {[['light', 'Jasny'], ['dark', 'Ciemny'], ['oled', 'OLED']].map(([id, label]) => <button type="button" key={id} className={`theme-option ${theme === id ? 'theme-option-selected' : ''}`} aria-pressed={theme === id} onClick={(event) => chooseTheme(id, event)}><span className={`theme-swatch theme-swatch-${id}`} aria-hidden="true" />{label}</button>)}
      </div>
      <span className="settings-section-label">Edytor</span>
      <label><span>Podpowiedzi kodu</span><input type="checkbox" checked={editor.autocomplete} onChange={(event) => setEditor({ ...editor, autocomplete: event.target.checked })} /></label>
      <label><span>Kolorowanie składni</span><input type="checkbox" checked={editor.syntax} onChange={(event) => setEditor({ ...editor, syntax: event.target.checked })} /></label>
      <label><span>Wielkość czcionki</span><select value={editor.font || 0} onChange={(event) => setEditor({ ...editor, font: Number(event.target.value) })}>{FONT_SIZES.map(([size, label]) => <option key={size} value={size}>{label}</option>)}</select></label>
      <span className="settings-section-label">Postęp</span>
      <div className="settings-actions">
        <button type="button" onClick={backup.save}>Pobierz kopię</button>
        <button type="button" onClick={() => input.current.click()}>Wczytaj kopię…</button>
        <button type="button" className="settings-danger" onClick={() => { setOpen(false); backup.clear() }}>Usuń postęp…</button>
        <input ref={input} type="file" accept="application/json,.json" hidden onChange={(event) => { const file = event.target.files[0]; event.target.value = ''; if (file) { setOpen(false); backup.load(file) } }} />
      </div>
      <span className="settings-section-label">Pomoc</span>
      <div className="settings-actions"><button type="button" onClick={() => { setOpen(false); startTour() }}>Oprowadź mnie po stronie</button></div>
    </div>}
  </div>
}

const LOUPE = 'M10.5 4a6.5 6.5 0 1 0 0 13 6.500 6.500 0 0 0 0-13Zm4.700 11.200L20 20'
export function SearchButton({ onClick }) {
  return <button type="button" className="settings-trigger search-trigger" aria-label="Szukaj" title="Szukaj zadania lub lekcji (Ctrl+K)" onClick={onClick}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={LOUPE} /></svg><span>Szukaj</span></button>
}

export function ConfirmDialog({ title, text, action, cancel = 'Anuluj', danger, run, close }) {
  useEscape(close)
  const panel = useModal()
  return <div className="solution-layer"><button className="solution-backdrop" aria-label="Zamknij" onClick={close} tabIndex={-1} />
    <section ref={panel} className="confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title"><h2 id="confirm-title">{title}</h2><p>{text}</p>
      <div><button type="button" onClick={close} autoFocus={!action || danger}>{action ? cancel : 'Zamknij'}</button>{action && <button type="button" autoFocus={!danger} className={danger ? 'confirm-danger' : 'confirm-primary'} onClick={() => { close(); run() }}>{action}</button>}</div></section></div>
}

export function WorkspaceTopbar({ track, course, item, itemIndex, itemList, settings, sidebarOpen, setSidebarOpen, mode, completed, openItem, openSearch }) {
  const active = useRef(null)
  const hover = useRef(0)
  useEffect(() => { active.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' }) }, [item])
  useEffect(() => () => clearTimeout(hover.current), [])
  return <>
    {/* Krótkie opóźnienie, bo przy krawędzi ekranu leżą też ikony środowisk. */}
    <button className="sidebar-edge-trigger" tabIndex={-1} aria-hidden="true" onMouseEnter={() => { hover.current = setTimeout(() => setSidebarOpen(true), 160) }} onMouseLeave={() => clearTimeout(hover.current)} onClick={() => setSidebarOpen(true)} />
    <header className="workspace-bar">
      <button className="sidebar-trigger" onClick={() => setSidebarOpen(true)} aria-expanded={sidebarOpen} aria-controls="learning-sidebar"><span aria-hidden="true">☰</span> Kategorie i lekcje</button>
      <div className="workspace-current"><strong>{course.name}</strong><span> / </span>{item.title}</div>
      <span className="workspace-count">{itemIndex + 1} / {itemList.length}</span>
      <SearchButton onClick={openSearch} />
      <SettingsMenu {...settings} />
    </header>
    {mode === 'tasks' && <nav className="open-task-tabs" aria-label="Zadania w kategorii">
      {itemList.map((entry) => { const done = completed.includes(entry.id); return <button key={entry.id} ref={entry === item ? active : undefined} className={`open-task-tab ${entry === item ? 'open-task-tab-selected' : ''} ${done ? 'open-task-tab-done' : ''}`} onClick={() => openItem(entry)} aria-current={entry === item ? 'page' : undefined}>
        <span className="open-task-tab-icon" aria-hidden="true">{done ? '✓' : <CourseIcon id={track} />}</span><span className="open-task-tab-name">{entry.title}</span>{done && <span className="visually-hidden"> (zaliczone)</span>}
      </button> })}
      <span className="open-task-tabs-fill" />
    </nav>}
  </>
}

export function LearningSidebar({ open, setOpen, track, mode, openMode, category, categories, itemsIn, item, completed, openItem, trackProgress, goHome, chooseTrack, openWritten }) {
  const path = trackProgress.find((entry) => entry.id === track)
  const [quizzes] = useSession('lekcje')
  // Lekcja jest zaliczona po dwóch dobrych odpowiedziach w quizie.
  const isDone = (entry) => mode === 'tasks' ? completed.includes(entry.id) : quizzes?.[entry.id] >= 2
  const panel = useRef(null)
  useEscape(() => setOpen(false), open)
  useEffect(() => { if (open) panel.current?.querySelector('.sidebar-lessons .sidebar-selected')?.scrollIntoView({ block: 'nearest' }) }, [open, item])
  // Rozwinięta lista kursów wychodzi poza panel, więc wskaźnik na niej nie może go zamykać.
  return <>
    <div className={`sidebar-backdrop ${open ? 'backdrop-open' : ''}`} aria-hidden="true" onClick={() => setOpen(false)} />
    <aside ref={panel} className={`learning-sidebar ${open ? 'sidebar-open' : ''}`} id="learning-sidebar" aria-label="Kategorie i lekcje" aria-hidden={!open} inert={!open} onPointerLeave={(event) => { if (event.pointerType === 'mouse' && document.activeElement?.tagName !== 'SELECT') setOpen(false) }}>
      <div className="sidebar-heading"><div><strong>Nauka</strong><small>Kursy, zadania i lekcje</small></div><button type="button" className="sidebar-close" onClick={() => setOpen(false)} aria-label="Zamknij panel">×</button></div>
      <button className="sidebar-home-button" onClick={goHome}><span aria-hidden="true">⌂</span> Strona główna</button>
      <details className="sidebar-tools"><summary>Nauka do egzaminu</summary><div>{writtenExams.map((entry) => <button type="button" key={entry.path} onClick={() => { setOpen(false); openWritten(entry.task) }}>{entry.tab}</button>)}</div></details>
      <label className="sidebar-active-track"><CourseIcon id={track} /><select aria-label="Kurs" value={track} onChange={(event) => chooseTrack(event.target.value)}>{trackProgress.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}</select><small>{path.done} z {path.taskCount}</small></label>
      <nav className="sidebar-modes" aria-label="Tryb nauki">
        <button className={mode === 'tasks' ? 'sidebar-selected' : ''} aria-pressed={mode === 'tasks'} onClick={() => openMode('tasks')}>Zadania</button>
        <button className={mode === 'study' ? 'sidebar-selected' : ''} aria-pressed={mode === 'study'} onClick={() => openMode('study')}>Lekcje</button>
      </nav>
      {categories.length > 1 && <>
        <div className="sidebar-section-label">Kategorie</div>
        <nav className="sidebar-categories" aria-label={mode === 'tasks' ? 'Kategorie zadań' : 'Kategorie lekcji'}>
          {categories.map((entry, position) => { const items = itemsIn(entry.id); const done = items.filter(isDone).length; const exam = isExamCategory(entry.id); return <React.Fragment key={entry.id}>{exam && !isExamCategory(categories[position - 1]?.id || '') && <div className="sidebar-section-label sidebar-exam-label">Egzamin INF.04</div>}<button className={entry === category ? 'sidebar-selected' : ''} onClick={() => openItem(items.find((entry) => !isDone(entry)) || items[0])}><span>{exam ? entry.title.replace(/^INF\.04: (.)/, (_, letter) => letter.toUpperCase()) : entry.title}</span><small className={done === items.length ? 'sidebar-full' : ''}>{done} z {items.length}</small></button></React.Fragment> })}
        </nav>
      </>}
      <div className="sidebar-section-label">{mode === 'tasks' ? 'Zadania' : 'Lekcje'}</div>
      <nav className="sidebar-lessons" aria-label={mode === 'tasks' ? 'Lista zadań' : 'Lista lekcji'}>
        {itemsIn(category.id).map((entry, index) => <button key={entry.id} className={entry === item ? 'sidebar-selected' : ''} aria-current={entry === item ? 'page' : undefined} onClick={() => openItem(entry)}><span className="sidebar-lesson-number">{isDone(entry) ? '✓' : index + 1}</span><span className="sidebar-lesson-name">{entry.title}</span></button>)}
      </nav>
    </aside>
  </>
}

export function LessonBrief({ mode, track, itemIndex, itemList, categoryTitle, item, taskDescriptionOpen, setTaskDescriptionOpen, passed, compileError }) {
  const name = item.courseName || { react: 'React', wpf: 'WPF', android: 'Android', maui: '.NET MAUI', csharp: 'C#', quiz: 'Część pisemna', article: 'Do czytania', exam: 'Część praktyczna', submit: 'Symulacja' }[track] || 'Bootstrap'
  const tasks = mode === 'tasks'
  return <section className={`lesson-brief ${tasks && !taskDescriptionOpen ? 'lesson-brief-collapsed' : ''}`}>
    <div className="lesson-brief-copy"><div className="brief-eyebrow">{tasks ? `Zadanie ${itemIndex + 1} z ${itemList.length}` : `Lekcja ${itemIndex + 1} z ${itemList.length}`} · {name}{tasks ? ` · ${categoryTitle}` : ''} · {item.level}</div>
      <h1>{item.title}</h1>
      {tasks ? <div className={`task-description-collapse ${taskDescriptionOpen ? 'task-description-open' : ''}`} id="task-description" aria-hidden={!taskDescriptionOpen}><div className="task-description-inner"><p>{item.task}</p></div></div> : <p>{item.goal}</p>}
      {tasks && <button className="task-description-toggle" type="button" aria-expanded={taskDescriptionOpen} aria-controls="task-description" onClick={() => setTaskDescriptionOpen(!taskDescriptionOpen)}><i className="fold-arrow" aria-hidden="true" />{taskDescriptionOpen ? 'Zwiń treść zadania' : 'Pokaż treść zadania'}</button>}
    </div>
    {(tasks || compileError) && <div className={`brief-status ${passed ? 'passed' : ''} ${compileError ? 'compile-failed' : ''}`}>{compileError ? 'Błąd w kodzie' : passed ? 'Zaliczone' : 'W trakcie'}</div>}
  </section>
}

// Lista warunków aktualizuje się podczas pisania, więc od razu widać, czego jeszcze brakuje.
export function Requirements({ list }) {
  const [open, setOpen] = useState(true)
  const id = useId()
  const done = list.filter((entry) => entry.ok).length
  return <section className="requirements"><button type="button" className="requirements-toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}><i className="fold-arrow" aria-hidden="true" /><strong>Wymagania</strong><span className={list.length && done === list.length ? 'requirements-done' : ''}>{list.length ? `${done} z ${list.length}` : 'Sprawdzam…'}</span></button>
    <div className={`task-description-collapse ${open ? 'task-description-open' : ''}`} id={id} aria-hidden={!open}><div className="requirements-inner"><ul>{list.map((entry) => <li key={entry.label} className={entry.ok ? 'requirement-ok' : ''}><i aria-hidden="true">{entry.ok ? '✓' : '○'}</i><span>{entry.label}<span className="visually-hidden">{entry.ok ? ' — spełnione' : ' — niespełnione'}</span>{!entry.ok && entry.message && <small>{entry.message}</small>}</span></li>)}</ul></div></div></section>
}

export function SolutionDialog({ item, files, insert, close }) {
  const [index, setIndex] = useState(0)
  const [copied, setCopied] = useState(false)
  useEscape(close)
  const panel = useModal()
  const [name, text] = files[index]
  const copy = () => navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600) }, () => {})
  return <div className="solution-layer"><button className="solution-backdrop" aria-label="Zamknij rozwiązanie" onClick={close} tabIndex={-1} /><section ref={panel} className="solution-dialog" role="dialog" aria-modal="true" aria-labelledby="solution-title">
    <header><div><h2 id="solution-title">Rozwiązanie: {item.title}</h2><p>To jeden z możliwych sposobów.</p></div><button className="solution-close" autoFocus onClick={close} aria-label="Zamknij rozwiązanie">×</button></header>
    {files.length > 1 && <div className="solution-files" role="tablist">{files.map(([file], position) => <button type="button" role="tab" key={file} aria-selected={position === index} onClick={() => setIndex(position)}>{file}</button>)}</div>}
    <pre tabIndex={0} aria-label={name}><code>{text}</code></pre>
    <footer><button type="button" onClick={copy}>{copied ? 'Skopiowano' : 'Kopiuj'}</button>{insert && <button type="button" className="confirm-primary" onClick={insert}>Wstaw do edytora</button>}</footer>
  </section></div>
}

const BULB = 'M9 18h6M10 21h4m-2-19a7 7 0 0 0-4 12.75c.6.4 1 1.05 1 1.75h6c0-.7.4-1.35 1-1.75A7 7 0 0 0 12 2Z'
export function BottomBar({ course, mode, item, passed, previous, next, openItem, showSolution, undoSolution }) {
  const [level, setLevel] = useState(0)
  const [quiz, setQuiz] = useState(false)
  const [quizzes] = useSession('lekcje')
  const strong = item.strongHint || strongerHints[item.id]
  const tasks = mode === 'tasks'
  return <footer className="bottom-bar"><span className="bottom-path">{course.name} <i>›</i> {item.title}</span>
    {tasks ? <div className="task-hint-area">
      <button className={`hint-toggle ${level ? 'hint-open' : ''}`} onClick={() => setLevel(level ? 0 : 1)} aria-expanded={level > 0} aria-controls="task-hint"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={BULB} /></svg>Podpowiedź</button>
      {level > 0 && <span id="task-hint">{level === 2 ? <b>{strong}</b> : item.hint} {strong && <button type="button" className="hint-more" onClick={() => setLevel(level === 1 ? 2 : 1)}>{level === 1 ? 'Pokaż dokładniejszą' : 'Pokaż pierwszą'}</button>}</span>}
    </div> : <span className="bottom-hint">{item.hint}</span>}
    {quiz && <Suspense fallback={null}><LessonQuiz lesson={item} close={() => setQuiz(false)} /></Suspense>}
    <div className="bottom-controls">{!tasks && <button type="button" className="lesson-quiz-button" onClick={() => setQuiz(true)}>Sprawdź się{quizzes?.[item.id] !== undefined && <b className={quizzes[item.id] >= 2 ? 'quiz-ok' : ''}>{quizzes[item.id]}/3</b>}</button>}{undoSolution && <button onClick={undoSolution} title="Przywraca kod sprzed wstawienia rozwiązania">Wróć do mojego kodu</button>}{showSolution && <button className="solution-trigger" onClick={showSolution}>Pokaż rozwiązanie</button>}<button onClick={() => openItem(previous)} disabled={!previous}>← Poprzednie</button><button className="next-task" onClick={() => openItem(next)} disabled={!next} title={next ? next.title : 'To ostatnia pozycja w kursie'}>{tasks ? passed ? 'Następne zadanie' : 'Pomiń zadanie' : 'Następna lekcja'} →</button></div></footer>
}
