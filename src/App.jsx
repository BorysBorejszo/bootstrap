import React, { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { BottomBar, ConfirmDialog, LearningSidebar, SolutionDialog, WorkspaceTopbar } from './components/WorkspaceComponents.jsx'
import HomePage from './components/HomePage.jsx'
import SearchDialog from './components/SearchDialog.jsx'
import { setEditorFont } from './components/editorPrefs.js'
import WrittenExamPage from './components/inf04/WrittenExamPage.jsx'
import { logPoints, store, useSession } from './components/inf04/session.js'
import { POINTS } from './features/inf04/study.js'
import { writtenExamOf, writtenExams } from './features/inf04/index.js'
import { categoriesOf, courses, isExamCategory, itemsOf, parsePath, pathOf, sequenceOf } from './courses.js'
import { solutionOf } from './components/solution.js'
import { STEPS } from './components/tourSteps.js'
import { WpfLessons, WpfTasks } from './features/wpf/WpfWorkspace.jsx'
import { DjangoLessons, DjangoTasks } from './features/django/DjangoWorkspace.jsx'
import { insertAndroidSolution } from './features/android/storage.js'
import { EDITOR_KEY, PROGRESS_KEY, THEME_KEY, exportProgress, loadEditor, loadProgress, loadTheme, readBackup, replaceProgress, saveEditor, saveProgress, saveTheme } from './progress.js'

const JsxWorkspace = lazy(() => import('./components/jsx/JsxWorkspace.jsx'))
const AndroidWorkspace = lazy(() => import('./features/android/AndroidWorkspace.jsx'))
const SharpWorkspace = lazy(() => import('./features/maui/SharpWorkspace.jsx'))
const QuizWorkspace = lazy(() => import('./components/inf04/QuizWorkspace.jsx'))
const ArticleWorkspace = lazy(() => import('./components/inf04/ArticleWorkspace.jsx'))
const SubmitWorkspace = lazy(() => import('./components/inf04/SubmitWorkspace.jsx'))
const ExamWorkspace = lazy(() => import('./components/inf04/ExamWorkspace.jsx'))
// Python i Django korzystają z tego samego środowiska w stylu PyCharma.
const workspaces = { bootstrap: JsxWorkspace, react: JsxWorkspace, wpf: { tasks: WpfTasks, study: WpfLessons }, python: { tasks: DjangoTasks, study: DjangoLessons }, django: { tasks: DjangoTasks, study: DjangoLessons }, android: AndroidWorkspace, maui: SharpWorkspace, csharp: SharpWorkspace, quiz: QuizWorkspace, article: ArticleWorkspace, exam: ExamWorkspace, submit: SubmitWorkspace }
// Zadania INF.04 mają własne stanowisko, niezależne od kursu, w którym są otwarte.
const placeOf = (track, item) => item.workspace || track

const Tour = lazy(() => import('./components/Tour.jsx'))
// Bootstrap włącza płynne przewijanie całej strony, a nowy widok ma się zaczynać od góry od razu.
const toTop = () => window.scrollTo({ top: 0, behavior: 'instant' })

export default function App() {
  const [saved] = useState(loadProgress)
  const [place, setPlace] = useState(() => parsePath(window.location.pathname))
  // Egzamin pisemny ma własną stronę, niezależną od kursu.
  const [written, setWritten] = useState(() => writtenExamOf(window.location.pathname))
  // Ćwiczenie, od którego ma się zacząć strona do nauki otwarta skrótem ze strony głównej.
  const [start, setStart] = useState(null)
  const [lastPlace, setLastPlace] = useState(place || { track: 'bootstrap', mode: 'tasks', id: courses.bootstrap.tasks[0].id })
  const [positions, setPositions] = useState(saved.positions)
  const [completed, setCompleted] = useState(saved.completed)
  const [drafts, setDrafts] = useState(saved.drafts)
  const [studyDrafts, setStudyDrafts] = useState(saved.studyDrafts)
  const [theme, setTheme] = useState(loadTheme)
  const [editor, setEditor] = useState(loadEditor)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [solutionOpen, setSolutionOpen] = useState(false)
  const [taskDescriptionOpen, setTaskDescriptionOpen] = useState(true)
  const [storageFailed, setStorageFailed] = useState(false)
  const [confirm, setConfirm] = useState(null)
  const [message, setMessage] = useState('')
  const [revision, setRevision] = useState(0)
  const [searching, setSearching] = useState(false)
  // Kod sprzed wstawienia rozwiązania; znika po przejściu do innego zadania.
  const [replaced, setReplaced] = useState(null)

  // Przewodnik: numer kroku albo null. Przy pierwszym wejściu na stronę główną włącza się sam.
  const [tour, setTour] = useState(null)
  const [guide, saveGuide] = useSession('przewodnik')

  const { track, mode, id } = place || lastPlace
  const course = courses[track]
  const item = (mode === 'tasks' ? course.tasks : course.lessons).find((entry) => entry.id === id)
  const category = categoriesOf(track, mode).find((entry) => itemsOf(track, mode, entry.id).includes(item))
  const itemList = itemsOf(track, mode, category.id)
  const itemIndex = itemList.indexOf(item)
  const sequence = sequenceOf(track, mode)
  const kind = placeOf(track, item)
  // Drugi plik zadania (np. MainPage.xaml.cs) ma własny szkic pod identyfikatorem z końcówką #cs.
  const codeOf = (entry, part = '') => (mode === 'tasks' ? drafts : studyDrafts)[part ? `${entry.id}#${part}` : entry.id] ?? (part ? entry.codeBehind : entry.code)
  const passed = mode === 'tasks' && completed.includes(item.id)
  const solution = mode === 'tasks' && kind !== 'python' ? solutionOf(kind, item) : null
  const trackProgress = Object.entries(courses).map(([key, entry]) => {
    const done = entry.tasks.filter((task) => completed.includes(task.id)).length
    const exam = entry.tasks.filter((task) => isExamCategory(task.category))
    return { id: key, examCount: exam.length, examDone: exam.filter((task) => completed.includes(task.id)).length, name: entry.name, description: entry.description, taskCount: entry.tasks.length, lessonCount: entry.lessons.length, done, started: entry.tasks.some((task) => !isExamCategory(task.category) && completed.includes(task.id)) || Boolean(positions[key]), percent: Math.round((done / entry.tasks.length) * 100) }
  })

  // --- zapis ---
  const latest = useRef(null)
  latest.current = { positions, completed, drafts, studyDrafts }
  const replacing = useRef(false)
  useEffect(() => {
    const timer = setTimeout(() => setStorageFailed(!saveProgress(latest.current)), 250)
    return () => clearTimeout(timer)
  }, [positions, completed, drafts, studyDrafts])
  useEffect(() => {
    // Zamknięcie karty tuż po wpisaniu kodu nie może zgubić ostatnich zmian.
    const flush = () => { if (!replacing.current) saveProgress(latest.current) }
    window.addEventListener('pagehide', flush)
    return () => window.removeEventListener('pagehide', flush)
  }, [])
  useEffect(() => {
    // Druga karta z aplikacją zapisała postęp: przejmujemy go, żeby starsza karta go nie nadpisała.
    const sync = (event) => {
      if (replacing.current) return
      if (event.key === PROGRESS_KEY && event.newValue) {
        const next = loadProgress()
        const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
        if (!same(next.completed, latest.current.completed)) setCompleted(next.completed)
        if (!same(next.drafts, latest.current.drafts)) setDrafts(next.drafts)
        if (!same(next.studyDrafts, latest.current.studyDrafts)) setStudyDrafts(next.studyDrafts)
        if (!same(next.positions, latest.current.positions)) setPositions(next.positions)
      }
      if (event.key === THEME_KEY) setTheme(loadTheme())
      if (event.key === EDITOR_KEY) setEditor(loadEditor())
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  useLayoutEffect(() => { document.documentElement.dataset.theme = theme; saveTheme(theme) }, [theme])
  useEffect(() => { saveEditor(editor); setEditorFont(Number(editor.font) || 0); document.documentElement.dataset.syntax = editor.syntax ? 'on' : 'off' }, [editor])
  useEffect(() => {
    // W edytorach Ctrl+K ma inne znaczenie, więc skrót działa poza nimi.
    const listen = (event) => { if ((event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey && event.key?.toLowerCase() === 'k' && !event.target.closest?.('.monaco-editor, .ws, .as, .ds')) { event.preventDefault(); setSearching(true) } }
    window.addEventListener('keydown', listen)
    return () => window.removeEventListener('keydown', listen)
  }, [])
  useEffect(() => { document.title = written ? `${written.title} · INF.04` : place ? `${item.title} · ${course.name}` : 'Programming Study Studio' }, [written, place, item, course])

  // --- nawigacja ---
  const remember = useCallback((next) => { setLastPlace(next); store('miejsce', { path: pathOf(next) }); setPositions((current) => ({ ...current, [next.track]: pathOf(next) })) }, [])
  const open = useCallback((next, replace = false) => {
    const path = pathOf(next)
    if (window.location.pathname !== path) window.history[replace ? 'replaceState' : 'pushState']({}, '', path)
    setPlace(next)
    setWritten(null)
    remember(next)
    setSolutionOpen(false)
    setReplaced(null)
    setTaskDescriptionOpen(true)
    // Na telefonie przewija się cała strona, więc następne zadanie otwierałoby się od dołu.
    if (!replace) toTop()
  }, [remember])
  useEffect(() => {
    if (place) open(place, true)
    // Nieznany adres pokazuje stronę główną, więc pasek adresu też ma na nią wskazywać.
    else if (!written && window.location.pathname !== '/') window.history.replaceState({}, '', '/')
    const back = () => { setTour(null); const next = parsePath(window.location.pathname); setWritten(writtenExamOf(window.location.pathname)); setStart(null); setPlace(next); setSolutionOpen(false); setSidebarOpen(false); if (next) remember(next) }
    window.addEventListener('popstate', back)
    return () => window.removeEventListener('popstate', back)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps -- tylko przy starcie aplikacji
  const openItem = (entry) => { open({ track, mode, id: entry.id }); if (window.matchMedia('(hover: none)').matches) setSidebarOpen(false) }
  const openMode = (nextMode) => { if (nextMode !== mode) open({ track, mode: nextMode, id: sequenceOf(track, nextMode)[0].id }) }
  const goHome = () => { if (window.location.pathname !== '/') window.history.pushState({}, '', '/'); setPlace(null); setWritten(null); setSidebarOpen(false); toTop() }
  const openWritten = (task, event, from = null) => animateChange(() => { const path = writtenExams.find((entry) => entry.task === task).path; if (window.location.pathname !== path) window.history.pushState({}, '', path); setPlace(null); setStart(from); setWritten(task); toTop() }, event)
  // Przewodnik zmienia tylko widok, bez adresu i historii, więc po zamknięciu wraca się tam, skąd się wyszło.
  const goTour = (index) => {
    const view = STEPS[index].view
    setTour(index)
    setSidebarOpen(false)
    setSolutionOpen(false)
    setTaskDescriptionOpen(true)
    setWritten(null)
    setPlace(view === 'task' ? { track: 'bootstrap', mode: 'tasks', id: courses.bootstrap.tasks[0].id } : null)
  }
  const closeTour = () => {
    setTour(null)
    saveGuide({ seen: true })
    setWritten(writtenExamOf(window.location.pathname))
    setPlace(parsePath(window.location.pathname))
    toTop()
  }
  useEffect(() => { if (!guide && !place && !written) setTour((current) => current ?? 0) }, [guide, place, written])
  const step = (direction) => sequence[sequence.indexOf(item) + direction]

  function animateChange(update, event) {
    const root = document.documentElement
    const bounds = event?.currentTarget?.getBoundingClientRect()
    const x = bounds ? bounds.left + bounds.width / 2 : window.innerWidth / 2
    const y = bounds ? bounds.top + bounds.height / 2 : window.innerHeight / 2
    root.style.setProperty('--reveal-x', `${x}px`)
    root.style.setProperty('--reveal-y', `${y}px`)
    root.style.setProperty('--reveal-radius', `${Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))}px`)
    if (document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(() => flushSync(update))
    else update()
  }
  const chooseTheme = (next, event) => { if (next !== theme) animateChange(() => setTheme(next), event) }
  // Powrót do ostatniego miejsca, a w nowym kursie pierwsze zadanie.
  const chooseTrack = (next, event) => animateChange(() => { setSidebarOpen(false); open(parsePath(positions[next] || `/${next}`)); toTop() }, event)

  const openFromHome = (next, event) => animateChange(() => { setSidebarOpen(false); open(next); toTop() }, event)

  // --- kod ---
  const saveCode = useCallback((entry, part, value) => {
    const [key, starter] = part ? [`${entry.id}#${part}`, entry.codeBehind] : [entry.id, entry.code]
    ;(mode === 'tasks' ? setDrafts : setStudyDrafts)((current) => { const next = { ...current }; if (value === starter) delete next[key]; else next[key] = value; return next })
  }, [mode])
  // Stała funkcja dla każdego zadania: studia trzymają ją w efektach.
  const updaters = useRef(new Map())
  const updaterOf = (entry) => { const key = `${mode}:${entry.id}`; if (!updaters.current.has(key)) updaters.current.set(key, (value) => saveCode(entry, '', value)); return updaters.current.get(key) }
  const markCompleted = useCallback((done) => { if (latest.current.completed.includes(done)) return; logPoints(POINTS.task, done); setCompleted((current) => current.includes(done) ? current : [...current, done]) }, [])
  // Kod poza szkicem głównym: drugi plik WPF i pozostałe pliki projektu Android.
  const sideKey = { wpf: `wpf-codebehind-${item.id}`, android: `android-files-${item.id}` }[kind]
  const insertSolution = () => {
    let side = null
    try { side = sideKey ? localStorage.getItem(sideKey) : null } catch { /* Bez dostępu do pamięci cofniemy tylko plik główny. */ }
    setReplaced({ id: item.id, code: codeOf(item), behind: kind === 'maui' ? codeOf(item, 'cs') : null, side })
    saveCode(item, '', kind === 'android' ? item.solution[item.main] ?? codeOf(item) : solution[0][1])
    if (kind === 'maui') saveCode(item, 'cs', item.solutionCode)
    if (kind === 'wpf' && item.solutionCode) { try { localStorage.setItem(`wpf-codebehind-${item.id}`, item.solutionCode) } catch { /* Kod można też skopiować z okna rozwiązania. */ } setRevision(revision + 1) }
    if (kind === 'android') { insertAndroidSolution(item); setRevision(revision + 1) }
    setSolutionOpen(false)
  }

  const undoSolution = () => {
    saveCode(item, '', replaced.code)
    if (replaced.behind !== null) saveCode(item, 'cs', replaced.behind)
    if (sideKey) { try { if (replaced.side === null) localStorage.removeItem(sideKey); else localStorage.setItem(sideKey, replaced.side) } catch { /* Plik główny i tak wraca. */ } setRevision(revision + 1) }
    setReplaced(null)
  }

  // --- kopia postępu ---
  const replaceAndReload = async (entries) => {
    replacing.current = true
    try { await replaceProgress(entries); window.location.assign('/') } catch (error) { replacing.current = false; setMessage(error.message) }
  }
  const backup = {
    save: exportProgress,
    load: async (file) => {
      try {
        const entries = await readBackup(file)
        setConfirm({ title: 'Wczytać kopię postępu?', text: 'Obecny postęp i kod w tej przeglądarce zostaną zastąpione zawartością pliku.', action: 'Wczytaj', run: () => replaceAndReload(entries) })
      } catch (error) { setMessage(error.message) }
    },
    clear: () => setConfirm({ title: 'Usunąć cały postęp?', text: 'Znikną ukończone zadania i kod ze wszystkich kursów. Tego nie da się cofnąć, więc najpierw pobierz kopię.', action: 'Usuń postęp', danger: true, run: () => replaceAndReload([]) }),
  }
  const settings = { theme, chooseTheme, editor, setEditor, backup, startTour: () => goTour(0) }
  const dialogs = <>
    {confirm && <ConfirmDialog {...confirm} close={() => setConfirm(null)} />}
    {searching && <SearchDialog track={place?.track} completed={completed} open={open} openWritten={openWritten} close={() => setSearching(false)} />}
    {message && <ConfirmDialog title="Nie udało się" text={message} close={() => setMessage('')} />}
  </>

  const warning = storageFailed && <div className="storage-warning" role="alert">Przeglądarka nie pozwala zapisać postępu. Przed zamknięciem karty pobierz kopię w Ustawieniach.</div>

  // Przewodnik stoi obok widoku, żeby zmiana ekranu go nie zamykała.
  const frame = (view) => <>{view}{tour !== null && <Suspense fallback={null}><Tour index={tour} go={goTour} close={closeTour} /></Suspense>}</>

  if (written) return frame(<>{warning}<WrittenExamPage key={`${written.id}-${start}`} task={written} start={start} completed={completed} markCompleted={markCompleted} settings={settings} goHome={goHome} openWritten={openWritten} open={open} openSearch={() => setSearching(true)} />{dialogs}</>)
  if (!place) return frame(<>{warning}<HomePage paths={trackProgress} completed={completed} positions={positions} open={openFromHome} chooseTrack={chooseTrack} openWritten={openWritten} openSearch={() => setSearching(true)} settings={settings} />{dialogs}</>)

  const renderItem = (entry, extra = {}) => {
    const type = placeOf(track, entry)
    const Workspace = workspaces[type][mode] || workspaces[type]
    const { key, ...rest } = extra
    const own = { itemIndex, itemList, categoryTitle: category.title, passed, markCompleted, ...rest }
    return <Workspace key={['quiz', 'exam'].includes(type) ? entry.id : `${type === 'android' ? entry.id : key || type}-${revision}`} track={type} mode={mode} item={entry} {...own} code={codeOf(entry)} updateCode={updaterOf(entry)} codeOf={codeOf} saveCode={saveCode} resetCurrentCode={() => saveCode(entry, '', entry.code)} renderItem={renderItem} taskDescriptionOpen={taskDescriptionOpen} setTaskDescriptionOpen={setTaskDescriptionOpen} theme={theme} autocompleteEnabled={editor.autocomplete} syntaxEnabled={editor.syntax} />
  }
  return frame(<main className="ide-shell">
    <WorkspaceTopbar track={track} course={course} item={item} itemIndex={itemIndex} itemList={itemList} settings={settings} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} mode={mode} completed={completed} openItem={openItem} openSearch={() => setSearching(true)} />
    <LearningSidebar open={sidebarOpen} setOpen={setSidebarOpen} track={track} mode={mode} openMode={openMode} category={category} categories={categoriesOf(track, mode)} itemsIn={(entry) => itemsOf(track, mode, entry)} item={item} completed={completed} openItem={openItem} trackProgress={trackProgress} goHome={goHome} chooseTrack={(next) => chooseTrack(next)} openWritten={(task) => { setSidebarOpen(false); openWritten(task) }} />
    {warning}
    <Suspense fallback={<div className="workspace-loading" role="status">Wczytywanie…</div>}>
      {renderItem(item)}
    </Suspense>
    {solutionOpen && solution && <SolutionDialog key={item.id} item={item} files={solution} insert={insertSolution} close={() => setSolutionOpen(false)} />}
    <BottomBar key={`${mode}-${item.id}`} course={course} mode={mode} item={item} passed={passed} previous={step(-1)} next={step(1)} openItem={openItem} showSolution={solution && (() => setSolutionOpen(true))} undoSolution={replaced?.id === item.id ? undoSolution : null} />
    {dialogs}
  </main>)
}
