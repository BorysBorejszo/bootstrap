// Środowisko kursu Django w układzie PyCharma: edytor, terminal, serwer, przeglądarka i baza danych. Python działa w tle (studio/worker.js).
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSplitterValue } from '../../components/useSplitterValue.js'
import './studio/studio.css'
import { Interrupted, call, onOutput, startPython, stopPython } from './studio/client.js'
import { FileIcon, Icon } from './studio/icons.jsx'
import { Browser, Console, Database, PanelHead, Problems, ProjectTree, Structure, outline } from './studio/panels.jsx'
import { DjangoSite, HOST } from './studio/preview.js'
import { loadChanges, loadDatabase, readSetting, saveChanges, saveDatabase, writeSetting } from './studio/storage.js'
import { SEED_VERSION, starterFiles, starterSeed } from './starter.js'
import { download, makeZip } from '../wpf/studio/project.js'
import { pythonSources } from '../python/tasks.js'

const LAYOUT_KEY = 'django-studio-layout-v1'
const DEFAULT_LAYOUT = { left: 'project', top: 'task', side: 'browser', bottom: 'terminal', leftSize: 230, rightSize: 440, bottomSize: 190, split: 52, refresh: true }
const CONFIGS = [['server', 'Serwer Django'], ['tests', 'Testy Django'], ['file', 'Bieżący plik']]
const clean = (text) => String(text ?? '').replace(/\r\n?/g, '\n')
const FAILURES = { 'missing-pyodide': 'Brakuje pakietu Pyodide. Zatrzymaj serwer Vite, uruchom „npm install”, a potem „npm run dev”.' }

// Argumenty polecenia z uwzględnieniem cudzysłowów.
const splitArguments = (line) => [...line.matchAll(/"((?:\\.|[^"\\])*)"|'([^']*)'|(\S+)/g)].map((match) => match[1]?.replace(/\\"/g, '"') ?? match[2] ?? match[3])

function Splitter({ direction, onDrag, label }) {
  const start = (event) => {
    event.preventDefault()
    const read = (source) => direction === 'x' ? source.clientX : source.clientY
    let last = read(event)
    const move = (next) => { onDrag(read(next) - last); last = read(next) }
    const stop = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', stop); document.body.classList.remove('ds-dragging') }
    document.body.classList.add('ds-dragging')
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', stop)
  }
  const own = useSplitterValue(direction)
  return <div ref={own} className={`ds-splitter ds-splitter-${direction}`} role="separator" aria-label={label} aria-orientation={direction === 'x' ? 'vertical' : 'horizontal'} tabIndex={0} onPointerDown={start} onKeyDown={(event) => { const step = { ArrowLeft: -16, ArrowUp: -16, ArrowRight: 16, ArrowDown: 16 }[event.key]; if (step) { event.preventDefault(); onDrag(step) } }} />
}

function Popup({ className = '', style, close, children, label }) {
  const ref = useRef(null)
  useEffect(() => {
    const outside = (event) => { if (!ref.current?.contains(event.target)) close() }
    const escape = (event) => { if (event.key === 'Escape') close() }
    window.addEventListener('pointerdown', outside)
    window.addEventListener('keydown', escape)
    return () => { window.removeEventListener('pointerdown', outside); window.removeEventListener('keydown', escape) }
  }, [close])
  return <div className={`ds-popup ${className}`} style={style} ref={ref} role="menu" aria-label={label}>{children}</div>
}
const MenuItems = ({ entries, close }) => entries.map((entry, index) => entry === '-' ? <hr key={index} /> : <button type="button" role="menuitem" key={entry.label} disabled={entry.disabled} onClick={() => { close(); entry.run() }}><span>{entry.label}</span>{entry.keys && <kbd>{entry.keys}</kbd>}</button>)

function Dialog({ dialog, close }) {
  const [value, setValue] = useState(dialog.value ?? '')
  const [error, setError] = useState('')
  const submit = (event) => { event.preventDefault(); const problem = dialog.accept(value.trim()); if (problem) setError(problem); else close() }
  return <div className="ds-modal" role="presentation" onPointerDown={(event) => { if (event.target === event.currentTarget) close() }}><form role="dialog" aria-modal="true" aria-label={dialog.title} onSubmit={submit} onKeyDown={(event) => { if (event.key === 'Escape') close() }}>
    <strong>{dialog.title}</strong>{dialog.text && <p>{dialog.text}</p>}
    {dialog.value !== undefined && <input autoFocus aria-label={dialog.title} value={value} onFocus={(event) => { const name = event.target.value; event.target.setSelectionRange(name.lastIndexOf('/') + 1, name.lastIndexOf('.') > 0 ? name.lastIndexOf('.') : name.length) }} onChange={(event) => { setValue(event.target.value); setError('') }} />}
    {error && <p className="ds-dialog-error" role="alert">{error}</p>}
    <div><button type="button" onClick={close}>Anuluj</button><button type="submit" className="ds-primary" autoFocus={dialog.value === undefined}>{dialog.action}</button></div>
  </form></div>
}

function SearchEverywhere({ entries, close }) {
  const [text, setText] = useState('')
  const [index, setIndex] = useState(0)
  const found = useMemo(() => { const query = text.toLowerCase().trim(); return entries.filter((entry) => !query || entry.label.toLowerCase().includes(query)).slice(0, 40) }, [entries, text])
  const list = useRef(null)
  useEffect(() => { list.current?.children[index]?.scrollIntoView({ block: 'nearest' }) }, [index])
  const run = (entry) => { if (entry) { close(); entry.run() } }
  return <div className="ds-modal ds-search" role="presentation" onPointerDown={(event) => { if (event.target === event.currentTarget) close() }}><div role="dialog" aria-modal="true" aria-label="Szukaj wszędzie">
    <label><Icon name="search" /><input autoFocus aria-label="Szukaj plików, klas, funkcji i akcji" placeholder="Pliki, klasy, funkcje i akcje" value={text} onChange={(event) => { setText(event.target.value); setIndex(0) }} onKeyDown={(event) => {
      if (event.key === 'Escape') close()
      else if (event.key === 'Enter') { event.preventDefault(); run(found[index]) }
      else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); setIndex((current) => Math.max(0, Math.min(found.length - 1, current + (event.key === 'ArrowDown' ? 1 : -1)))) }
    }} /></label>
    <div className="ds-search-list ds-scroll" ref={list}>{found.length ? found.map((entry, position) => <button type="button" key={entry.key} className={position === index ? 'ds-search-active' : ''} onPointerMove={() => setIndex(position)} onClick={() => run(entry)}>{entry.icon}<span>{entry.label}</span><small>{entry.detail}</small></button>) : <p className="ds-empty">Nic nie znaleziono.</p>}</div>
  </div></div>
}

export default function DjangoStudio({ track, item, mode, itemIndex, itemList, categoryTitle, code, updateCode, passed, markCompleted, report, inExam = false, autocompleteEnabled = true, syntaxEnabled = true }) {
  // Kurs Python to to samo środowisko bez serwera, przeglądarki i bazy danych.
  const plain = item.kind === 'python'
  const projectName = plain ? 'projekt' : 'mysite'
  const PROMPT = `(.venv) PS C:\\${projectName}> `
  const starter = useMemo(() => starterFiles(item), [item])
  const source = clean(code)
  const [changes, setChanges] = useState(() => loadChanges(item.id))
  const [layout, setLayoutState] = useState(() => { const saved = { ...DEFAULT_LAYOUT, ...readSetting(LAYOUT_KEY, {}) }; return { ...saved, ...(plain ? { top: 'task', side: null, bottom: 'run' } : item.panel === 'database' ? { side: 'database' } : item.panel === 'console' ? { bottom: 'console', side: null } : !item.open ? { side: null } : item.open && saved.side === 'database' ? { side: 'browser' } : {}) } })
  const [tabs, setTabs] = useState([item.main])
  const [active, setActive] = useState(item.main)
  const [python, setPython] = useState({ status: 'loading', message: 'Uruchamianie Pythona…' })
  const [busy, setBusy] = useState(null)
  const [server, setServer] = useState('stopped')
  const [outputs, setOutputs] = useState({ terminal: [], run: plain ? [{ stream: 'dim', text: `Naciśnij ▶ (Shift+F10), aby uruchomić program.${mode === 'tasks' ? ' Ctrl+Enter sprawdza zadanie.' : ''}\n` }] : [], console: [{ stream: 'dim', text: plain ? 'Python 3.14. Wpisz na przykład: 2 ** 10\n' : 'Python 3.14 z projektem Django. Wpisz na przykład: from django.contrib.auth.models import User\n' }] })
  const [question, setQuestion] = useState(null)
  const [histories, setHistories] = useState({ terminal: [], console: [] })
  const [consoleMore, setConsoleMore] = useState(false)
  const [problems, setProblems] = useState([])
  const [tables, setTables] = useState([])
  const [view, setView] = useState(null)
  const [address, setAddress] = useState(item.open || '/')
  const [visits, setVisits] = useState({ list: [], index: -1 })
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState(null)
  const [solution, setSolution] = useState(false)
  const [config, setConfig] = useState(() => item.run || 'server')
  const [popup, setPopup] = useState(null)
  const [dialog, setDialog] = useState(null)
  const [searching, setSearching] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [caret, setCaret] = useState({ line: 1, column: 1, selected: 0 })
  const [editorApi, setEditorApi] = useState(null)
  const [editorReady, setEditorReady] = useState(false)
  const [editorError, setEditorError] = useState('')
  const [focusConsole, setFocusConsole] = useState({ terminal: 0, console: 0 })

  const shell = useRef(null)
  const resultsRef = useRef(null)
  const host = useRef(null)
  const editor = useRef(null)
  const frame = useRef(null)
  const viewStates = useRef(new Map())
  const applying = useRef(false)
  const alive = useRef(true)
  const opening = useRef(0)
  const written = useRef({}) // stan plików znany Pythonowi
  const seen = useRef({}) // stan plików, dla którego wykonano już inspekcje i przeładowanie serwera
  const databaseBytes = useRef(null)
  const answerRef = useRef(null)
  const staleModule = useRef(null)
  const serverRef = useRef({ status: 'stopped', channel: 'run' })
  const pageRef = useRef({ url: `${HOST}${item.open || '/'}`, scroll: 0, id: 0 })
  const latest = useRef({})
  const timers = useRef({})
  const reveal = useRef(null)
  const siteRef = useRef(null)

  const files = useMemo(() => {
    const merged = { ...starter, ...changes, [item.main]: source }
    for (const path of Object.keys(merged)) if (merged[path] === null) delete merged[path]
    return merged
  }, [starter, changes, source, item.main])
  const changed = useMemo(() => new Set(Object.keys(files).filter((path) => files[path] !== starter[path])), [files, starter])
  // files i changes w `latest` są źródłem prawdy: zmienia je od razu setFile, a stan Reacta służy tylko do wyświetlania.
  // Dzięki temu szybkie pisanie nie jest nadpisywane starszą treścią z poprzedniego renderowania.
  if (!latest.current.files) Object.assign(latest.current, { files, changes })
  Object.assign(latest.current, { active, updateCode, layout, config, busy, python })
  const setLayout = useCallback((change) => setLayoutState((current) => { const next = { ...current, ...(typeof change === 'function' ? change(current) : change) }; writeSetting(LAYOUT_KEY, next); return next }), [])
  // Wydruk programu i komunikaty środowiska idą przez jedną kolejkę, żeby zachować kolejność.
  const pendingOutput = useRef({ list: [], timer: 0 })
  const print = useCallback((channel, text, stream = 'stdout') => {
    const pending = pendingOutput.current
    pending.list.push({ channel, stream, text })
    pending.timer ||= setTimeout(() => {
      pending.timer = 0
      const batch = pending.list.splice(0)
      setOutputs((current) => { const next = { ...current }; for (const entry of batch) next[entry.channel] = [...(next[entry.channel] || []), { stream: entry.stream, text: entry.text }]; for (const name of Object.keys(next)) next[name] = next[name].slice(-3000); return next })
    }, 16)
  }, [])
  const clearOutput = useCallback((channel) => {
    pendingOutput.current.list = pendingOutput.current.list.filter((entry) => entry.channel !== channel)
    setOutputs((current) => ({ ...current, [channel]: [] }))
  }, [])
  const problemCount = { error: problems.filter((entry) => entry.severity === 'error').length, warning: problems.filter((entry) => entry.severity === 'warning').length, weak: problems.filter((entry) => entry.severity === 'weak').length }

  // --- pliki ---
  const setFile = useCallback((path, content) => {
    if (path === item.main) { latest.current.updateCode(content ?? ''); latest.current.files = { ...latest.current.files, [path]: content ?? '' }; return }
    const next = { ...latest.current.changes }
    if (content === (starter[path] ?? null)) delete next[path]
    else next[path] = content
    latest.current.changes = next
    const merged = { ...latest.current.files, [path]: content }
    if (content === null) delete merged[path]
    latest.current.files = merged
    if (!saveChanges(item.id, next)) print('run', 'Nie udało się zapisać plików w przeglądarce. Pobierz projekt jako ZIP.\n', 'stderr')
    setChanges(next)
  }, [item, starter, print])
  const openFile = useCallback((path, line, column = 1) => {
    if (latest.current.files[path] === undefined) return
    setTabs((current) => current.includes(path) ? current : [...current, path])
    if (line) reveal.current = { path, line, column }
    setActive(path)
    if (line && path === latest.current.active) { editor.current?.setPosition({ lineNumber: line, column }); editor.current?.revealLineInCenterIfOutsideViewport(line); editor.current?.focus(); reveal.current = null }
  }, [])
  const closeTab = (path) => {
    const next = tabs.filter((entry) => entry !== path)
    setTabs(next)
    if (active === path) setActive(next[Math.min(tabs.indexOf(path), next.length - 1)] || '')
  }

  // Wysyła do Pythona pliki zmienione od ostatniego razu. 
  const flush = useCallback(async () => {
    const now = latest.current.files
    const delta = {}
    for (const path of Object.keys(now)) if (now[path] !== written.current[path]) delta[path] = now[path]
    for (const path of Object.keys(written.current)) if (now[path] === undefined) delta[path] = null
    if (!Object.keys(delta).length) return
    written.current = { ...now }
    await call('write', [delta])
  }, [])

  const persist = useCallback(() => {
    if (plain) return
    clearTimeout(timers.current.database)
    timers.current.database = setTimeout(async () => {
      timers.current.database = 0
      try {
        const bytes = await call('database')
        if (!alive.current) return
        databaseBytes.current = bytes
        await saveDatabase(item.id, bytes)
        const list = await call('tables')
        if (alive.current) setTables(list)
      } catch { /* Python mógł zostać zatrzymany. */ }
    }, 350)
  }, [item.id, plain])

  const inspect = useCallback(async (paths) => {
    const found = {}
    for (const path of paths) { const text = latest.current.files[path]; if (text !== undefined) { try { found[path] = (await call('lint', [path, text])).map((entry) => ({ ...entry, path })) } catch { return } } }
    if (alive.current) setProblems((current) => [...current.filter((entry) => !(entry.path in found) && latest.current.files[entry.path] !== undefined), ...Object.values(found).flat()].sort((a, b) => a.path.localeCompare(b.path) || a.line - b.line))
  }, [])
  const refreshInfo = useCallback(async () => {
    try {
      const info = await call('info')
      const { studio } = await import('./studio/monacoSetup.js')
      const all = Object.entries(latest.current.files).filter(([path]) => path.endsWith('.py')).map(([, text]) => text).join('\n')
      info.fields = [...new Set([...all.matchAll(/^\s+(\w+)\s*=\s*models\./gm), ...all.matchAll(/"(\w+)"\s*:/g)].map((match) => match[1]))]
      info.context = [...new Set([...all.matchAll(/\{\s*"(\w+)"\s*:/g), ...all.matchAll(/context_object_name\s*=\s*"(\w+)"/g)].map((match) => match[1]))]
      studio.info = info
    } catch { /* Podpowiedzi użyją poprzednich danych. */ }
  }, [])

  // --- uruchomienie Pythona i otwarcie projektu ---
  const openProject = useCallback(async () => {
    const token = ++opening.current
    const current = () => alive.current && token === opening.current
    setPython({ status: 'loading', message: 'Uruchamianie Pythona…' })
    try {
      await startPython()
      if (!current()) return
      setPython({ status: 'loading', message: 'Otwieranie projektu…' })
      databaseBytes.current ||= await loadDatabase(item.id)
      if (!current()) return
      const seed = starterSeed(item)
      if (!databaseBytes.current && seed) {
        // Baza z przykładowymi danymi powstaje raz dla każdego rodzaju projektu.
        const key = `starter-${SEED_VERSION}-${item.kind || 'plain'}`
        let bytes = await loadDatabase(key)
        if (!current()) return
        if (!bytes) {
          await call('open', [starter])
          if (!current()) return
          const prepared = await call('prepare', [seed])
          if (prepared.code) throw new Error(prepared.log || 'Nie udało się przygotować bazy danych.')
          if (!current()) return
          bytes = await call('database')
          await saveDatabase(key, bytes)
        }
        databaseBytes.current = bytes
        await saveDatabase(item.id, bytes)
      }
      if (!current()) return
      const now = { ...latest.current.files }
      await call('open', [now, databaseBytes.current, plain])
      if (!current()) return
      written.current = now
      seen.current = now
      const list = await call('tables')
      if (!current()) return
      setTables(list)
      await refreshInfo()
      if (!current()) return
      const { studio } = await import('./studio/monacoSetup.js')
      studio.ready = true
      setPython({ status: 'ready', message: '' })
      inspect(Object.keys(now).filter((path) => /\.(py|html)$/.test(path)))
    } catch (error) {
      if (current() && !(error instanceof Interrupted)) setPython({ status: 'failed', message: FAILURES[error.message] || error.message })
    }
  }, [item, starter, plain, inspect, refreshInfo])

  useEffect(() => {
    alive.current = true
    onOutput(({ stream, text, channel }) => print(channel, text, stream))
    openProject()
    return () => {
      // Niezapisana jeszcze baza: odczyt trafia do kolejki przed otwarciem następnego projektu.
      if (timers.current.database) call('database').then((bytes) => bytes && saveDatabase(item.id, bytes), () => {})
      alive.current = false; opening.current += 1; clearTimeout(pendingOutput.current.timer); pendingOutput.current.timer = 0; Object.values(timers.current).forEach(clearTimeout); answerRef.current?.(null); if (latest.current.busy) stopPython()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps -- komponent jest tworzony od nowa dla każdego zadania (key).

  // --- przeglądarka ---
  if (!siteRef.current) siteRef.current = new DjangoSite(async (method, path, headers, body) => {
    const answer = await call('request', [method, path, headers, body], serverRef.current.channel)
    if (!path.startsWith('/static/')) persist()
    return answer
  })
  const load = useCallback(async (target, { method = 'GET', contentType, body, history = 'push', scroll = 0 } = {}) => {
    const url = new URL(target, pageRef.current.url)
    if (url.origin !== HOST) { window.open(url.href, '_blank', 'noopener'); return }
    const id = ++pageRef.current.id
    setLoading(true)
    try {
      await flush()
      const site = siteRef.current
      const response = await site.follow(method, url.href, { contentType, body, referer: history === 'push' ? pageRef.current.url : undefined })
      if (!alive.current || id !== pageRef.current.id) return
      if (response.external) { window.open(response.external, '_blank', 'noopener'); return }
      const page = response.status ? await site.page(response, id, scroll) : { title: 'Błąd', error: response.error }
      if (!alive.current || id !== pageRef.current.id) return
      const shown = new URL(response.url)
      const text = `${shown.pathname}${shown.search}${shown.hash}`
      pageRef.current.url = response.url
      pageRef.current.scroll = scroll
      setView({ ...page, status: response.status })
      setAddress(text)
      if (history === 'push') setVisits((current) => current.list[current.index] === text ? current : { list: [...current.list.slice(0, current.index + 1), text].slice(-60), index: Math.min(current.index + 1, 59) })
    } catch (error) {
      if (alive.current && !(error instanceof Interrupted)) setView({ title: 'Błąd', error: error.message })
    } finally { if (alive.current && id === pageRef.current.id) setLoading(false) }
  }, [flush])
  const reload = useCallback(() => load(pageRef.current.url, { history: 'none', scroll: pageRef.current.scroll }), [load])
  const travel = (step) => { const index = visits.index + step; if (visits.list[index] === undefined) return; setVisits({ ...visits, index }); load(visits.list[index], { history: 'none' }) }
  const browse = useCallback((target) => { setLayout({ side: 'browser' }); if (serverRef.current.status === 'running') load(target); else { pageRef.current.url = new URL(target, HOST).href; setAddress(new URL(target, HOST).pathname) } }, [load, setLayout])

  useEffect(() => {
    const receive = async ({ source: from, data }) => {
      if (!frame.current || from !== frame.current.contentWindow || data?.django !== pageRef.current.id) return
      if (data.type === 'navigate') load(data.url, { method: data.method, contentType: data.contentType, body: data.body })
      else if (data.type === 'reload') reload()
      else if (data.type === 'scroll') pageRef.current.scroll = data.top
      else if (data.type === 'cookie') siteRef.current.setCookie(data.value)
      else if (data.type === 'fetch') {
        const response = await siteRef.current.follow(data.method, data.url, { headers: data.headers, body: data.body, referer: pageRef.current.url }).catch(() => ({ status: 0 }))
        from.postMessage(response.status ? { reply: data.request, status: response.status, headers: response.headers.filter(([name]) => !/^(set-cookie|content-length)$/i.test(name)), body: response.bytes, url: response.url } : { reply: data.request, status: 0 }, '*')
      }
    }
    window.addEventListener('message', receive)
    return () => window.removeEventListener('message', receive)
  }, [load, reload])

  // --- serwer ---
  const setServerStatus = useCallback((status, channel) => { serverRef.current = { status, channel: channel || serverRef.current.channel }; setServer(status) }, [])
  const startServer = useCallback(async (channel = 'run') => {
    setServerStatus('starting', channel)
    setLayout({ side: 'browser' })
    siteRef.current.assets.clear()
    try {
      await flush()
      const started = await call('startServer', [], channel)
      if (!alive.current || serverRef.current.status !== 'starting') return
      setServerStatus(started.ok ? 'running' : 'error')
      if (started.ok) load(pageRef.current.url)
    } catch (error) { if (alive.current && !(error instanceof Interrupted)) { setServerStatus('stopped'); print(channel, `${error.message}\n`, 'stderr') } }
  }, [flush, load, print, setLayout, setServerStatus])
  const stopServer = useCallback((text = '') => {
    if (serverRef.current.status === 'stopped') return
    print(serverRef.current.channel, `${text}\n${serverRef.current.channel === 'run' ? 'Process finished with exit code 0\n' : ''}`, 'dim')
    setServerStatus('stopped')
    setView(null)
  }, [print, setServerStatus])

  // Zmiana plików: zapis w Pythonie, inspekcje, a przy działającym serwerze przeładowanie i odświeżenie strony.
  useEffect(() => {
    if (python.status !== 'ready') return undefined
    const timer = setTimeout(async () => {
      try {
        await flush()
        if (!alive.current) return
        const now = latest.current.files
        const paths = [...new Set([...Object.keys(now), ...Object.keys(seen.current)])].filter((path) => now[path] !== seen.current[path])
        if (!paths.length) return
        seen.current = now
        inspect(paths.filter((path) => /\.(py|html)$/.test(path)))
        siteRef.current.assets.clear()
        clearTimeout(timers.current.reload)
        if (paths.some((path) => path.endsWith('.py'))) staleModule.current ||= paths.find((path) => path.endsWith('.py'))
        const react = async () => {
          if (!alive.current) return
          if (latest.current.busy) { timers.current.reload = setTimeout(react, 400); return }
          const changedModule = staleModule.current
          staleModule.current = null
          const { status, channel } = serverRef.current
          if (status !== 'running' && status !== 'error') { if (changedModule) refreshInfo(); return }
          if (changedModule) {
            print(channel, `C:\\mysite\\${changedModule.replace(/\//g, '\\')} changed, reloading.\n`)
            const started = await call('startServer', [], channel).catch(() => null)
            if (!started || !alive.current || serverRef.current.status === 'stopped') return
            setServerStatus(started.ok ? 'running' : 'error')
            if (!started.ok) return
            refreshInfo()
          }
          if (latest.current.layout.refresh) reload()
        }
        timers.current.reload = setTimeout(react, reloadDelay(paths))
      } catch { /* Python został zatrzymany. */ }
    }, 400)
    return () => clearTimeout(timer)
  }, [files, python.status, flush, inspect, refreshInfo, reload, print, setServerStatus])

  // --- polecenia ---
  // Po poleceniu na dysku mogły powstać nowe pliki (np. migracje).
  const synchronize = useCallback(async () => {
    const disk = await call('snapshot')
    if (!alive.current) return
    const known = written.current
    for (const path of Object.keys(disk)) if (disk[path] !== known[path]) setFile(path, disk[path])
    for (const path of Object.keys(known)) if (disk[path] === undefined && path !== item.main) setFile(path, null)
    written.current = { ...disk, ...(disk[item.main] === undefined ? { [item.main]: undefined } : {}) }
    persist()
  }, [item.main, persist, setFile])
  const recover = useCallback(async () => { written.current = {}; setServerStatus('stopped'); setView(null); await openProject() }, [openProject, setServerStatus])
  const execute = useCallback(async (argv, channel) => {
    if (latest.current.busy) return { code: 1 }
    setBusy({ channel })
    latest.current.busy = { channel }
    const answers = []
    let skip = 0
    try {
      await flush()
      for (;;) {
        const result = await call('run', [argv, answers, skip], channel)
        if (!result.input) { await synchronize(); return result }
        const reply = await new Promise((resolve) => { answerRef.current = resolve; setQuestion({ ...result.input, channel }) })
        setQuestion(null)
        if (reply === null) { if (alive.current) print(channel, '^C\n'); return { code: 130 } }
        answers.push(reply)
        skip = result.input.skip
      }
    } catch (error) {
      if (alive.current && !(error instanceof Interrupted)) print(channel, `${error.message}\n`, 'stderr')
      return { code: 1 }
    } finally { latest.current.busy = null; if (alive.current) { setBusy(null); refreshInfo() } }
  }, [flush, print, refreshInfo, synchronize])
  const interrupt = useCallback(async () => {
    if (answerRef.current) { answerRef.current(null); answerRef.current = null; return }
    // Trwającego kodu nie da się zatrzymać grzecznie, więc uruchamiamy Pythona od nowa.
    const channel = latest.current.busy?.channel || serverRef.current.channel
    stopPython()
    latest.current.busy = null
    setBusy(null)
    setLoading(false)
    print(channel, '^C\nPrzerwano działanie programu. Python uruchamia się ponownie.\n', 'stderr')
    await recover()
  }, [print, recover])

  const showBottom = useCallback((name) => { setLayout({ bottom: name }); if (name === 'terminal' || name === 'console') setFocusConsole((current) => ({ ...current, [name]: current[name] + 1 })) }, [setLayout])
  const terminal = async (line) => {
    print('terminal', `${PROMPT}${line}\n`, 'command')
    if (!line.trim()) return
    setHistories((current) => ({ ...current, terminal: [...current.terminal.filter((entry) => entry !== line), line].slice(-100) }))
    for (const part of line.split(/\s*(?:&&|;)\s*(?=(?:[^"]*"[^"]*")*[^"]*$)/)) if (await terminalCommand(part)) return
  }
  // Zwraca prawdę, gdy polecenie się nie powiodło i następne po && mają zostać pominięte.
  const terminalCommand = async (line) => {
    const [command = '', ...rest] = splitArguments(line)
    const out = (text, stream) => print('terminal', `${text}\n`, stream)
    const locate = (name = '') => name.replace(/\\/g, '/').replace(/^(\.\/|C:\/(?:mysite|projekt)\/?|\/(?:mysite|projekt)\/?)/i, '').replace(/^\.$/, '').replace(/\/$/, '')
    const now = latest.current.files
    const name = command.toLowerCase().replace(/\.exe$/, '')
    if (name === '') return false
    if (['python', 'python3', 'py', 'django-admin'].includes(name)) {
      const argv = name === 'django-admin' ? ['-m', 'django', ...rest] : rest
      if (/^(-V|--version)$/.test(argv[0])) { out('Python 3.14'); return false }
      if (!argv.length || (/manage\.py$/.test(argv[0]) && argv[1] === 'shell' && argv.length === 2)) { showBottom('console'); return false }
      argv[0] = argv[0].startsWith('-') ? argv[0] : locate(argv[0])
      if (plain && /^manage\.py$/.test(argv[0] || '')) { out('To zwykły projekt Pythona, bez Django. Wpisz: python zadanie.py'.replace('zadanie.py', item.main), 'stderr'); return true }
      if (argv[0] === 'manage.py' && argv[1] === 'runserver') { if (serverRef.current.status !== 'stopped') { out('Error: That port is already in use.', 'stderr'); return true } await startServer('terminal'); return false }
      if (argv[0] === 'manage.py' && argv[1] === 'dbshell') { out('Zapytania SQL wykonasz w oknie „Baza danych”.'); setLayout({ side: 'database' }); return false }
      if (argv[0] === '-m' && argv[1] === 'pip') return terminalCommand(`pip ${argv.slice(2).join(' ')}`)
      return Boolean((await execute(argv, 'terminal')).code)
    }
    if (name === 'pip' || name === 'pip3') { if (['list', 'freeze'].includes(rest[0])) out(rest[0] === 'list' ? 'Package   Version\n--------- -------\nasgiref   3.x\nDjango    5.2.20\nsqlparse  0.5\ntzdata    2026' : 'Django==5.2.20'); else out('W tym środowisku nie można instalować pakietów. Django i jego zależności są już gotowe.', 'stderr'); return rest[0] === 'install' }
    if (name === 'clear' || name === 'cls') { clearOutput('terminal'); return false }
    if (name === 'ls' || name === 'dir') {
      const folder = locate(rest.find((entry) => !entry.startsWith('-')))
      const inside = Object.keys(now).filter((path) => !folder || path.startsWith(`${folder}/`)).map((path) => path.slice(folder ? folder.length + 1 : 0))
      if (!inside.length) { out(`Nie ma takiego katalogu: ${folder}`, 'stderr'); return true }
      out([...new Set([...inside.map((path) => path.includes('/') ? `${path.split('/')[0]}/` : path), ...(!folder && databaseBytes.current ? ['db.sqlite3'] : [])])].sort().join('\n')); return false
    }
    if (['cat', 'type', 'more'].includes(name)) { const path = locate(rest[0]); if (now[path] === undefined) { out(`Nie ma takiego pliku: ${rest[0] || ''}`, 'stderr'); return true } out(now[path].replace(/\n$/, '')); return false }
    if (name === 'pwd') { out(`C:\\${projectName}`); return false }
    if (name === 'cd') { out(locate(rest[0]) ? `Terminal działa zawsze w katalogu projektu: C:\\${projectName}. Podawaj ścieżki od tego miejsca.` : `C:\\${projectName}`); return false }
    if (name === 'echo') { out(rest.join(' ')); return false }
    if (name === 'touch' || name === 'ni') { const path = locate(rest[0]); if (!path || now[path] !== undefined) return false; setFile(path, ''); openFile(path); return false }
    if (['rm', 'del', 'erase'].includes(name)) {
      const path = locate(rest.filter((entry) => !entry.startsWith('-'))[0])
      if (path === 'db.sqlite3') { databaseBytes.current = null; await saveDatabase(item.id, null); await flush(); await call('open', [latest.current.files, null]); setTables([]); return false }
      if (now[path] === undefined) { out(`Nie ma takiego pliku: ${path}`, 'stderr'); return true }
      if (path === item.main) { out('Tego pliku nie można usunąć, bo zapisujemy w nim rozwiązanie.', 'stderr'); return true }
      removeFile(path); return false
    }
    if (name === 'exit') { setLayout({ bottom: null }); return false }
    if (name === 'help') { out('Dostępne polecenia: python, django-admin, pip list, ls, cat, touch, rm, echo, clear.\nPrzykłady: ' + (plain ? `python ${item.main}, python -m unittest ${item.main}` : 'python manage.py migrate, python manage.py test, python manage.py runserver')); return false }
    out(`${command} : The term '${command}' is not recognized as the name of a cmdlet, function, script file, or operable program.`, 'stderr')
    return true
  }
  const completeTerminal = (value) => {
    const words = value.split(' ')
    const last = words.at(-1)
    const options = words.length === 1 ? ['python', ...(plain ? [`python ${item.main}`] : ['python manage.py ', 'django-admin']), 'clear', 'ls', 'cat', 'pip list'] : /manage\.py$/.test(words.at(-2)) ? ['runserver', 'migrate', 'makemigrations', 'test', 'shell', 'createsuperuser', 'check', 'showmigrations', 'sqlmigrate', 'changepassword', 'dumpdata', 'loaddata', 'flush', 'startapp', 'inspectdb', 'diffsettings', 'collectstatic'] : Object.keys(files)
    const found = options.filter((entry) => entry.startsWith(last))
    if (!found.length) return value
    let shared = found[0]
    for (const entry of found) while (!entry.startsWith(shared)) shared = shared.slice(0, -1)
    return [...words.slice(0, -1), found.length === 1 && !shared.endsWith(' ') ? `${shared} ` : shared].join(' ')
  }
  const pushConsole = async (line) => {
    print('console', `${consoleMore ? '... ' : '>>> '}${line}\n`, 'command')
    if (line.trim()) setHistories((current) => ({ ...current, console: [...current.console, line].slice(-200) }))
    if (/^\s*(exit|quit)\(\)\s*$/.test(line)) { setLayout({ bottom: null }); return }
    setBusy({ channel: 'console' })
    latest.current.busy = { channel: 'console' }
    try { await flush(); const result = await call('console', [line], 'console'); if (alive.current) setConsoleMore(result.more); persist() }
    catch { /* Przerwane przez użytkownika. */ }
    finally { latest.current.busy = null; if (alive.current) setBusy(null) }
  }

  const run = useCallback(async (which = latest.current.config) => {
    if (latest.current.python.status !== 'ready' || latest.current.busy) return
    setLayout({ bottom: 'run' })
    if (which === 'server') {
      if (serverRef.current.status !== 'stopped') stopServer()
      clearOutput('run')
      print('run', 'C:\\mysite\\.venv\\Scripts\\python.exe C:\\mysite\\manage.py runserver 8000\n', 'dim')
      startServer('run')
      return
    }
    const path = latest.current.active
    if (which === 'file' && !path.endsWith('.py')) { print('run', 'Otwórz plik .py, aby go uruchomić.\n', 'stderr'); return }
    const argv = which === 'tests' ? ['manage.py', 'test'] : [path]
    if (serverRef.current.channel !== 'run' || serverRef.current.status === 'stopped') clearOutput('run')
    print('run', `C:\\${projectName}\\.venv\\Scripts\\python.exe C:\\${projectName}\\${argv.join(' ').replace(/\//g, '\\')}\n`, 'dim')
    const result = await execute(argv, 'run')
    if (alive.current) print('run', `\nProcess finished with exit code ${result.code}\n`, 'dim')
  }, [clearOutput, execute, print, setLayout, startServer, stopServer])
  const stop = useCallback(() => { if (latest.current.busy || loading) interrupt(); else stopServer('Serwer zatrzymany.') }, [interrupt, loading, stopServer])
  const manage = useCallback((...argv) => { showBottom('terminal'); print('terminal', `${PROMPT}python manage.py ${argv.join(' ')}\n`, 'command'); return execute(['manage.py', ...argv], 'terminal') }, [execute, print, showBottom])

  // --- sprawdzanie zadania ---
  const check = useCallback(async () => {
    if (latest.current.python.status !== 'ready' || latest.current.busy) return
    setLayout({ top: 'task' })
    setBusy({ channel: 'check' })
    latest.current.busy = { channel: 'check' }
    setResults({ pending: true })
    try {
      await flush()
      const outcome = await call('check', [item.tests], 'run')
      if (!alive.current) return
      setResults(outcome)
      report?.(item.id, outcome.error ? [] : outcome.results)
      if (!outcome.error && outcome.results.length && outcome.results.every((entry) => entry.ok)) markCompleted?.(item.id)
    } catch (error) { if (alive.current) setResults(error instanceof Interrupted ? null : { error: error.message, results: [] }) }
    finally { latest.current.busy = null; if (alive.current) setBusy(null) }
  }, [flush, item, markCompleted, report, setLayout])
  useEffect(() => { setResults((current) => current && !current.pending ? { ...current, stale: true } : current) }, [files])

  useEffect(() => { if (results && !results.pending && !results.stale) resultsRef.current?.scrollIntoView({ block: 'nearest' }) }, [results])

  const resetProject = () => setDialog({
    title: 'Przywrócić projekt?', text: 'Wszystkie pliki i baza danych tego zadania wrócą do stanu początkowego.', action: 'Przywróć',
    accept: () => {
      (async () => {
        setServerStatus('stopped'); setView(null); setResults(null); setSolution(false)
        siteRef.current.cookies.clear()
        saveChanges(item.id, {}); setChanges({}); latest.current.changes = {}
        latest.current.updateCode(item.code); latest.current.files = { ...starter }
        databaseBytes.current = null
        await saveDatabase(item.id, null)
        setTabs([item.main]); setActive(item.main)
        await openProject()
      })()
    },
  })
  const insertSolution = () => setDialog({
    title: 'Wstawić rozwiązanie?', text: `Zastąpi to pliki: ${Object.keys(item.solution).join(', ')}.`, action: 'Wstaw',
    accept: () => { for (const [path, content] of Object.entries(item.solution)) setFile(path, content); setSolution(false); openFile(item.main) },
  })

  // --- operacje na plikach ---
  const validName = (path) => !/^[\w.-]+(\/[\w.-]+)*$/.test(path) ? 'Użyj liter bez polskich znaków, cyfr, „_”, „-”, „.” i „/”.' : !/\.(py|html|css|js|json|txt|md|csv|svg|sql)$/.test(path) ? 'Dodaj rozszerzenie, np. .py, .html lub .css.' : ''
  const createFile = (folder = plain ? '' : 'biblioteka') => setDialog({ title: 'Nowy plik', text: 'Ścieżka od katalogu projektu. Brakujące katalogi powstaną same.', value: `${folder ? `${folder}/` : ''}nowy.py`, action: 'Utwórz', accept: (path) => { const error = validName(path) || (files[path] !== undefined ? 'Taki plik już istnieje.' : ''); if (error) return error; setFile(path, path.endsWith('.html') ? '<!DOCTYPE html>\n<html lang="pl">\n<head>\n    <meta charset="utf-8">\n    <title>Biblioteka</title>\n</head>\n<body>\n    \n</body>\n</html>\n' : ''); openFile(path); return '' } })
  const renameFile = (path) => setDialog({ title: 'Zmień nazwę', text: 'Importy i nazwy szablonów popraw samodzielnie.', value: path, action: 'Zmień', accept: (next) => { if (next === path) return ''; const error = validName(next) || (files[next] !== undefined ? 'Taki plik już istnieje.' : ''); if (error) return error; const text = files[path]; setFile(next, text); setFile(path, null); setTabs((current) => current.map((entry) => entry === path ? next : entry)); if (active === path) setActive(next); return '' } })
  const removeFile = (path) => { setFile(path, null); setTabs((current) => { const next = current.filter((entry) => entry !== path); if (latest.current.active === path) setActive(next[0] || ''); return next }) }
  const treeMenu = (event, { file, folder }) => {
    event.preventDefault()
    const main = file === item.main
    setPopup({ name: 'context', x: Math.min(event.clientX, window.innerWidth - 230), y: Math.min(event.clientY, window.innerHeight - 190), entries: file ? [
      ...(file.endsWith('.py') ? [{ label: `Uruchom „${file.split('/').at(-1)}”`, run: () => { openFile(file); latest.current.active = file; run('file') } }, '-'] : []),
      { label: 'Nowy plik…', run: () => createFile(file.split('/').slice(0, -1).join('/')) },
      { label: 'Zmień nazwę…', disabled: main, run: () => renameFile(file) },
      { label: 'Usuń', disabled: main, run: () => setDialog({ title: `Usunąć plik ${file}?`, action: 'Usuń', accept: () => { removeFile(file) } }) },
      '-', { label: 'Kopiuj ścieżkę', run: () => navigator.clipboard?.writeText(file).catch(() => {}) },
    ] : [{ label: 'Nowy plik…', run: () => createFile(folder) }] })
  }

  // --- edytor Monaco ---
  useEffect(() => { import('./studio/monacoSetup.js').then((api) => { if (alive.current) setEditorApi(api) }, (error) => setEditorError(error.message)) }, [])
  useEffect(() => {
    if (!editorApi || !host.current) return undefined
    const { monaco } = editorApi
    const theme = () => monaco.editor.setTheme(`django-${{ light: 'light', oled: 'oled' }[document.documentElement.dataset.theme] || 'dark'}`)
    theme()
    const observer = new MutationObserver(theme)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    const instance = monaco.editor.create(host.current, {
      model: null, automaticLayout: true, fontFamily: '"JetBrains Mono", "Cascadia Code", Consolas, monospace', fontSize: 13, lineHeight: 21, fontLigatures: false, minimap: { enabled: false }, scrollBeyondLastLine: false, tabSize: 4, insertSpaces: true, detectIndentation: false, rulers: [], renderLineHighlight: 'all', smoothScrolling: true, lightbulb: { enabled: 'on' }, fixedOverflowWidgets: true, padding: { top: 6 }, guides: { indentation: true, bracketPairs: false }, bracketPairColorization: { enabled: false }, suggest: { showWords: false }, glyphMargin: false, lineNumbersMinChars: 4, stickyScroll: { enabled: false }, unicodeHighlight: { nonBasicASCII: false, ambiguousCharacters: false, invisibleCharacters: false }, ariaLabel: 'Edytor kodu Django',
    })
    editor.current = instance
    const { KeyMod: M, KeyCode: C } = monaco
    const action = (keys, id) => instance.addCommand(keys, () => instance.getAction(id)?.run())
    action(M.CtrlCmd | C.KeyD, 'editor.action.copyLinesDownAction')
    action(M.CtrlCmd | C.KeyY, 'editor.action.deleteLines')
    action(M.CtrlCmd | C.KeyB, 'editor.action.revealDefinition')
    action(M.CtrlCmd | C.KeyQ, 'editor.action.showHover')
    action(M.CtrlCmd | C.KeyP, 'editor.action.triggerParameterHints')
    action(M.CtrlCmd | M.Alt | C.KeyL, 'editor.action.formatDocument')
    action(M.Alt | C.Enter, 'editor.action.quickFix')
    action(M.Shift | C.F6, 'editor.action.changeAll')
    action(C.F2, 'editor.action.marker.next')
    instance.onDidChangeCursorSelection(({ selection }) => { const model = instance.getModel(); setCaret({ line: selection.positionLineNumber, column: selection.positionColumn, selected: model ? model.getValueLengthInRange(selection) : 0 }) })
    instance.onDidChangeModelContent(() => { if (applying.current) return; const model = instance.getModel(); if (model) setFile(editorApi.pathOf(model), model.getValue()) })
    editorApi.studio.open = (path, line, column) => openFile(path, line, column)
    setEditorReady(true)
    return () => { observer.disconnect(); instance.dispose(); editor.current = null; editorApi.studio.open = null; editorApi.studio.ready = false; monaco.editor.getModels().filter((model) => model.uri.scheme === 'django').forEach((model) => model.dispose()) }
  }, [editorApi, openFile, setFile])
  // Modele odpowiadają plikom projektu; zmiany spoza edytora (np. migracje, przywrócenie) też do nich trafiają.
  useEffect(() => {
    if (!editorReady) return
    const { monaco, uriOf, languageOf } = editorApi
    applying.current = true
    const keep = new Set()
    for (const [path, content] of Object.entries(latest.current.files)) {
      const uri = uriOf(item.id, path)
      keep.add(uri.toString())
      const model = monaco.editor.getModel(uri) || monaco.editor.createModel(content, languageOf(path), uri)
      const language = syntaxEnabled ? languageOf(path) : 'plaintext'
      if (model.getLanguageId() !== language) monaco.editor.setModelLanguage(model, language)
      if (model.getValue() !== content) { model.pushStackElement(); model.pushEditOperations([], [{ range: model.getFullModelRange(), text: content }], () => null); model.pushStackElement() }
    }
    monaco.editor.getModels().filter((model) => model.uri.scheme === 'django' && !keep.has(model.uri.toString())).forEach((model) => model.dispose())
    applying.current = false
  }, [editorReady, editorApi, files, item.id, syntaxEnabled])
  useEffect(() => {
    if (!editorReady) return undefined
    const { monaco, uriOf } = editorApi
    const instance = editor.current
    const model = active ? monaco.editor.getModel(uriOf(item.id, active)) : null
    instance.setModel(model)
    if (viewStates.current.has(active)) instance.restoreViewState(viewStates.current.get(active))
    if (reveal.current?.path === active) { const { line, column } = reveal.current; reveal.current = null; instance.setPosition({ lineNumber: line, column }); instance.revealLineInCenter(line); instance.focus() }
    const position = instance.getPosition()
    if (position) setCaret({ line: position.lineNumber, column: position.column, selected: 0 })
    return () => { if (editor.current) viewStates.current.set(active, editor.current.saveViewState()) }
  }, [editorReady, editorApi, active, item.id])
  useEffect(() => { if (editorReady) editor.current.updateOptions({ quickSuggestions: autocompleteEnabled ? { other: true, comments: false, strings: true } : false, suggestOnTriggerCharacters: autocompleteEnabled, parameterHints: { enabled: autocompleteEnabled } }) }, [editorReady, autocompleteEnabled])
  useEffect(() => {
    if (!editorReady) return
    const { monaco, uriOf } = editorApi
    const levels = { error: monaco.MarkerSeverity.Error, warning: monaco.MarkerSeverity.Warning, weak: monaco.MarkerSeverity.Hint }
    for (const path of Object.keys(files)) {
      const model = monaco.editor.getModel(uriOf(item.id, path))
      if (model) monaco.editor.setModelMarkers(model, 'django', problems.filter((entry) => entry.path === path).map((entry) => ({ severity: levels[entry.severity], message: entry.message, startLineNumber: entry.line, startColumn: entry.column, endLineNumber: entry.endLine, endColumn: entry.endColumn, tags: entry.severity === 'weak' ? [monaco.MarkerTag.Unnecessary] : [] })))
    }
  }, [editorReady, editorApi, problems, files, item.id])

  // --- skróty klawiszowe ---
  const shortcuts = useRef({})
  shortcuts.current = { run, stop, check, showBottom, setLayout, canCheck: () => mode === 'tasks' && ready && !busy }
  useEffect(() => {
    let lastShift = 0
    const down = (event) => {
      const now = shortcuts.current
      const inside = shell.current?.contains(event.target) || event.target === document.body
      if (!inside) return
      if (event.key === 'Shift' && !event.repeat) { if (performance.now() - lastShift < 350) { lastShift = 0; setSearching(true) } else lastShift = performance.now(); return }
      lastShift = 0
      const use = (action) => { event.preventDefault(); event.stopPropagation(); action() }
      if (event.shiftKey && event.key === 'F10') use(() => now.run())
      else if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') { if (now.canCheck()) use(() => now.check()) }
      else if (event.ctrlKey && event.key === 'F2') use(now.stop)
      else if (event.altKey && event.key === 'F12') use(() => now.showBottom('terminal'))
      else if (event.altKey && event.key === '1') use(() => now.setLayout((current) => ({ left: current.left === 'project' ? null : 'project' })))
      else if (event.altKey && event.key === '7') use(() => now.setLayout((current) => ({ left: current.left === 'structure' ? null : 'structure' })))
      else if (event.ctrlKey && event.key?.toLowerCase() === 's') event.preventDefault()
    }
    window.addEventListener('keydown', down, true)
    return () => window.removeEventListener('keydown', down, true)
  }, [])
  const closePopup = useCallback(() => setPopup(null), [])

  const symbols = useMemo(() => files[active] === undefined ? [] : outline(files[active], active), [files, active])
  const trail = trailOf(symbols, files[active] || '', caret.line)
  const activeProblems = problems.filter((entry) => entry.path === active)
  const command = (id) => { editor.current?.focus(); editor.current?.getAction(id)?.run() }
  const ready = python.status === 'ready'
  const running = server !== 'stopped' || Boolean(busy) || loading
  const toggle = (slot, name) => setLayout((current) => ({ [slot]: current[slot] === name ? null : name }))
  const actions = [
    { label: 'Nowy plik…', run: () => createFile() },
    { label: 'Pobierz projekt (ZIP)', run: () => download(`${item.id}.zip`, makeZip(Object.entries(files).map(([path, text]) => [`${projectName}/${path}`, text])), 'application/zip') },
    { label: 'Przywróć projekt…', disabled: Boolean(busy) || python.status === 'loading', run: resetProject }, '-',
    { label: 'Znajdź', keys: 'Ctrl+F', run: () => command('actions.find') },
    { label: 'Zamień', keys: 'Ctrl+H', run: () => command('editor.action.startFindReplaceAction') },
    { label: 'Formatuj kod', keys: 'Ctrl+Alt+L', run: () => command('editor.action.formatDocument') },
    { label: 'Komentarz', keys: 'Ctrl+/', run: () => command('editor.action.commentLine') },
    { label: 'Idź do definicji', keys: 'Ctrl+B', run: () => command('editor.action.revealDefinition') },
    { label: 'Szukaj wszędzie', keys: 'Shift Shift', run: () => setSearching(true) }, '-',
    ...(plain ? [] : [
    { label: 'manage.py makemigrations', disabled: !ready || Boolean(busy), run: () => manage('makemigrations') },
    { label: 'manage.py migrate', disabled: !ready || Boolean(busy), run: () => manage('migrate') },
    { label: 'manage.py createsuperuser', disabled: !ready || Boolean(busy), run: () => manage('createsuperuser') },
    { label: 'manage.py check', disabled: !ready || Boolean(busy), run: () => manage('check') }, '-',
    { label: layout.refresh ? 'Wyłącz odświeżanie strony po zmianie' : 'Włącz odświeżanie strony po zmianie', run: () => setLayout({ refresh: !layout.refresh }) }]),
    { label: 'Domyślny układ okien', run: () => setLayout(plain ? { ...DEFAULT_LAYOUT, side: null, bottom: 'run' } : DEFAULT_LAYOUT) },
    { label: fullscreen ? 'Zamknij pełny ekran' : 'Pełny ekran', run: () => setFullscreen(!fullscreen) },
  ]
  const searchEntries = searching ? [
    ...Object.keys(files).map((path) => ({ key: path, icon: <FileIcon path={path} />, label: path.split('/').at(-1), detail: path, run: () => openFile(path) })),
    ...Object.entries(files).filter(([path]) => path.endsWith('.py') && !path.includes('migrations')).flatMap(([path, text]) => outline(text, path).filter((entry) => 'Cfm'.includes(entry.kind)).map((entry) => ({ key: `${path}:${entry.line}`, icon: <i className={`ds-kind ds-kind-${entry.kind}`}>{entry.kind}</i>, label: entry.short, detail: `${path}:${entry.line}`, run: () => openFile(path, entry.line) }))),
    ...actions.filter((entry) => entry !== '-' && !entry.disabled).map((entry) => ({ key: entry.label, icon: <Icon name="run" />, label: entry.label, detail: entry.keys || 'Akcja', run: entry.run })),
  ] : []

  const stripe = (slot, name, icon, label, extra) => <button type="button" className={layout[slot] === name ? 'ds-stripe-active' : ''} aria-pressed={layout[slot] === name} aria-label={label} title={label} onClick={() => { if ((name === 'terminal' || name === 'console') && layout[slot] !== name) showBottom(name); else toggle(slot, name) }}><Icon name={icon} size={18} />{extra}</button>
  const consoleProps = { openFile, openUrl: browse }

  return <section className={`ds ${fullscreen ? 'ds-fullscreen' : ''}`} ref={shell} aria-label={plain ? 'Środowisko Python' : 'Środowisko Django'} data-python={python.status} data-server={server} data-busy={busy ? 'true' : 'false'}>
    <header className="ds-toolbar">
      <div className="ds-anchor"><button type="button" className="ds-tool" aria-label="Menu główne" title="Menu główne" aria-expanded={popup?.name === 'menu'} onPointerDown={(event) => event.stopPropagation()} onClick={() => setPopup(popup?.name === 'menu' ? null : { name: 'menu' })}><Icon name="menu" /></button>
        {popup?.name === 'menu' && <Popup close={closePopup} label="Menu główne"><MenuItems entries={actions} close={closePopup} /></Popup>}</div>
      <span className="ds-project"><b>{projectName[0].toUpperCase()}</b>{projectName}</span>
      <span className="ds-toolbar-gap" />
      <div className="ds-anchor"><button type="button" className="ds-config" title="Konfiguracja uruchomienia" aria-expanded={popup?.name === 'config'} onPointerDown={(event) => event.stopPropagation()} onClick={() => setPopup(popup?.name === 'config' ? null : { name: 'config' })}><i className={`ds-config-icon ds-config-${config}`}>{config === 'server' ? 'dj' : config === 'tests' ? '✓' : 'Py'}</i>{CONFIGS.find(([id]) => id === config)[1]}<Icon name="down" /></button>
        {popup?.name === 'config' && <Popup close={closePopup} className="ds-popup-right" label="Konfiguracje"><MenuItems close={closePopup} entries={CONFIGS.filter(([id]) => !plain || id === 'file').map(([id, label]) => ({ label, keys: { server: 'runserver', tests: 'test', file: active.split('/').at(-1) }[id], run: () => setConfig(id) }))} /></Popup>}</div>
      <button type="button" className={`ds-tool ds-run ${server === 'running' && config === 'server' ? 'ds-run-on' : ''}`} disabled={!ready || Boolean(busy)} onClick={() => run()} aria-label={server !== 'stopped' && config === 'server' ? 'Uruchom serwer ponownie' : 'Uruchom'} title="Uruchom (Shift+F10)"><Icon name={server !== 'stopped' && config === 'server' ? 'refresh' : 'run'} /></button>
      <button type="button" className="ds-tool ds-stop" disabled={!running} onClick={stop} aria-label="Zatrzymaj" title="Zatrzymaj (Ctrl+F2)"><Icon name="stop" /></button>
      <span className="ds-toolbar-line" />
      <button type="button" className="ds-tool" onClick={() => setSearching(true)} aria-label="Szukaj wszędzie" title="Szukaj wszędzie (Shift Shift)"><Icon name="search" /></button>
      <button type="button" className="ds-tool" onClick={() => setFullscreen(!fullscreen)} aria-label={fullscreen ? 'Zamknij pełny ekran' : 'Pełny ekran'} title={fullscreen ? 'Zamknij pełny ekran' : 'Pełny ekran'}><Icon name="expand" /></button>
    </header>

    <div className="ds-main">
      <nav className="ds-stripe" aria-label="Okna narzędzi po lewej">
        {stripe('left', 'project', 'folder', 'Projekt (Alt+1)')}{stripe('left', 'structure', 'structure', 'Struktura (Alt+7)')}
        <span />
        {stripe('bottom', 'console', 'console', 'Konsola Pythona')}{stripe('bottom', 'run', 'run', 'Uruchomione', server !== 'stopped' && <em />)}{stripe('bottom', 'terminal', 'terminal', 'Terminal (Alt+F12)')}{stripe('bottom', 'problems', 'problems', 'Problemy', problemCount.error > 0 && <em className="ds-dot-error" />)}
      </nav>

      <div className="ds-work">
        <div className="ds-columns">
          {layout.left && <><div className="ds-left" style={{ width: layout.leftSize }}>
            {layout.left === 'project' ? <ProjectTree name={projectName} libraries={plain ? ['Python 3.14'] : ['Python 3.14', 'Django 5.2.20', 'asgiref', 'sqlparse', 'tzdata']} files={Object.keys(files)} active={active} changed={changed} problems={problems} mainPath={item.main} open={openFile} menu={treeMenu} hasDatabase={tables.length > 0} openDatabase={() => setLayout({ side: 'database' })} create={() => createFile()} close={() => setLayout({ left: null })} />
              : <Structure entries={symbols} line={caret.line} go={(line) => openFile(active, line)} close={() => setLayout({ left: null })} />}
          </div><Splitter direction="x" label="Szerokość okna projektu" onDrag={(delta) => setLayout((current) => ({ leftSize: Math.max(150, Math.min(460, current.leftSize + delta)) }))} /></>}

          <div className="ds-center">
            <div className="ds-tabs" role="tablist" aria-label="Otwarte pliki">{tabs.map((path) => <div key={path} className={`ds-tab ${active === path ? 'ds-tab-active' : ''} ${problems.some((entry) => entry.path === path && entry.severity === 'error') ? 'ds-tree-error' : ''}`} title={path}>
              <button type="button" role="tab" aria-selected={active === path} onClick={() => setActive(path)} onAuxClick={(event) => { if (event.button === 1) closeTab(path) }}><FileIcon path={path} /><span>{path.split('/').at(-1)}</span></button>
              <button type="button" className="ds-tab-close" aria-label={`Zamknij ${path}`} onClick={() => closeTab(path)}><Icon name="close" size={12} /></button></div>)}</div>
            <div className="ds-editor">
              {active && <button type="button" className="ds-inspections" onClick={() => setLayout({ bottom: 'problems' })} title="Pokaż problemy" aria-label={`Problemy w pliku: ${activeProblems.length}`}>{!ready ? '…' : activeProblems.length ? <>{['error', 'warning', 'weak'].map((level) => { const count = activeProblems.filter((entry) => entry.severity === level).length; return count ? <span key={level}><i className={`ds-severity ds-severity-${level}`} />{count}</span> : null })}</> : <i className="ds-inspections-ok"><Icon name="check" /></i>}</button>}
              <div className="ds-monaco" ref={host} hidden={!active} />
              {!active && <div className="ds-no-file"><p><span>Szukaj wszędzie</span><kbd>Shift Shift</kbd></p><p><span>Okno projektu</span><kbd>Alt+1</kbd></p><p><span>Terminal</span><kbd>Alt+F12</kbd></p></div>}
              {editorError && <div className="ds-no-file" role="alert"><p>Nie udało się wczytać edytora: {editorError}</p></div>}
            </div>
          </div>

          {(layout.top || layout.side) && <><Splitter direction="x" label="Szerokość prawego panelu" onDrag={(delta) => setLayout((current) => ({ rightSize: Math.max(250, Math.min(900, current.rightSize - delta)) }))} />
            <div className="ds-right" style={{ width: layout.rightSize }}>
              {layout.top === 'task' && <div className="ds-slot" style={layout.side ? { flex: `0 0 ${layout.split}%` } : { flex: 1 }}>
                <section className="ds-panel" aria-label={mode === 'tasks' ? 'Zadanie' : 'Lekcja'}><PanelHead title={mode === 'tasks' ? 'Zadanie' : 'Lekcja'} close={() => setLayout({ top: null })}><small>{itemIndex + 1} / {itemList.length}</small></PanelHead>
                  <div className="ds-task ds-scroll" tabIndex={0} role="region" aria-label="Opis zadania">
                    <small className="ds-task-kicker">{mode === 'tasks' ? categoryTitle : item.level}{passed && <b>Zaliczone</b>}</small>
                    <h1>{item.title}</h1>
                    <p>{mode === 'tasks' ? item.task : item.goal}</p>
                    {mode === 'study' && <><p>{item.explanation}</p>{item.steps && <><h2>Wypróbuj</h2><ol>{item.steps.map((step) => <li key={step}>{step}</li>)}</ol></>}<p className="ds-task-tip">{item.hint}</p></>}
                    {!plain && item.kind && <p className="ds-task-tip">Konta w bazie: <code>admin</code> / <code>admin</code> oraz <code>ola</code> / <code>ola</code>.</p>}
                    {track === 'python' && mode === 'tasks' && /^INF\.04/.test(item.level) && <p className="ds-task-tip">Materiały: {pythonSources.map(([label, url], index) => <React.Fragment key={url}>{index > 0 && ', '}<a href={url} target="_blank" rel="noreferrer">{label}</a></React.Fragment>)}.</p>}
                    {mode === 'tasks' && <><div className="ds-task-actions"><button type="button" className="ds-primary" onClick={check} disabled={!ready || Boolean(busy)} title="Sprawdź zadanie (Ctrl+Enter)">{results?.pending ? 'Sprawdzam…' : 'Sprawdź'}</button>{!inExam && <button type="button" onClick={() => setSolution(!solution)} aria-expanded={solution}>{solution ? 'Ukryj rozwiązanie' : 'Pokaż rozwiązanie'}</button>}<button type="button" className="ds-tool" onClick={resetProject} disabled={Boolean(busy) || python.status === 'loading'} title="Przywróć projekt" aria-label="Przywróć projekt"><Icon name="reset" /></button></div>
                      <div aria-live="polite">{results && !results.pending && <div ref={resultsRef} className={`ds-results ${results.stale ? 'ds-results-stale' : ''}`}>
                        <strong className={results.error || results.results.some((entry) => !entry.ok) ? 'ds-fail' : 'ds-ok'}>{results.error ? 'Projekt nie uruchamia się' : results.results.every((entry) => entry.ok) ? 'Zadanie zaliczone!' : `Spełnione warunki: ${results.results.filter((entry) => entry.ok).length} z ${results.results.length}`}</strong>
                        {results.stale && <small>Kod zmienił się od ostatniego sprawdzenia.</small>}
                        {results.error && <pre><ErrorText text={results.error} openFile={openFile} /></pre>}
                        <ul>{results.results.map((entry) => <li key={entry.label}><i className={entry.ok ? 'ds-ok' : 'ds-fail'}><Icon name={entry.ok ? 'check' : 'close'} size={14} /></i><div>{entry.label}{!entry.ok && <small>{entry.message}</small>}</div></li>)}</ul>
                      </div>}</div>
                      {solution && <div className="ds-solution">{Object.entries(item.solution).map(([path, content]) => <div key={path}><strong>{path}</strong><pre>{content}</pre></div>)}{item.solutionCommands && <p>Następnie uruchom: {item.solutionCommands.map((argv) => <code key={argv.join(' ')}>python {argv.join(' ')}</code>)}</p>}<button type="button" onClick={insertSolution}>Wstaw do projektu</button></div>}</>}
                  </div></section>
              </div>}
              {layout.top && layout.side && <Splitter direction="y" label="Podział prawego panelu" onDrag={(delta) => setLayout((current) => { const height = shell.current?.querySelector('.ds-right')?.clientHeight || 600; return { split: Math.max(15, Math.min(80, current.split + (delta / height) * 100)) } })} />}
              {layout.side && <div className="ds-slot" style={{ flex: 1 }}>{layout.side === 'browser'
                ? <Browser view={view} address={address} setAddress={setAddress} frameRef={frame} loading={loading} running={server === 'running'} serverError={server === 'error'} start={() => { setConfig('server'); run('server') }} go={(target) => { if (server === 'running') load(target.startsWith('http') ? target : `/${target.replace(/^\/+/, '')}`) }} reload={reload} back={() => travel(-1)} forward={() => travel(1)} canBack={server === 'running' && visits.index > 0} canForward={server === 'running' && visits.index < visits.list.length - 1} close={() => setLayout({ side: null })} />
                : <Database tables={tables} refresh={persist} query={async (sql) => { try { const answer = await call('sql', [sql]); if (!/^\s*(select|pragma|explain)/i.test(sql)) persist(); return answer } catch (error) { return { error: error.message } } }} close={() => setLayout({ side: null })} />}</div>}
            </div></>}
        </div>

        {layout.bottom && <><Splitter direction="y" label="Wysokość dolnego panelu" onDrag={(delta) => setLayout((current) => ({ bottomSize: Math.max(90, Math.min(600, current.bottomSize - delta)) }))} />
          <div className="ds-bottom" style={{ height: layout.bottomSize }}>
            {layout.bottom === 'problems' ? <Problems problems={problems} open={openFile} close={() => setLayout({ bottom: null })} />
              : <section className="ds-panel" aria-label={{ terminal: 'Terminal', run: 'Uruchomione', console: 'Konsola Pythona' }[layout.bottom]}>
                <PanelHead title={{ terminal: 'Terminal', run: 'Run', console: 'Konsola Pythona' }[layout.bottom]} close={() => setLayout({ bottom: null })}><button type="button" onClick={() => clearOutput(layout.bottom)} title="Wyczyść" aria-label="Wyczyść wydruk"><Icon name="trash" /></button></PanelHead>
                {layout.bottom === 'run' ? <Console key="run" {...consoleProps} chunks={outputs.run} label="Odpowiedź dla programu" mono={false} busy={busy?.channel === 'run'} question={question?.channel === 'run' ? question : null} answer={(text) => { answerRef.current?.(text); answerRef.current = null }} interrupt={interrupt} submit={question?.channel === 'run' ? () => {} : null} history={[]} />
                  : layout.bottom === 'terminal' ? <Console key="terminal" {...consoleProps} chunks={outputs.terminal} prompt={PROMPT} label="Polecenie terminala" history={histories.terminal} submit={terminal} complete={completeTerminal} focusKey={focusConsole.terminal} busy={!ready || busy?.channel === 'terminal' || (server !== 'stopped' && serverRef.current.channel === 'terminal')} question={question?.channel === 'terminal' ? question : null} answer={(text) => { answerRef.current?.(text); answerRef.current = null }} interrupt={(text) => { if (busy?.channel === 'terminal') interrupt(); else if (server !== 'stopped' && serverRef.current.channel === 'terminal') stopServer('^C'); else print('terminal', `${PROMPT}${text}^C\n`, 'command') }} />
                    : <Console key="console" {...consoleProps} chunks={outputs.console} prompt={consoleMore ? '... ' : '>>> '} label="Polecenie Pythona" history={histories.console} submit={pushConsole} focusKey={focusConsole.console} busy={!ready || busy?.channel === 'console'} interrupt={() => { if (busy?.channel === 'console') interrupt() }} />}
              </section>}
          </div></>}
      </div>

      <nav className="ds-stripe ds-stripe-right" aria-label="Okna narzędzi po prawej">
        {stripe('top', 'task', 'task', mode === 'tasks' ? 'Zadanie' : 'Lekcja')}{!plain && stripe('side', 'browser', 'browser', 'Przeglądarka')}{!plain && stripe('side', 'database', 'database', 'Baza danych')}
      </nav>
    </div>

    <footer className="ds-status">
      <span className="ds-breadcrumbs">{projectName}{active.split('/').filter(Boolean).map((part, index) => <React.Fragment key={index}><i>›</i>{part}</React.Fragment>)}{trail.map((entry) => <React.Fragment key={entry.line}><i>›</i><button type="button" onClick={() => openFile(active, entry.line)}>{entry.short}</button></React.Fragment>)}</span>
      {python.status === 'loading' && <span className="ds-progress" role="status"><i />{python.message}</span>}
      {python.status === 'failed' && <span className="ds-status-failed" role="alert">Python nie działa</span>}
      {active && <><span>{caret.line}:{caret.column}{caret.selected ? ` (${caret.selected} zn.)` : ''}</span><span>LF</span><span>UTF-8</span><span>4 spacje</span></>}
      <span>Python 3.14 (.venv)</span>
    </footer>

    {python.status === 'failed' && <div className="ds-failure" role="alert"><strong>Nie udało się uruchomić Pythona</strong><pre>{python.message}</pre><button type="button" className="ds-primary" onClick={() => { stopPython(); openProject() }}>Spróbuj ponownie</button></div>}
    {popup?.name === 'context' && <Popup close={closePopup} className="ds-popup-fixed" style={{ left: popup.x, top: popup.y }} label="Menu pliku"><MenuItems entries={popup.entries} close={closePopup} /></Popup>}
    {dialog && <Dialog dialog={dialog} close={() => setDialog(null)} />}
    {searching && <SearchEverywhere entries={searchEntries} close={() => setSearching(false)} />}
  </section>
}

// Zmiana kodu przeładowuje całe Django, więc czekamy na przerwę w pisaniu; szablony odświeżamy od razu.
function reloadDelay(paths) { return paths.some((path) => path.endsWith('.py')) ? 700 : 100 }

// Klasa i funkcja, w których stoi kursor.
function trailOf(symbols, source, line) {
  const lines = source.split('\n').slice(0, line)
  let limit = (lines.findLast((text) => text.trim()) || '').search(/\S|$/)
  const trail = []
  for (const entry of symbols.filter((found) => found.line <= line && found.short && 'Cfm'.includes(found.kind)).reverse()) {
    const indent = entry.depth * 4
    if (entry.line === line || indent < limit) { trail.unshift(entry); limit = indent }
  }
  return trail
}

function ErrorText({ text, openFile }) {
  return text.split(/(File "\/(?:mysite|projekt)\/[^"]+", line \d+)/).map((part, index) => { const match = /^File "\/(?:mysite|projekt)\/([^"]+)", line (\d+)$/.exec(part); return match ? <button type="button" className="ds-console-link" key={index} onClick={() => openFile(match[1], Number(match[2]))}>{part}</button> : part })
}
