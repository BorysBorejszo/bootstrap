// WPF Studio: środowisko w układzie Visual Studio 2022 — edytor, projektant, debugger i uruchamianie aplikacji.
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useSplitterValue } from '../../components/useSplitterValue.js'
import './studio/studio.css'
import { analyzeProject, classNameFor } from './studio/analysis.js'
import { parseCSharp } from './studio/csharpParser.js'
import { CsDict, CsList, CsObject, EnumValue, Native, WpfRuntime, UiObject, stringify, unwrap } from './studio/wpfCore.js'
import { DEFAULT_EVENT, argsNamespace, eventArgs, snippetFor } from './studio/controls.js'
import Designer, { PLACEMENT_RESET, containerFor, isSelectable, snippetWith } from './studio/Designer.jsx'
import { RunningApp } from './studio/WpfView.jsx'
import { ErrorList, Outline, Properties, SolutionExplorer, Toolbox, ValueRow } from './studio/panels.jsx'
import { applyEdits, attr, attributeEdits, formatXaml, insertEdit, nameOf, namespaceEdit, nodeAt, nodeAtOffset, parseXaml, pathOf, removeEdit, sourceOf } from './studio/xaml.js'
import { APP_FILES, TEMPLATES, defaultCode, download, makeZip, normalizeCode, prepareForBuild, projectFile } from './studio/project.js'
import { dotnetBuild, dotnetOutput, dotnetRun, dotnetStatus, dotnetStop } from './studio/dotnetClient.js'
import { formatCSharp } from './studio/intellisense.js'

const clean = (text) => String(text ?? '').replace(/\r\n?/g, '\n')
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback } }
const write = (key, value) => { try { localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value)); return true } catch { return false } }
// Przy błędach składni symulacji nie da się uruchomić nawet na życzenie.
const SYNTAX_ERROR = /^(CS10(01|02|03|10|12|14|26|35|56)|CS15(13|14|20|24|25)|CS1733|CS8641|MC3000|CS0116)$/
const LAYOUT_KEY = 'wpf-studio-layout-v1'
const DEFAULT_LAYOUT = { left: 190, right: 270, bottom: 170, split: 52, solution: 42, showLeft: true, showRight: true, showBottom: true, view: 'split', snap: true, minimap: false, leftTab: 'toolbox' }
const ZOOMS = [0.5, 0.66, 0.75, 0.9, 1, 1.25, 1.5, 2]
const BOTTOM_TABS = [['errors', 'Lista błędów'], ['output', 'Dane wyjściowe'], ['locals', 'Zmienne lokalne'], ['watch', 'Wyrażenia kontrolne'], ['stack', 'Stos wywołań'], ['breakpoints', 'Punkty przerwania'], ['immediate', 'Okno bezpośrednie']]

function loadFiles(item) {
  const stored = read(`wpf-studio-files-${item.id}`, [])
  const list = (Array.isArray(stored) ? stored : []).filter((file) => file && typeof file.name === 'string' && typeof file.content === 'string').map((file) => ({ id: file.id, name: file.name, content: clean(file.content) }))
  let code = null
  try { code = localStorage.getItem(`wpf-codebehind-${item.id}`) } catch { /* localStorage może być wyłączony */ }
  return { code: normalizeCode(clean(code || item.codeBehind || defaultCode())), extras: list }
}

// Linie, na których debugger może się zatrzymać.
function statementLines(unit) {
  const lines = new Set()
  const kinds = new Set(['expr', 'local', 'if', 'while', 'for', 'foreach', 'return', 'throw', 'switch', 'break', 'continue', 'deconstruct', 'using', 'try', 'do'])
  const visit = (value) => { if (!value || typeof value !== 'object') return; if (Array.isArray(value)) { value.forEach(visit); return } if (kinds.has(value.k)) lines.add(value.line); if (value.arrow && value.body?.line) lines.add(value.body.line); for (const key of Object.keys(value)) if (key !== 'type' && key !== 'cached') visit(value[key]) }
  unit.types.forEach(visit)
  return [...lines].sort((a, b) => a - b)
}

const typeLabel = (rt, value) => { if (value === null || value === undefined) return 'null'; const ui = unwrap(value); if (ui instanceof UiObject) return value instanceof CsObject ? value.cls.name : ui.type; return { Int32: 'int', Double: 'double', String: 'string', Boolean: 'bool', Decimal: 'decimal', Single: 'float', Int64: 'long', Char: 'char' }[rt.interp.typeNameOf(value)] || rt.interp.typeNameOf(value).replace(/`\d/, '') }
function showValue(rt, value) {
  if (value === null || value === undefined) return 'null'
  if (typeof value === 'string') return `"${value.length > 200 ? `${value.slice(0, 200)}…` : value}"`
  if (typeof value === 'boolean') return String(value)
  if (value instanceof CsList || value instanceof CsDict) return `Count = ${value instanceof CsDict ? value.m.size : value.a.length}`
  const ui = unwrap(value)
  if (ui instanceof UiObject) return `{${ui.type}${ui.name ? `: ${ui.name}` : ''}}`
  try { return value instanceof CsObject && !value.cls.findMethod('ToString') ? `{${value.cls.name}}` : stringify(value, rt.interp) } catch { return '{…}' }
}
function valueRow(rt, name, value) {
  const ui = unwrap(value)
  let children = null
  if (value instanceof CsList && value.a.length) children = () => value.a.slice(0, 100).map((entry, index) => valueRow(rt, `[${index}]`, entry))
  else if (value instanceof CsDict && value.m.size) children = () => [...value.m.values()].slice(0, 100).map(([key, entry]) => valueRow(rt, `[${showValue(rt, key)}]`, entry))
  else if (value instanceof CsObject && Object.keys(value.f).length) children = () => Object.entries(value.f).map(([field, cell]) => valueRow(rt, field, cell.v))
  else if (ui instanceof UiObject) children = () => [...ui.props].filter(([, entry]) => !(entry instanceof UiObject)).map(([property, entry]) => valueRow(rt, property, entry))
  else if (value instanceof Native && !(value instanceof EnumValue)) children = () => Object.entries(value.f).filter(([, entry]) => entry === null || typeof entry !== 'object' || entry.constructor !== Object).map(([field, entry]) => valueRow(rt, field, entry))
  return { name, value: showValue(rt, value), type: typeLabel(rt, value), children }
}

function Splitter({ direction, onDrag, label }) {
  const start = (event) => {
    event.preventDefault()
    let last = direction === 'x' ? event.clientX : event.clientY
    const move = (next) => { const now = direction === 'x' ? next.clientX : next.clientY; onDrag(now - last); last = now }
    const stop = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', stop); document.body.classList.remove('ws-dragging') }
    document.body.classList.add('ws-dragging')
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', stop)
  }
  const own = useSplitterValue(direction)
  return <div ref={own} className={`ws-splitter ws-splitter-${direction}`} role="separator" aria-label={label} aria-orientation={direction === 'x' ? 'vertical' : 'horizontal'} tabIndex={0} onPointerDown={start} onKeyDown={(event) => { const step = { ArrowLeft: -12, ArrowUp: -12, ArrowRight: 12, ArrowDown: 12 }[event.key]; if (step) { event.preventDefault(); onDrag(step) } }} />
}

function MenuBar({ menus }) {
  const [open, setOpen] = useState(null)
  const ref = useRef(null)
  useEffect(() => { if (open === null) return undefined; const close = (event) => { if (!ref.current?.contains(event.target)) setOpen(null) }; const escape = (event) => { if (event.key === 'Escape') setOpen(null) }; window.addEventListener('pointerdown', close); window.addEventListener('keydown', escape); return () => { window.removeEventListener('pointerdown', close); window.removeEventListener('keydown', escape) } }, [open])
  return <nav className="ws-menubar" ref={ref} aria-label="Menu WPF Studio">{menus.map(([label, entries]) => <div key={label} className="ws-menu-root"><button type="button" aria-haspopup="true" aria-expanded={open === label} onClick={() => setOpen(open === label ? null : label)} onMouseEnter={() => open !== null && setOpen(label)}>{label}</button>
    {open === label && <div className="ws-menu" role="menu">{entries.map((entry, index) => entry === '-' ? <hr key={index} /> : <button type="button" role="menuitem" key={entry.label} disabled={entry.disabled} onClick={() => { setOpen(null); entry.run() }}><span>{entry.checked !== undefined ? (entry.checked ? '✓' : '') : ''}</span>{entry.label}{entry.keys && <kbd>{entry.keys}</kbd>}</button>)}</div>}</div>)}</nav>
}

export default function WpfStudio({ item, mode, xaml, onXamlChange, onCodeBehindChange, autocomplete = true }) {
  const [project, setProject] = useState(() => ({ id: item.id, ...loadFiles(item) }))
  const [layout, setLayoutState] = useState(() => ({ ...DEFAULT_LAYOUT, ...read(LAYOUT_KEY, {}) }))
  const [activeId, setActiveId] = useState('main-xaml')
  const [openIds, setOpenIds] = useState(['main-xaml', 'main-cs'])
  const [selection, setSelection] = useState([])
  const [zoom, setZoom] = useState(1)
  const [analysis, setAnalysis] = useState({ project: null, problems: [] })
  const [buildProblems, setBuildProblems] = useState([])
  const [bottomTab, setBottomTab] = useState('output')
  const [output, setOutput] = useState(['WPF Studio gotowe. Naciśnij F5, aby uruchomić aplikację.'])
  const [saveState, setSaveState] = useState('Zapisano')
  const [editorApi, setEditorApi] = useState(null)
  const [editorReady, setEditorReady] = useState(false)
  const [editorError, setEditorError] = useState('')
  const [caret, setCaret] = useState({ line: 1, column: 1 })
  const [breakpoints, setBreakpoints] = useState(() => read(`wpf-breakpoints-${item.id}`, []))
  const [target, setTarget] = useState(() => read('wpf-studio-target', 'browser'))
  const [dotnet, setDotnet] = useState({ available: false, canRun: false, reason: 'Sprawdzanie .NET SDK…' })
  const [running, setRunning] = useState(null)
  const [paused, setPaused] = useState(null)
  const [frameIndex, setFrameIndex] = useState(0)
  const [busy, setBusy] = useState('')
  const [watches, setWatches] = useState(() => read('wpf-studio-watches', []))
  const [immediate, setImmediate] = useState([])
  const [dialog, setDialog] = useState(null)
  const [context, setContext] = useState(null)
  const [fullscreen, setFullscreen] = useState(false)
  const [blocked, setBlocked] = useState(false)

  const shell = useRef(null)
  const editorHost = useRef(null)
  const editor = useRef(null)
  const models = useRef(new Map())
  const viewStates = useRef(new Map())
  const decorations = useRef(null)
  const breakpointMarks = useRef(new Map())
  const latest = useRef({})
  const clipboard = useRef('')
  const revealRequest = useRef(null)
  const syncing = useRef(false)

  const source = clean(xaml)
  const files = useMemo(() => {
    const app = APP_FILES.map((file) => project.extras.find((entry) => entry.id === file.id) || file)
    return [...app, { id: 'main-xaml', name: 'MainWindow.xaml', content: source }, { id: 'main-cs', name: 'MainWindow.xaml.cs', content: project.code }, ...project.extras.filter((entry) => !APP_FILES.some((file) => file.id === entry.id))]
  }, [source, project])
  const active = files.find((file) => file.id === activeId) || files.find((file) => file.id === 'main-xaml')
  const isXaml = active.name.endsWith('.xaml')
  const parsed = useMemo(() => isXaml ? parseXaml(active.content) : null, [active.content, isXaml])
  const problems = useMemo(() => [...buildProblems, ...analysis.problems], [buildProblems, analysis])
  const setLayout = (change) => setLayoutState((current) => { const next = { ...current, ...(typeof change === 'function' ? change(current) : change) }; write(LAYOUT_KEY, next); return next })
  const print = useCallback((text) => setOutput((current) => [...current, ...String(text).split('\n')].slice(-1500)), [])

  useEffect(() => { if (editorReady) editor.current?.updateOptions({ quickSuggestions: autocomplete ? { other: true, strings: true, comments: false } : false, suggestOnTriggerCharacters: autocomplete }) }, [editorReady, autocomplete])

  // --- zmiana zadania ---
  useEffect(() => {
    if (project.id === item.id) return
    stop()
    setProject({ id: item.id, ...loadFiles(item) })
    setActiveId('main-xaml')
    setOpenIds(['main-xaml', 'main-cs'])
    setSelection([])
    setBreakpoints(read(`wpf-breakpoints-${item.id}`, []))
    setBuildProblems([])
    setOutput(['WPF Studio gotowe. Naciśnij F5, aby uruchomić aplikację.'])
  }, [item.id]) // eslint-disable-line

  useEffect(() => {
    // Zapis od razu: opóźniony gubił zmiany przy szybkim przejściu do innego zadania.
    {
      const stored = project.extras.map((file) => ({ ...file, type: file.name.endsWith('.xaml') ? 'xaml' : file.name.endsWith('.cs') ? 'cs' : 'text' }))
      const ok = write(`wpf-studio-files-${project.id}`, stored) && write(`wpf-codebehind-${project.id}`, project.code)
      setSaveState(ok ? 'Zapisano' : 'Nie można zapisać w tej przeglądarce')
    }
  }, [project])
  useEffect(() => { onCodeBehindChange?.({ id: project.id, code: project.code }) }, [project.id, project.code, onCodeBehindChange])
  useEffect(() => { write(`wpf-breakpoints-${project.id}`, breakpoints) }, [breakpoints, project.id])
  useEffect(() => { write('wpf-studio-watches', watches) }, [watches])
  useEffect(() => { let live = true; dotnetStatus().then((status) => { if (!live) return; setDotnet(status); if (!status.canRun) setTarget('browser') }); return () => { live = false } }, [])

  useEffect(() => {
    const timer = setTimeout(() => setAnalysis(analyzeProject(files)), analysis.project ? 220 : 0)
    return () => clearTimeout(timer)
  }, [files]) // eslint-disable-line
  useEffect(() => { setBuildProblems([]) }, [files])
  useEffect(() => () => { latest.current.runtime?.exit(0) }, [])

  const setContent = useCallback((id, value) => {
    const { item: currentItem, onXamlChange: change } = latest.current
    if (id === 'main-xaml') { change(value); return }
    setProject((current) => {
      if (current.id !== currentItem.id) return current
      if (id === 'main-cs') return current.code === value ? current : { ...current, code: value }
      const base = APP_FILES.find((file) => file.id === id)
      if (current.extras.some((file) => file.id === id)) return { ...current, extras: current.extras.map((file) => file.id === id ? { ...file, content: value } : file) }
      return base ? { ...current, extras: [...current.extras, { id, name: base.name, content: value }] } : current
    })
  }, [])

  // --- edytor Monaco ---
  useEffect(() => {
    let live = true
    import('./studio/monacoSetup.js').then((module) => { if (live) setEditorApi(module) }).catch((error) => { if (live) setEditorError(error.message) })
    return () => { live = false }
  }, [])

  const themeName = () => ({ light: 'wpf-light', oled: 'wpf-oled' })[document.documentElement.dataset.theme] || 'wpf-dark'
  useEffect(() => {
    if (!editorApi || !editorHost.current) return undefined
    const { monaco } = editorApi
    const instance = monaco.editor.create(editorHost.current, { theme: themeName(), automaticLayout: true, links: false, fontFamily: '"Cascadia Mono", Consolas, "Courier New", monospace', fontSize: 13, lineHeight: 19, glyphMargin: true, tabSize: 4, insertSpaces: true, minimap: { enabled: layout.minimap }, scrollBeyondLastLine: false, bracketPairColorization: { enabled: false }, guides: { indentation: true }, suggestSelection: 'first', quickSuggestions: { other: true, strings: true, comments: false }, fixedOverflowWidgets: true, padding: { top: 4 }, renderLineHighlight: 'all', wordBasedSuggestions: 'off', formatOnPaste: false, linkedEditing: true, 'semanticHighlighting.enabled': false, occurrencesHighlight: 'singleFile', lightbulb: { enabled: 'on' }, accessibilitySupport: 'auto', ariaLabel: 'Edytor kodu WPF Studio' })
    editor.current = instance
    setEditorReady(true)
    decorations.current = instance.createDecorationsCollection()
    const { KeyMod: M, KeyCode: C } = monaco
    const bind = (id, label, keybindings, run) => instance.addAction({ id, label, keybindings, run })
    bind('ws.format', 'Formatuj dokument', [M.chord(M.CtrlCmd | C.KeyK, M.CtrlCmd | C.KeyD)], () => latest.current.format())
    bind('ws.comment', 'Zakomentuj', [M.chord(M.CtrlCmd | C.KeyK, M.CtrlCmd | C.KeyC)], (e) => e.trigger('ws', 'editor.action.commentLine'))
    bind('ws.uncomment', 'Odkomentuj', [M.chord(M.CtrlCmd | C.KeyK, M.CtrlCmd | C.KeyU)], (e) => e.trigger('ws', 'editor.action.removeCommentLine'))
    bind('ws.duplicate', 'Powiel wiersz', [M.CtrlCmd | C.KeyD], (e) => e.trigger('ws', 'editor.action.copyLinesDownAction'))
    bind('ws.cutline', 'Usuń wiersz', [M.CtrlCmd | C.KeyL], (e) => e.trigger('ws', 'editor.action.deleteLines'))
    bind('ws.suggest', 'Pokaż podpowiedzi', [M.CtrlCmd | C.KeyJ], (e) => e.trigger('ws', 'editor.action.triggerSuggest'))
    bind('ws.rename', 'Zmień nazwę', [M.chord(M.CtrlCmd | C.KeyR, M.CtrlCmd | C.KeyR)], (e) => e.trigger('ws', 'editor.action.rename'))
    instance.onDidChangeCursorPosition((event) => setCaret({ line: event.position.lineNumber, column: event.position.column }))
    instance.onDidChangeCursorSelection((event) => { if (event.source !== 'api' && !syncing.current) latest.current.caretMoved(event.selection) })
    instance.onMouseDown((event) => { if (event.target.type === monaco.editor.MouseTargetType.GUTTER_GLYPH_MARGIN) latest.current.toggleBreakpoint(event.target.position.lineNumber) })
    // Zamykający znacznik po wpisaniu „>” i para cudzysłowów po „=” — jak w edytorze XAML Visual Studio.
    let autoQuote = -1
    instance.onDidType((typed) => {
      const model = instance.getModel()
      if (model?.getLanguageId() !== 'xml') return
      const position = instance.getPosition()
      const offset = model.getOffsetAt(position)
      const text = model.getValue()
      if (typed === '>') { const match = /<([\w:.]+)(?:"[^"]*"|'[^']*'|[^'"<>])*[^/]?>$/.exec(text.slice(0, offset)); if (match && !/\/>$/.test(match[0]) && !text.slice(offset).startsWith(`</${match[1]}>`)) { const { errors } = parseXaml(text); if (errors.length) { instance.executeEdits('ws', [{ range: new monaco.Range(position.lineNumber, position.column, position.lineNumber, position.column), text: `</${match[1]}>` }]); instance.setPosition(position) } } }
      // Cudzysłów wpisany z przyzwyczajenia po automatycznie dodanej parze nadpisuje ją, zamiast się podwajać.
      if (typed === '"' && autoQuote === offset - 1 && text[offset] === '"') instance.executeEdits('ws', [{ range: new monaco.Range(position.lineNumber, position.column - 1, position.lineNumber, position.column), text: '' }])
      else if (typed === '"' && text[offset] === '"' && (text.slice(text.lastIndexOf('<', offset - 1), offset).match(/"/g) || []).length % 2 === 0) instance.executeEdits('ws', [{ range: new monaco.Range(position.lineNumber, position.column, position.lineNumber, position.column + 1), text: '' }])
      autoQuote = -1
      if (typed === '=' && /<[^<>]*\s[\w:.]+=$/.test(text.slice(0, offset)) && text[offset] !== '"') { instance.executeEdits('ws', [{ range: new monaco.Range(position.lineNumber, position.column, position.lineNumber, position.column), text: '""' }]); instance.setPosition({ lineNumber: position.lineNumber, column: position.column + 1 }); autoQuote = offset + 1; instance.trigger('ws', 'editor.action.triggerSuggest', {}) }
    })
    const observer = new MutationObserver(() => monaco.editor.setTheme(themeName()))
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => { setEditorReady(false); observer.disconnect(); instance.dispose(); editor.current = null; for (const entry of models.current.values()) entry.model.dispose(); models.current.clear(); viewStates.current.clear() }
  }, [editorApi]) // eslint-disable-line
  useEffect(() => { editor.current?.updateOptions({ minimap: { enabled: layout.minimap } }) }, [layout.minimap])

  // Modele odpowiadają plikom; treść może zmienić edytor, projektant albo przycisk przywracania.
  useLayoutEffect(() => {
    if (!editorReady || !editor.current || project.id !== item.id) return
    const { monaco } = editorApi
    const keys = new Set()
    for (const file of files) {
      const key = `${project.id}/${file.id}/${file.name}`
      keys.add(key)
      let entry = models.current.get(key)
      if (!entry) {
        const uri = monaco.Uri.from({ scheme: 'wpf', path: `/${project.id}/${file.id}/${file.name}` })
        monaco.editor.getModel(uri)?.dispose()
        const model = monaco.editor.createModel(file.content, file.name.endsWith('.xaml') ? 'xml' : file.name.endsWith('.cs') ? 'csharp' : 'plaintext', uri)
        model.setEOL(0)
        entry = { model, id: file.id, last: file.content }
        model.onDidChangeContent(() => { const value = model.getValue(); entry.last = value; latest.current.shiftBreakpoints(file.name, model); setContent(file.id, value) })
        models.current.set(key, entry)
      } else if (file.content !== entry.last && file.content !== entry.model.getValue()) {
        entry.model.pushStackElement()
        entry.model.pushEditOperations([], [{ range: entry.model.getFullModelRange(), text: file.content }], () => null)
        entry.model.pushStackElement()
      }
    }
    for (const [key, entry] of models.current) if (!keys.has(key)) { entry.model.dispose(); models.current.delete(key) }
    const current = models.current.get(`${project.id}/${active.id}/${active.name}`)
    const instance = editor.current
    if (instance.getModel() !== current.model) {
      const previous = instance.getModel()
      if (previous && !previous.isDisposed()) viewStates.current.set(previous.uri.toString(), instance.saveViewState())
      instance.setModel(current.model)
      const state = viewStates.current.get(current.model.uri.toString())
      if (state) instance.restoreViewState(state)
      setCaret({ line: instance.getPosition()?.lineNumber || 1, column: instance.getPosition()?.column || 1 })
    }
    if (revealRequest.current && revealRequest.current.id === active.id) { const request = revealRequest.current; revealRequest.current = null; showPosition(request) }
  }, [editorReady, files, active, project.id, item.id]) // eslint-disable-line

  useEffect(() => {
    if (!editorReady) return
    const { monaco, studio } = editorApi
    Object.assign(studio, { project: analysis.project, files, problems })
    for (const entry of models.current.values()) {
      if (entry.model.isDisposed()) continue
      const name = entry.model.uri.path.split('/').pop()
      monaco.editor.setModelMarkers(entry.model, 'wpf', problems.filter((problem) => problem.file === name).map((problem) => { const end = problem.end || (() => { const word = entry.model.getWordAtPosition({ lineNumber: Math.min(problem.line, entry.model.getLineCount()), column: problem.column }); return { line: problem.line, column: word ? word.endColumn : problem.column + 1 } })(); return { severity: problem.severity === 'error' ? monaco.MarkerSeverity.Error : monaco.MarkerSeverity.Warning, message: problem.message, code: problem.code, startLineNumber: problem.line, startColumn: problem.column, endLineNumber: end.line, endColumn: end.column } }))
    }
  }, [editorReady, analysis, problems, files, active]) // eslint-disable-line

  // Punkty przerwania i bieżąca instrukcja na marginesie edytora.
  useEffect(() => {
    if (!editorReady || !decorations.current) return
    const { monaco } = editorApi
    const list = []
    const own = breakpoints.filter((entry) => entry.file === active.name)
    for (const entry of own) list.push({ range: new monaco.Range(entry.line, 1, entry.line, 1), options: { isWholeLine: true, className: entry.enabled === false ? '' : 'ws-line-breakpoint', glyphMarginClassName: `ws-glyph ${entry.enabled === false ? 'ws-glyph-off' : entry.condition ? 'ws-glyph-condition' : ''}`, glyphMarginHoverMessage: { value: entry.condition ? `Warunek: ${entry.condition}` : 'Punkt przerwania' }, stickiness: 1 } })
    const frame = paused?.frames[frameIndex]
    const top = paused && frameIndex === paused.frames.length - 1
    if (frame?.file === active.name) { const line = top ? paused.node.line || frame.line : frame.line; list.push({ range: new monaco.Range(line, 1, line, 1), options: { isWholeLine: true, className: top ? (paused.exception ? 'ws-line-exception' : 'ws-line-current') : 'ws-line-frame', glyphMarginClassName: `ws-glyph-arrow ${top ? '' : 'ws-glyph-frame'}`, zIndex: 5 } }) }
    const ids = decorations.current.set(list)
    breakpointMarks.current = new Map(own.map((entry, index) => [entry.line, ids[index]]))
  }, [editorReady, breakpoints, active, paused, frameIndex]) // eslint-disable-line

  function showPosition({ line, column = 1, end = null, focus = true, select = false }) {
    const instance = editor.current
    if (!instance) return
    syncing.current = true
    if (end && select) instance.setSelection({ startLineNumber: line, startColumn: column, endLineNumber: end.line, endColumn: end.column }); else instance.setPosition({ lineNumber: line, column })
    syncing.current = false
    instance.revealLineInCenterIfOutsideViewport(line)
    if (focus) instance.focus()
  }

  function openFile(id, position = null) {
    const file = latest.current.files.find((entry) => entry.id === id || entry.name === id)
    if (!file) return
    setOpenIds((current) => current.includes(file.id) ? current : [...current, file.id])
    if (file.id !== latest.current.active.id) setSelection([])
    if (position) { if (file.name.endsWith('.xaml')) setLayout((current) => current.view === 'design' ? { view: 'split' } : {}); if (file.id === latest.current.active.id) setTimeout(() => showPosition(position), 0); else revealRequest.current = { id: file.id, ...position } }
    setActiveId(file.id)
  }
  function closeFile(id) { const rest = openIds.filter((entry) => entry !== id); const next = rest.length ? rest : ['main-xaml']; setOpenIds(next); if (active.id === id) setActiveId(next.at(-1)) }
  const modelOf = (id) => [...models.current.values()].find((entry) => entry.id === id)?.model

  // Każda zmiana z projektanta trafia do modelu edytora, więc Ctrl+Z cofa ją tak samo jak pisanie.
  function editFile(id, edits) {
    const file = latest.current.files.find((entry) => entry.id === id)
    if (!edits.length || !file) return file?.content
    const next = applyEdits(file.content, edits)
    const model = modelOf(id)
    if (model && model.getValue() === file.content) {
      const at = (offset) => model.getPositionAt(offset)
      model.pushStackElement()
      model.pushEditOperations([], edits.map((edit) => { const start = at(edit.s); const end = at(edit.e); return { range: { startLineNumber: start.lineNumber, startColumn: start.column, endLineNumber: end.lineNumber, endColumn: end.column }, text: edit.text } }), () => null)
      model.pushStackElement()
    } else setContent(id, next)
    return next
  }
  function editDesign(edits, select = null) { if (!edits.length) return; const next = editFile(active.id, edits); if (select && next !== undefined) setSelection(select(parseXaml(next))) }

  // --- polecenia projektanta ---
  const valid = Boolean(parsed?.root && !parsed.errors.length)
  const selectedNodes = valid ? selection.map((path) => nodeAt(parsed.root, path)).filter(Boolean) : []
  const primary = selectedNodes[0] || (valid ? parsed.root : null)

  function insertControl(type, options = {}) {
    if (!valid) { print('Popraw kod XAML, zanim dodasz kontrolkę.'); return }
    const container = options.container || containerFor(selectedNodes[0] || parsed.root)
    if (!container) { print('Wybrany element nie może zawierać kolejnych kontrolek.'); return }
    const text = active.content
    const values = options.values || (container.local === 'Canvas' ? { 'Canvas.Left': 10, 'Canvas.Top': 10 } : container.local === 'Grid' ? { HorizontalAlignment: 'Left', VerticalAlignment: 'Top', Margin: `${10 + container.children.length * 6},${10 + container.children.length * 6},0,0` } : {})
    const snippet = snippetWith(snippetFor(type), values)
    editDesign(insertEdit(text, container, snippet, options.before || null), (next) => lastMatching(next, snippet))
  }
  const lastMatching = (next, snippet) => { const head = snippet.split('\n')[0].trim(); const found = []; const visit = (node) => { if (next.text.startsWith(head, node.start)) found.push(node); node.children.forEach(visit) }; if (next.root) visit(next.root); return found.length ? [pathOf(found.at(-1))] : [] }

  function command(name, payload) {
    const text = active.content
    const movable = selectedNodes.filter((node) => node.parent)
    if (name === 'insert') { insertControl(payload.type, payload); return }
    if (name === 'undo' || name === 'redo') { const model = modelOf(active.id); if (model?.[name]) { model[name](); setSelection([]) } return }
    if (name === 'selectAll') { if (valid) { const container = containerFor(parsed.root); if (container) setSelection(container.children.filter(isSelectable).map(pathOf)) } return }
    if (!valid) return
    if (name === 'copy' || name === 'cut') { if (!movable.length) return; clipboard.current = movable.map((node) => sourceOf(text, node)).join('\n'); navigator.clipboard?.writeText(clipboard.current).catch(() => {}) }
    if (name === 'delete' || name === 'cut') { if (movable.length) { editDesign(movable.flatMap((node) => removeEdit(text, node))); setSelection([]) } return }
    if (name === 'paste' || name === 'duplicate') {
      const snippet = name === 'duplicate' ? movable.map((node) => sourceOf(text, node)).join('\n') : clipboard.current
      if (!snippet) return
      const container = name === 'duplicate' ? movable[0].parent : containerFor(selectedNodes[0]?.parent && !selectedNodes[0].children.length ? selectedNodes[0].parent : selectedNodes[0] || parsed.root)
      if (!container) return
      const used = new Set(); const visit = (node) => { if (nameOf(node)) used.add(nameOf(node)); node.children.forEach(visit) }; visit(parsed.root)
      // Wklejona kontrolka nie może mieć zajętej nazwy.
      let fresh = snippet.replace(/\s(?:x:)?Name="([^"]+)"/g, (match, value) => used.has(value) ? '' : match)
      fresh = fresh.replace(/Margin="(-?[\d.]+),(-?[\d.]+),/, (match, left, top) => `Margin="${Number(left) + 10},${Number(top) + 10},`).replace(/Canvas\.Left="([\d.]+)"/, (match, left) => `Canvas.Left="${Number(left) + 10}"`).replace(/Canvas\.Top="([\d.]+)"/, (match, top) => `Canvas.Top="${Number(top) + 10}"`)
      editDesign(insertEdit(text, container, fresh), (next) => lastMatching(next, fresh))
      return
    }
    if (/^align/.test(name) && movable.length > 1) {
      const [first, ...rest] = movable
      const pairs = { alignLeft: ['HorizontalAlignment', 0], alignRight: ['HorizontalAlignment', 2], alignTop: ['VerticalAlignment', 1], alignBottom: ['VerticalAlignment', 3] }[name]
      const margins = (node) => { const v = String(attr(node, 'Margin') || '0').split(/[\s,]+/).map(Number); return v.length === 1 ? [v[0], v[0], v[0], v[0]] : v.length === 2 ? [v[0], v[1], v[0], v[1]] : v }
      editDesign(rest.flatMap((node) => { if (node.parent.local === 'Canvas') { const key = pairs[0] === 'HorizontalAlignment' ? 'Canvas.Left' : 'Canvas.Top'; return attributeEdits(text, node, { [key]: attr(first, key) ?? 0 }) } const own = margins(node); own[pairs[1]] = margins(first)[pairs[1]]; return attributeEdits(text, node, { [pairs[0]]: attr(first, pairs[0]) ?? null, Margin: own.join(',') }) }))
    }
    if ((name === 'sameWidth' || name === 'sameHeight') && movable.length > 1) { const key = name === 'sameWidth' ? 'Width' : 'Height'; editDesign(movable.slice(1).flatMap((node) => attributeEdits(text, node, { [key]: attr(movable[0], key) ?? null }))) }
    if ((name === 'front' || name === 'back') && movable.length === 1) { const node = movable[0]; const siblings = node.parent.children.filter((child) => !child.local.includes('.')); const before = name === 'back' ? siblings.find((child) => child !== node) : null; const snippet = sourceOf(text, node); editDesign([...removeEdit(text, node), ...insertEdit(text, node.parent, snippet, before)], (next) => lastMatching(next, snippet)) }
    if (name === 'resetLayout' && movable.length) editDesign(movable.flatMap((node) => attributeEdits(text, node, { ...PLACEMENT_RESET, Margin: null, Width: null, Height: null, HorizontalAlignment: null, VerticalAlignment: null })))
  }

  function changeProperty(name, value) {
    if (!primary) return
    const nodes = selectedNodes.length && name !== 'x:Name' ? selectedNodes : [primary]
    const edits = nodes.flatMap((node) => attributeEdits(active.content, node, { [name === 'x:Name' && attr(node, 'Name') !== undefined ? 'Name' : name]: value }))
    if (name === 'x:Name' && value) { const root = namespaceEdit(active.content, parsed.root); const merged = root.length && primary === parsed.root && edits[0]?.s === root[0].s ? [{ ...root[0], text: root[0].text + edits[0].text }] : [...root, ...edits]; editDesign(merged); return }
    editDesign(edits)
  }

  // Tworzy metodę obsługi w code-behind i przechodzi do niej.
  function createHandler({ event, name = '', handler = '', node = null, keepXaml = false }) {
    const { files: all, active: file } = latest.current
    const xamlFile = file.name.endsWith('.xaml') ? file : all.find((entry) => entry.id === 'main-xaml')
    const codeFile = all.find((entry) => entry.name === `${xamlFile.name}.cs`)
    if (!codeFile) { print(`Nie znaleziono pliku ${xamlFile.name}.cs.`); return }
    const unit = parseCSharp(codeFile.content)
    const className = classNameFor(xamlFile.name, parseXaml(xamlFile.content))
    const decl = unit.types.find((type) => type.name === className) || unit.types.find((type) => type.k === 'class')
    if (!decl) { print('Najpierw popraw klasę okna w pliku code-behind.'); return }
    const methods = new Map(decl.members.filter((member) => member.k === 'method').map((member) => [member.name, member]))
    let method = handler
    if (!method) { const base = `${name || node?.local || 'Element'}_${event}`; method = base; for (let index = 1; methods.has(method); index += 1) method = `${base}_${index}` }
    if (!keepXaml && node) editDesign(attributeEdits(xamlFile.content, node, { [event]: method }))
    if (methods.has(method)) { const found = methods.get(method); setTimeout(() => openFile(codeFile.id, { line: found.line }), 0); return }
    const args = eventArgs(event).replace(/^System\.ComponentModel\./, '')
    const namespace = args === 'CancelEventArgs' ? 'System.ComponentModel' : argsNamespace(args)
    const needsUsing = namespace !== 'System' && !unit.usings.some((entry) => entry.name === namespace)
    const at = codeFile.content.lastIndexOf('}', decl.e)
    let start = at
    while (/\s/.test(codeFile.content[start - 1])) start -= 1
    const body = `\n\n    private void ${method}(object sender, ${args} e)\n    {\n        \n    }\n`
    const edits = [{ s: start, e: at, text: body }]
    if (needsUsing) edits.push({ s: 0, e: 0, text: `using ${namespace};\n` })
    const next = editFile(codeFile.id, edits)
    const line = next.slice(0, next.indexOf(` ${method}(object sender`)).split('\n').length + 2
    setTimeout(() => openFile(codeFile.id, { line, column: 9 }), 0)
  }

  function applyFix(problem) {
    const file = latest.current.files.find((entry) => entry.name === problem.file)
    if (problem.fix.kind === 'using') editFile(file.id, [{ s: 0, e: 0, text: `using ${problem.fix.namespace};\n` }])
    if (problem.fix.kind === 'handler') { if (file.id !== latest.current.active.id) setActiveId(file.id); createHandler({ event: problem.fix.event, handler: problem.fix.name, keepXaml: true }) }
    if (problem.fix.kind === 'method') { const unit = parseCSharp(file.content); const decl = unit.types.find((type) => type.s <= problem.s && type.e >= problem.s); if (!decl) return; const at = file.content.lastIndexOf('}', decl.e); let start = at; while (/\s/.test(file.content[start - 1])) start -= 1; editFile(file.id, [{ s: start, e: at, text: `\n\n    private void ${problem.fix.name}()\n    {\n        throw new NotImplementedException();\n    }\n` }]) }
  }

  function openDefaultEvent(path) {
    const node = nodeAt(parsed.root, path)
    const event = DEFAULT_EVENT[node.local] || 'Loaded'
    if (attr(node, event)) createHandler({ event, handler: attr(node, event), node, keepXaml: true })
    else createHandler({ event, name: nameOf(node), node })
  }
  function format() { const next = isXaml ? formatXaml(active.content) : active.name.endsWith('.cs') ? formatCSharp(active.content) : active.content; if (next !== active.content) editFile(active.id, [{ s: 0, e: active.content.length, text: next }]) }

  function caretMoved(range) { const { active: file, parsed: tree } = latest.current; if (!file.name.endsWith('.xaml') || !tree?.root || tree.errors.length || range.startLineNumber !== range.endLineNumber) return; const model = editor.current.getModel(); const offset = model.getOffsetAt({ lineNumber: range.startLineNumber, column: range.startColumn }); let node = nodeAtOffset(tree.root, offset); while (node && !isSelectable(node)) node = node.parent; if (node) setSelection([pathOf(node)]) }
  function selectInDesigner(paths) {
    setSelection(paths)
    if (paths.length !== 1 || !valid || layout.view === 'design') return
    const node = nodeAt(parsed.root, paths[0])
    const model = modelOf(active.id)
    if (node && model) { const start = model.getPositionAt(node.start); const end = model.getPositionAt(node.openEnd); showPosition({ line: start.lineNumber, column: start.column, end: { line: end.lineNumber, column: end.column }, select: true, focus: false }) }
  }

  // --- punkty przerwania ---
  function toggleBreakpoint(line = caret.line) {
    const { active: file } = latest.current
    if (!file.name.endsWith('.cs')) return
    if (breakpoints.some((entry) => entry.file === file.name && entry.line === line)) { updateBreakpoints((current) => current.filter((entry) => entry.file !== file.name || entry.line !== line)); return }
    const found = statementLines(parseCSharp(file.content)).find((entry) => entry >= line)
    if (!found) return
    updateBreakpoints((current) => current.some((entry) => entry.file === file.name && entry.line === found) ? current : [...current, { file: file.name, line: found, enabled: true }])
  }
  function updateBreakpoints(change) { setBreakpoints((current) => { const next = change(current); if (latest.current.runtime) latest.current.runtime.breakpoints = next; return next }) }
  function shiftBreakpoints(name, model) {
    if (name !== latest.current.active.name || editor.current?.getModel() !== model) return
    const moved = new Map()
    for (const [line, id] of breakpointMarks.current) { const range = model.getDecorationRange(id); if (range && range.startLineNumber !== line) moved.set(line, range.startLineNumber) }
    if (moved.size) updateBreakpoints((current) => current.map((entry) => entry.file === name && moved.has(entry.line) ? { ...entry, line: moved.get(entry.line) } : entry))
  }

  // --- kompilacja i uruchamianie ---
  function showBottom(tab) { setBottomTab(tab); setLayout({ showBottom: true }) }
  function check() {
    const result = analyzeProject(latest.current.files)
    setAnalysis(result)
    return result.problems.filter((problem) => problem.severity === 'error')
  }
  const stamp = () => new Date().toLocaleTimeString('pl-PL')

  async function build() {
    setOutput([`Kompilacja rozpoczęta o ${stamp()}…`])
    if (target === 'dotnet') return (await compileDotnet(dotnetBuild, 'Kompilowanie…'))?.ok ?? false
    const errors = check()
    print(`1>------ ${errors.length ? `${errors.length} bł.` : 'Analiza'}: WpfCourse (symulacja w przeglądarce) ------`)
    for (const error of errors) print(`1>${error.file}(${error.line},${error.column}): error ${error.code}: ${error.message}`)
    print(errors.length ? '========== Kompilacja nie powiodła się ==========' : '========== Kompilacja powiodła się ==========')
    showBottom(errors.length ? 'errors' : 'output')
    return !errors.length
  }

  async function compileDotnet(action, label) {
    setBusy(label)
    showBottom('output')
    try {
      const result = await action(project.id, prepareForBuild(latest.current.files).map(({ name, content }) => ({ name, content })))
      if (result.log) print(result.log)
      print(result.ok ? `========== Kompilacja powiodła się (${((result.ms || 0) / 1000).toFixed(1)} s) ==========` : '========== Kompilacja nie powiodła się ==========')
      setBuildProblems(result.problems.map((problem) => ({ ...problem, code: problem.code, source: '.NET' })))
      if (!result.ok) showBottom(result.problems.length ? 'errors' : 'output')
      return result
    } catch (error) { print(`Nie udało się połączyć z .NET SDK: ${error.message}`); return null } finally { setBusy('') }
  }

  async function start({ debug = true, force = false } = {}) {
    if (paused) { resume(); return }
    if (running || busy) return
    setBlocked(false)
    setOutput([])
    if (target === 'dotnet') {
      const result = await compileDotnet(dotnetRun, 'Kompilowanie i uruchamianie…')
      if (!result?.running) return
      if (debug && breakpoints.some((entry) => entry.enabled !== false)) print('Uwaga: punkty przerwania działają tylko w trybie „Przeglądarka”.')
      print('Uruchomiono prawdziwe okno aplikacji. Jeśli go nie widać, sprawdź pasek zadań.')
      setRunning({ kind: 'dotnet' })
      return
    }
    const errors = check()
    const syntax = errors.some((error) => SYNTAX_ERROR.test(error.code))
    if (errors.length && (!force || syntax)) { print(`Nie można uruchomić aplikacji: błędów ${errors.length}.`); setBlocked(!syntax); showBottom('errors'); return }
    let runtime
    runtime = new WpfRuntime(latest.current.files, { breakpoints: debug ? breakpoints : [], hooks: {
      output: (message, newline) => setOutput((current) => { const lines = String(message).split('\n'); if (latest.current.openLine && current.length) { const copy = [...current]; copy[copy.length - 1] += lines.shift(); latest.current.openLine = newline === false; return [...copy, ...lines].slice(-1500) } latest.current.openLine = newline === false; return [...current, ...lines].slice(-1500) }),
      pause: (state) => { setPaused({ ...state, frames: state.frames.filter((frame) => frame.file !== '[System]') }); setFrameIndex(state.frames.filter((frame) => frame.file !== '[System]').length - 1); const top = state.frame; setTimeout(() => openFile(top.file, { line: state.node.line, focus: false }), 0); setBottomTab((tab) => ['locals', 'watch', 'stack', 'immediate'].includes(tab) ? tab : 'locals'); setLayout({ showBottom: true }) },
      resumed: () => setPaused(null),
      stopped: () => { setPaused(null); setRunning(null); latest.current.runtime = null },
    } })
    latest.current.runtime = runtime
    setRunning({ kind: 'browser', runtime })
    showBottom('output')
    runtime.start()
  }
  function stop() { const runtime = latest.current.runtime; if (runtime) runtime.exit(0); if (latest.current.running?.kind === 'dotnet') dotnetStop().catch(() => {}); setPaused(null) }
  function resume(kind = null) { const runtime = latest.current.runtime; if (runtime && paused) runtime.continue(kind) }
  async function restart() { stop(); setTimeout(() => latest.current.start(), 50) }

  useEffect(() => {
    if (running?.kind !== 'dotnet') return undefined
    let live = true
    let since = 0
    const poll = async () => { try { const result = await dotnetOutput(since); if (!live) return; since = result.next; if (result.lines.length) print(result.lines.join('\n')); if (!result.running) { print(`Program „WpfCourse.exe” zakończył działanie z kodem ${result.exitCode ?? 0}.`); setRunning(null); return } } catch { if (live) { print('Utracono połączenie z serwerem deweloperskim.'); setRunning(null) } return } if (live) timer = setTimeout(poll, 500) }
    let timer = setTimeout(poll, 200)
    return () => { live = false; clearTimeout(timer) }
  }, [running, print])

  const frame = paused?.frames[frameIndex] || null
  const evaluate = (expression, effects = false) => { const runtime = latest.current.runtime; const { paused: state, frame: current } = latest.current; if (!runtime || !state || !current) return null; try { return valueRow(runtime, expression, runtime.evaluate(expression, current, effects)) } catch (error) { return { name: expression, value: error.value?.f?.Message?.v || error.message, type: 'błąd' } } }
  const locals = useMemo(() => { if (!paused || !frame || !latest.current.runtime) return []; const runtime = latest.current.runtime; const seen = new Set(); const rows = []; if (paused.exception?.value && frameIndex === paused.frames.length - 1) rows.push(valueRow(runtime, '$exception', paused.exception.value)); if (frame.self) rows.push(valueRow(runtime, 'this', frame.self)); for (let scope = frame.scope; scope; scope = scope.parent) for (const [name, cell] of scope.vars) if (!seen.has(name)) { seen.add(name); rows.push(valueRow(runtime, name, cell.v)) } return rows }, [paused, frame, frameIndex])

  // --- pliki ---
  function addFile(kind, rawName) {
    const template = TEMPLATES[kind]
    const extension = /\.\w+$/.exec(template.file)[0]
    const name = rawName.trim().endsWith(extension) ? rawName.trim() : `${rawName.trim()}${extension}`
    if (!/^[A-Za-z_][\w]*\.(xaml|cs)$/.test(name)) return 'Użyj liter bez polskich znaków, cyfr i _, bez spacji.'
    const made = template.make(name)
    if (made.some((file) => files.some((entry) => entry.name.toLowerCase() === file.name.toLowerCase()))) return 'Plik o tej nazwie już istnieje.'
    const time = Date.now()
    const added = made.map((file, index) => ({ id: `extra-${time}-${index}`, ...file }))
    setProject((current) => ({ ...current, extras: [...current.extras, ...added] }))
    setOpenIds((current) => [...current, ...added.map((file) => file.id)])
    setActiveId(added[0].id)
    setSelection([])
    return ''
  }
  function renameFile(file, next) {
    if (!next || next === file.name) return
    const extension = /\.xaml\.cs$|\.\w+$/.exec(file.name)?.[0] || ''
    const name = next.endsWith(extension) ? next : `${next}${extension}`
    if (!/^[\w][\w .-]*$/.test(name) || files.some((entry) => entry.id !== file.id && entry.name.toLowerCase() === name.toLowerCase())) { print(`Nie można zmienić nazwy na „${next}”: nazwa jest zajęta albo nieprawidłowa.`); return }
    const companion = file.name.endsWith('.xaml') ? files.find((entry) => entry.name === `${file.name}.cs`) : null
    setProject((current) => ({ ...current, extras: current.extras.map((entry) => entry.id === file.id ? { ...entry, name } : companion && entry.id === companion.id ? { ...entry, name: `${name}.cs` } : entry) }))
  }
  function deleteFile(file) { const companion = file.name.endsWith('.xaml') ? files.find((entry) => entry.name === `${file.name}.cs`) : null; const removed = [file.id, companion?.id].filter(Boolean); setDialog({ kind: 'confirm', title: 'Usuwanie pliku', text: `Usunąć ${file.name}${companion ? ` oraz ${companion.name}` : ''} z projektu? Tej operacji nie można cofnąć.`, action: 'Usuń', run: () => { setProject((current) => ({ ...current, extras: current.extras.filter((entry) => !removed.includes(entry.id)) })); setOpenIds((current) => current.filter((id) => !removed.includes(id))); updateBreakpoints((current) => current.filter((entry) => entry.file !== file.name && entry.file !== companion?.name)); if (removed.includes(active.id)) setActiveId('main-xaml') } }) }
  function exportProject() { const broken = files.find((file) => file.name.endsWith('.xaml') && parseXaml(file.content).errors.length); if (broken) { print(`Najpierw popraw składnię w ${broken.name}.`); showBottom('errors'); return } const entries = [['WpfCourse/WpfCourse.csproj', projectFile(dotnet.framework || undefined)], ...prepareForBuild(files).map((file) => [`WpfCourse/${file.name}`, file.content])]; download('WpfCourse.zip', makeZip(entries), 'application/zip'); print(`Wyeksportowano projekt: plików ${entries.length}.`) }

  function goToProblem(problem) { openFile(problem.file, { line: problem.line, column: problem.column }) }
  const trigger = (id) => { editor.current?.focus(); editor.current?.trigger('menu', id, {}) }
  const changeZoom = (step) => setZoom((current) => ZOOMS[Math.max(0, Math.min(ZOOMS.length - 1, ZOOMS.indexOf(current) + step))])

  Object.assign(latest.current, { item, onXamlChange, files, active, parsed, running, paused, frame, format, caretMoved, toggleBreakpoint, shiftBreakpoints, start })
  if (editorApi) Object.assign(editorApi.studio, {
    open: (name, line, column) => openFile(name, { line, column }),
    applyFix,
    createHandler: ({ event, type, name }) => { const model = editor.current.getModel(); const text = model.getValue(); const offset = model.getOffsetAt(editor.current.getPosition()); const node = nodeAtOffset(parseXaml(text).root, offset); latest.current.files = latest.current.files.map((file) => file.id === active.id ? { ...file, content: text } : file); createHandler({ event, name, node: node || { local: type } }) },
    evaluate: (word) => latest.current.paused ? (() => { const row = evaluate(word); return row && row.type !== 'błąd' ? row.value : null })() : null,
  })

  // Skróty Visual Studio działają, gdy fokus jest w studiu.
  useEffect(() => {
    const keys = (event) => {
      const inside = shell.current?.contains(document.activeElement) || document.activeElement === document.body || fullscreen
      if (!inside || latest.current.dialogOpen) return
      const control = event.ctrlKey || event.metaKey
      const run = (action) => { event.preventDefault(); event.stopPropagation(); action() }
      if (event.key === 'F5') { run(() => event.shiftKey && control ? latest.current.actions.restart() : event.shiftKey ? latest.current.actions.stop() : latest.current.actions.start({ debug: !control })); return }
      if (event.key === 'F9' && !control) { run(() => latest.current.toggleBreakpoint()); return }
      if (event.key === 'F10' && !event.shiftKey) { run(() => latest.current.actions.resume('over')); return }
      if (event.key === 'F11') { run(() => latest.current.actions.resume(event.shiftKey ? 'out' : 'into')); return }
      if (event.key === 'F6' || (control && event.shiftKey && event.key?.toLowerCase() === 'b')) { run(() => latest.current.actions.build()); return }
      if (event.key === 'F7') { run(() => latest.current.actions.swap(event.shiftKey)); return }
      if (event.key === 'F4') { run(() => latest.current.actions.showProperties()); return }
      if (control && event.key?.toLowerCase() === 's') run(() => setSaveState('Zapisano'))
    }
    window.addEventListener('keydown', keys, true)
    return () => window.removeEventListener('keydown', keys, true)
  }, [fullscreen])
  latest.current.dialogOpen = Boolean(dialog)
  latest.current.actions = {
    start, stop, restart, resume, build,
    swap: () => { const pair = isXaml ? files.find((file) => file.name === `${active.name}.cs`) : files.find((file) => `${file.name}.cs` === active.name); if (pair) openFile(pair.id) },
    showProperties: () => setLayout({ showRight: true }),
  }

  const multi = selectedNodes.filter((node) => node.parent).length > 1
  const menus = [
    ['Plik', [{ label: 'Nowy element…', run: () => setDialog({ kind: 'new' }) }, '-', { label: 'Zapisz', keys: 'Ctrl+S', run: () => setSaveState('Zapisano') }, { label: `Pobierz ${active.name}`, run: () => download(active.name, active.content) }, { label: 'Eksportuj projekt .NET (ZIP)', run: exportProject }, '-', { label: 'Zamknij kartę', run: () => closeFile(active.id) }]],
    ['Edycja', [{ label: 'Cofnij', keys: 'Ctrl+Z', run: () => command('undo') }, { label: 'Ponów', keys: 'Ctrl+Y', run: () => command('redo') }, '-', { label: 'Wytnij kontrolkę', run: () => command('cut'), disabled: !selectedNodes.length }, { label: 'Kopiuj kontrolkę', run: () => command('copy'), disabled: !selectedNodes.length }, { label: 'Wklej kontrolkę', run: () => command('paste'), disabled: !isXaml }, { label: 'Powiel kontrolkę', run: () => command('duplicate'), disabled: !selectedNodes.length }, { label: 'Usuń kontrolkę', run: () => command('delete'), disabled: !selectedNodes.length }, '-', { label: 'Znajdź', keys: 'Ctrl+F', run: () => trigger('actions.find') }, { label: 'Zamień', keys: 'Ctrl+H', run: () => trigger('editor.action.startFindReplaceAction') }, { label: 'Przejdź do wiersza', keys: 'Ctrl+G', run: () => setDialog({ kind: 'line' }) }, '-', { label: 'Formatuj dokument', keys: 'Ctrl+K, D', run: format }, { label: 'Zakomentuj / odkomentuj', keys: 'Ctrl+/', run: () => trigger('editor.action.commentLine') }, { label: 'Zmień nazwę symbolu', keys: 'F2', run: () => trigger('editor.action.rename') }, { label: 'Zwiń wszystko', run: () => trigger('editor.foldAll') }, { label: 'Rozwiń wszystko', run: () => trigger('editor.unfoldAll') }]],
    ['Widok', [{ label: 'Przybornik i struktura', checked: layout.showLeft, run: () => setLayout({ showLeft: !layout.showLeft }) }, { label: 'Eksplorator i właściwości', keys: 'F4', checked: layout.showRight, run: () => setLayout({ showRight: !layout.showRight }) }, { label: 'Panel dolny', checked: layout.showBottom, run: () => setLayout({ showBottom: !layout.showBottom }) }, '-', ...BOTTOM_TABS.map(([id, label]) => ({ label, run: () => showBottom(id) })), '-', { label: 'Kod / projektant', keys: 'F7', run: () => latest.current.actions.swap() }, { label: 'Minimapa kodu', checked: layout.minimap, run: () => setLayout({ minimap: !layout.minimap }) }, { label: 'Pełny ekran', checked: fullscreen, run: () => setFullscreen(!fullscreen) }, { label: 'Resetuj układ okien', run: () => setLayout({ ...DEFAULT_LAYOUT }) }]],
    ['Projekt', Object.entries(TEMPLATES).map(([kind, template]) => ({ label: `Dodaj: ${template.label}…`, run: () => setDialog({ kind: 'new', type: kind }) }))],
    ['Kompilacja', [{ label: 'Kompiluj rozwiązanie', keys: 'Ctrl+Shift+B', run: build, disabled: Boolean(busy) }]],
    ['Debugowanie', [{ label: paused ? 'Kontynuuj' : 'Rozpocznij debugowanie', keys: 'F5', run: () => start(), disabled: Boolean(busy || (running && !paused)) }, { label: 'Uruchom bez debugowania', keys: 'Ctrl+F5', run: () => start({ debug: false }), disabled: Boolean(busy || running) }, { label: 'Zatrzymaj', keys: 'Shift+F5', run: stop, disabled: !running }, { label: 'Uruchom ponownie', keys: 'Ctrl+Shift+F5', run: restart, disabled: !running }, '-', { label: 'Wkrocz', keys: 'F11', run: () => resume('into'), disabled: !paused || Boolean(paused.exception) }, { label: 'Przekrocz nad', keys: 'F10', run: () => resume('over'), disabled: !paused || Boolean(paused.exception) }, { label: 'Wyjdź', keys: 'Shift+F11', run: () => resume('out'), disabled: !paused || Boolean(paused.exception) }, '-', { label: 'Przełącz punkt przerwania', keys: 'F9', run: () => toggleBreakpoint(), disabled: isXaml }, { label: 'Usuń wszystkie punkty przerwania', run: () => updateBreakpoints(() => []), disabled: !breakpoints.length }]],
    ['Formatuj', [{ label: 'Wyrównaj do lewej', run: () => command('alignLeft'), disabled: !multi }, { label: 'Wyrównaj do prawej', run: () => command('alignRight'), disabled: !multi }, { label: 'Wyrównaj do góry', run: () => command('alignTop'), disabled: !multi }, { label: 'Wyrównaj do dołu', run: () => command('alignBottom'), disabled: !multi }, '-', { label: 'Ta sama szerokość', run: () => command('sameWidth'), disabled: !multi }, { label: 'Ta sama wysokość', run: () => command('sameHeight'), disabled: !multi }, '-', { label: 'Przesuń na wierzch', run: () => command('front'), disabled: selectedNodes.length !== 1 }, { label: 'Przesuń na spód', run: () => command('back'), disabled: selectedNodes.length !== 1 }, { label: 'Resetuj układ kontrolki', run: () => command('resetLayout'), disabled: !selectedNodes.length }]],
    ['Pomoc', [{ label: 'Skróty klawiszowe', run: () => setDialog({ kind: 'keys' }) }, { label: 'Co obsługuje symulacja', run: () => setDialog({ kind: 'about' }) }]],
  ]
  const errorCount = problems.filter((problem) => problem.severity === 'error').length
  const warningCount = problems.length - errorCount
  const view = isXaml ? layout.view : 'code'
  const modeLabel = running ? (paused ? 'Wstrzymano' : 'Uruchomiono') : busy || 'Gotowe'

  return <section ref={shell} className={`ws ${fullscreen ? 'ws-fullscreen' : ''} ${running ? (paused ? 'ws-is-paused' : 'ws-is-running') : ''}`} aria-label="WPF Studio">
    <header className="ws-top"><span className="ws-logo" aria-hidden="true">◫</span><MenuBar menus={menus} /><span className="ws-title">WpfCourse</span><button type="button" className="ws-icon-button" aria-label={fullscreen ? 'Zamknij pełny ekran' : 'Pełny ekran'} title={fullscreen ? 'Zamknij pełny ekran' : 'Pełny ekran'} onClick={() => setFullscreen(!fullscreen)}>{fullscreen ? '⤡' : '⤢'}</button></header>
    <div className="ws-toolbar" role="toolbar" aria-label="Pasek narzędzi">
      <button type="button" title="Cofnij (Ctrl+Z)" aria-label="Cofnij" onClick={() => command('undo')}>↶</button><button type="button" title="Ponów (Ctrl+Y)" aria-label="Ponów" onClick={() => command('redo')}>↷</button><i />
      <select aria-label="Sposób uruchamiania" value={target} disabled={Boolean(running || busy)} title={dotnet.canRun ? 'Wybierz, gdzie uruchomić aplikację' : dotnet.reason} onChange={(event) => { setTarget(event.target.value); write('wpf-studio-target', event.target.value) }}><option value="browser">Przeglądarka (symulacja)</option><option value="dotnet" disabled={!dotnet.canRun}>{dotnet.canRun ? `Windows (.NET ${dotnet.sdk})` : 'Windows (.NET) — niedostępne'}</option></select>
      {paused ? <button type="button" className="ws-start" title="Kontynuuj (F5)" onClick={() => start()}><b>▶</b> {paused.exception ? 'Zakończ' : 'Kontynuuj'}</button> : <button type="button" className="ws-start" title="Rozpocznij debugowanie (F5)" disabled={Boolean(running || busy)} onClick={() => start()}><b>▶</b> {busy ? busy : 'WpfCourse'}</button>}
      <button type="button" title="Uruchom bez debugowania (Ctrl+F5)" aria-label="Uruchom bez debugowania" disabled={Boolean(running || busy)} onClick={() => start({ debug: false })} className="ws-start-plain">▷</button>
      <button type="button" className="ws-stop" title="Zatrzymaj (Shift+F5)" aria-label="Zatrzymaj" disabled={!running} onClick={stop}>■</button>
      <button type="button" title="Uruchom ponownie (Ctrl+Shift+F5)" aria-label="Uruchom ponownie" disabled={!running} onClick={restart}>↻</button><i />
      <button type="button" title="Wkrocz (F11)" aria-label="Wkrocz" disabled={!paused || Boolean(paused.exception)} onClick={() => resume('into')}>↓</button><button type="button" title="Przekrocz nad (F10)" aria-label="Przekrocz nad" disabled={!paused || Boolean(paused.exception)} onClick={() => resume('over')}>↷</button><button type="button" title="Wyjdź (Shift+F11)" aria-label="Wyjdź" disabled={!paused || Boolean(paused.exception)} onClick={() => resume('out')}>↑</button><i />
      <button type="button" title="Formatuj dokument (Ctrl+K, Ctrl+D)" onClick={format}>Formatuj</button>
      <span className="ws-save">{saveState}</span>
    </div>
    <div className="ws-body" style={{ gridTemplateColumns: `${layout.showLeft ? `${layout.left}px 4px` : '0 0'} minmax(0, 1fr) ${layout.showRight ? `4px ${layout.right}px` : '0 0'}` }}>
      <aside className="ws-side" hidden={!layout.showLeft}>{layout.showLeft && <><div className="ws-tabs" role="tablist">{[['toolbox', 'Przybornik'], ['outline', 'Struktura']].map(([id, label]) => <button type="button" role="tab" key={id} aria-selected={layout.leftTab === id} onClick={() => setLayout({ leftTab: id })}>{label}</button>)}</div>{layout.leftTab === 'toolbox' ? (isXaml ? <Toolbox onInsert={(type) => insertControl(type)} /> : <p className="ws-hint">Otwórz plik XAML, aby korzystać z przybornika.</p>) : isXaml ? <Outline root={parsed.root} selection={selection} onSelect={selectInDesigner} /> : <div className="ws-outline-list">{analysis.project?.units.get(active.name)?.types.map((type) => <React.Fragment key={type.name}><button type="button" className="ws-outline" onClick={() => showPosition({ line: type.line })}><i>C</i><strong>{type.name}</strong></button>{type.members?.filter((member) => member.name).map((member, index) => <button type="button" key={index} className="ws-outline" style={{ paddingLeft: 24 }} onClick={() => showPosition({ line: member.line })}><i>{member.k === 'prop' ? 'P' : member.k === 'class' ? 'C' : 'M'}</i>{member.name}</button>)}</React.Fragment>)}</div>}</>}</aside>
      {layout.showLeft ? <Splitter direction="x" label="Szerokość przybornika" onDrag={(delta) => setLayout((current) => ({ left: Math.max(120, Math.min(420, current.left + delta)) }))} /> : <span />}
      <section className="ws-center" aria-label="Edytor i projektant" style={{ gridTemplateRows: `auto minmax(0, 1fr) ${layout.showBottom ? `4px ${layout.bottom}px` : '0 0'}` }}>
        <div className="ws-doc-tabs" role="tablist" aria-label="Otwarte pliki">{openIds.map((id) => { const file = files.find((entry) => entry.id === id); return file ? <span key={id} className={`ws-doc-tab ${file.id === active.id ? 'ws-active' : ''}`}><button type="button" role="tab" aria-selected={file.id === active.id} onClick={() => openFile(id)} onAuxClick={(event) => { if (event.button === 1) closeFile(id) }}>{file.name}{problems.some((problem) => problem.file === file.name && problem.severity === 'error') && <i className="ws-tab-error" title="Plik zawiera błędy" />}</button><button type="button" aria-label={`Zamknij ${file.name}`} onClick={() => closeFile(id)}>✕</button></span> : null })}</div>
        <div className={`ws-document ws-view-${view}`} style={view === 'split' ? { gridTemplateRows: `minmax(60px, ${layout.split}fr) auto minmax(60px, ${100 - layout.split}fr)` } : undefined}>
          {isXaml && view !== 'code' && <div className="ws-designer"><Designer files={files} fileName={active.name} text={active.content} parsed={parsed} selection={selection} onSelect={selectInDesigner} onEdit={editDesign} onOpenEvent={openDefaultEvent} onContext={(event) => setContext({ x: event.clientX, y: event.clientY })} zoom={zoom} onZoom={changeZoom} onCommand={command} showSnap={layout.snap} /></div>}
          {isXaml && <div className="ws-split-bar"><select aria-label="Powiększenie projektanta" value={zoom} onChange={(event) => setZoom(Number(event.target.value))}>{ZOOMS.map((value) => <option key={value} value={value}>{Math.round(value * 100)}%</option>)}</select><button type="button" aria-pressed={layout.snap} title="Przyciąganie do linii pomocniczych" onClick={() => setLayout({ snap: !layout.snap })}>⌗ Przyciąganie</button>
            {view === 'split' && <Splitter direction="y" label="Wysokość projektanta" onDrag={(delta) => setLayout((current) => { const height = shell.current.querySelector('.ws-document').clientHeight; return { split: Math.max(12, Math.min(88, current.split + (delta / height) * 100)) } })} />}
            <span className="ws-segment">{[['design', 'Projekt'], ['split', 'Podział'], ['code', 'XAML']].map(([id, label]) => <button type="button" key={id} aria-pressed={view === id} onClick={() => setLayout({ view: id })}>{label}</button>)}</span></div>}
          <div className="ws-editor" hidden={isXaml && view === 'design'}><div className="ws-monaco" ref={editorHost} />{!editorApi && <div className="ws-loading">{editorError ? `Nie udało się wczytać edytora: ${editorError}` : 'Wczytywanie edytora…'}</div>}</div>
          {paused?.exception && <div className="ws-exception" role="alert"><strong>Nieobsłużony wyjątek</strong><b>{paused.exception.name}</b><p>{paused.exception.message}</p><span>{paused.frame.file}, wiersz {paused.node.line}</span><button type="button" onClick={stop}>Zatrzymaj debugowanie</button></div>}
        </div>
        {layout.showBottom ? <Splitter direction="y" label="Wysokość panelu dolnego" onDrag={(delta) => setLayout((current) => ({ bottom: Math.max(70, Math.min(460, current.bottom - delta)) }))} /> : <span />}
        <section className="ws-bottom" hidden={!layout.showBottom}>
          <div className="ws-tabs" role="tablist">{BOTTOM_TABS.map(([id, label]) => <button type="button" role="tab" key={id} aria-selected={bottomTab === id} onClick={() => setBottomTab(id)}>{label}{id === 'errors' && errorCount > 0 && <em>{errorCount}</em>}</button>)}<button type="button" className="ws-close-panel" aria-label="Ukryj panel" onClick={() => setLayout({ showBottom: false })}>✕</button></div>
          <div className="ws-panel" role="tabpanel">
            {bottomTab === 'errors' && <>{blocked && errorCount > 0 && <div className="ws-blocked">Analiza znalazła błędy, które w prawdziwym projekcie zatrzymałyby kompilację. <button type="button" onClick={() => start({ force: true })}>Uruchom symulację mimo to</button></div>}<ErrorList problems={problems} onGo={goToProblem} /></>}
            {bottomTab === 'output' && <OutputLog lines={output} onClear={() => setOutput([])} />}
            {bottomTab === 'locals' && (paused ? <VariableTable rows={locals} /> : <p className="ws-hint">Zmienne pojawią się po zatrzymaniu na punkcie przerwania. Kliknij margines obok numeru wiersza w pliku .cs albo naciśnij F9.</p>)}
            {bottomTab === 'watch' && <VariableTable rows={watches.map((text) => ({ ...(evaluate(text) || { name: text, value: 'dostępne po zatrzymaniu programu', type: '' }), name: text }))} onRemove={(index) => setWatches((current) => current.filter((_, position) => position !== index))} footer={<form onSubmit={(event) => { event.preventDefault(); const input = event.target.elements.expression; if (input.value.trim()) setWatches((current) => [...current, input.value.trim()]); input.value = '' }}><input name="expression" aria-label="Nowe wyrażenie kontrolne" placeholder="Dodaj wyrażenie, np. Lista.Count" autoComplete="off" /></form>} />}
            {bottomTab === 'stack' && (paused ? <div className="ws-stack">{paused.frames.map((entry, index) => ({ entry, index })).reverse().map(({ entry, index }) => <button type="button" key={index} aria-pressed={index === frameIndex} onClick={() => { setFrameIndex(index); openFile(entry.file, { line: index === paused.frames.length - 1 ? paused.node.line : entry.line, focus: false }) }}><i>{index === paused.frames.length - 1 ? '➤' : ''}</i>{entry.cls?.name ? `${entry.cls.name}.` : ''}{entry.method}()<span>{entry.file}, wiersz {index === paused.frames.length - 1 ? paused.node.line : entry.line}</span></button>)}</div> : <p className="ws-hint">Stos wywołań jest dostępny po zatrzymaniu programu.</p>)}
            {bottomTab === 'breakpoints' && (breakpoints.length ? <div className="ws-breakpoints">{breakpoints.map((entry, index) => <div key={`${entry.file}${entry.line}`}><input type="checkbox" checked={entry.enabled !== false} aria-label="Włączony" onChange={() => updateBreakpoints((current) => current.map((other, position) => position === index ? { ...other, enabled: other.enabled === false } : other))} /><button type="button" onClick={() => openFile(entry.file, { line: entry.line })}>{entry.file}, wiersz {entry.line}</button><input defaultValue={entry.condition || ''} placeholder="Warunek, np. licznik > 5" aria-label={`Warunek: ${entry.file}, wiersz ${entry.line}`} onBlur={(event) => { const condition = event.target.value.trim(); updateBreakpoints((current) => current.map((other, position) => position === index ? { ...other, condition } : other)) }} onKeyDown={(event) => { if (event.key === 'Enter') event.target.blur() }} /><button type="button" aria-label="Usuń punkt przerwania" onClick={() => updateBreakpoints((current) => current.filter((_, position) => position !== index))}>✕</button></div>)}</div> : <p className="ws-hint">Brak punktów przerwania. Ustaw je na marginesie edytora C# albo klawiszem F9.</p>)}
            {bottomTab === 'immediate' && <div className="ws-immediate"><div role="log">{immediate.map((line, index) => <div key={index} className={line.input ? 'ws-typed' : ''}>{line.text}</div>)}</div><form onSubmit={(event) => { event.preventDefault(); const input = event.target.elements.command; const text = input.value.trim(); if (!text) return; const result = evaluate(text.replace(/^\?/, ''), true); setImmediate((current) => [...current, { input: true, text: `> ${text}` }, { text: result ? result.value : 'Wyrażenia można obliczać po zatrzymaniu programu na punkcie przerwania.' }].slice(-200)); input.value = ''; if (result) setPaused((current) => current && { ...current }) }}><input name="command" aria-label="Wyrażenie C#" placeholder="Wpisz wyrażenie C# i naciśnij Enter" autoComplete="off" /></form></div>}
          </div>
        </section>
        {running?.kind === 'browser' && <RunningApp rt={running.runtime} />}
      </section>
      {layout.showRight ? <Splitter direction="x" label="Szerokość prawego panelu" onDrag={(delta) => setLayout((current) => ({ right: Math.max(190, Math.min(520, current.right - delta)) }))} /> : <span />}
      <aside className="ws-side ws-side-right" hidden={!layout.showRight} style={{ gridTemplateRows: `minmax(90px, ${layout.solution}fr) 4px minmax(90px, ${100 - layout.solution}fr)` }}>{layout.showRight && <>
        <div className="ws-dock"><h2>Eksplorator rozwiązań</h2><SolutionExplorer files={files} active={active.id} onOpen={openFile} onAdd={() => setDialog({ kind: 'new' })} onRename={renameFile} onDelete={deleteFile} /></div>
        <Splitter direction="y" label="Wysokość Eksploratora rozwiązań" onDrag={(delta) => setLayout((current) => ({ solution: Math.max(15, Math.min(80, current.solution + delta / 5)) }))} />
        <div className="ws-dock"><h2>Właściwości</h2>{isXaml ? <Properties node={primary} count={selectedNodes.length} onChange={changeProperty} onEvent={(event, handler) => createHandler({ event, handler, name: nameOf(primary), node: primary })} onGoEvent={(handler) => createHandler({ event: 'Click', handler, keepXaml: true })} /> : <p className="ws-hint">Właściwości są dostępne dla plików XAML.</p>}</div></>}</aside>
    </div>
    <footer className="ws-status"><span>{modeLabel}</span><button type="button" onClick={() => showBottom('errors')}>✕ {errorCount}　⚠ {warningCount}</button><span className="ws-status-space" />{paused && <span>Wiersz wykonania: {paused.node.line}</span>}<span>Wiersz {caret.line}　Kolumna {caret.column}</span><span>Spacje: 4</span><span>{isXaml ? 'XAML' : active.name.endsWith('.cs') ? 'C#' : 'Tekst'}</span><span>UTF-8</span></footer>
    {context && <ContextMenu {...context} onClose={() => setContext(null)} entries={[{ label: 'Wytnij', keys: 'Ctrl+X', run: () => command('cut'), disabled: !selectedNodes.length }, { label: 'Kopiuj', keys: 'Ctrl+C', run: () => command('copy'), disabled: !selectedNodes.length }, { label: 'Wklej', keys: 'Ctrl+V', run: () => command('paste') }, { label: 'Usuń', keys: 'Del', run: () => command('delete'), disabled: !selectedNodes.length }, '-', { label: 'Przesuń na wierzch', run: () => command('front'), disabled: selectedNodes.length !== 1 }, { label: 'Przesuń na spód', run: () => command('back'), disabled: selectedNodes.length !== 1 }, { label: 'Resetuj układ', run: () => command('resetLayout'), disabled: !selectedNodes.length }, '-', { label: 'Wyświetl kod', keys: 'F7', run: () => latest.current.actions.swap() }, { label: 'Wyświetl źródło XAML', run: () => { setLayout({ view: 'split' }); const node = selectedNodes[0]; if (node) openFile(active.id, { line: node.line }) } }]} />}
    {dialog && <StudioDialog dialog={dialog} onClose={() => setDialog(null)} onAdd={addFile} onLine={(line) => showPosition({ line })} dotnet={dotnet} />}
  </section>
}

function OutputLog({ lines, onClear }) {
  const ref = useRef(null)
  useEffect(() => { if (ref.current) ref.current.scrollTop = ref.current.scrollHeight }, [lines])
  return <div className="ws-output"><button type="button" onClick={onClear}>Wyczyść</button><pre ref={ref} role="log" tabIndex={0}>{lines.map((line, index) => <div key={index} className={/\berror\b|wyjątek|nie powiodła/i.test(line) ? 'ws-output-error' : /System\.Windows\.Data Error/.test(line) ? 'ws-output-warning' : undefined}>{line || ' '}</div>)}</pre></div>
}
function VariableTable({ rows, footer, onRemove }) { return <div className="ws-table-wrap ws-variables"><table><thead><tr><th>Nazwa</th><th>Wartość</th><th>Typ</th>{onRemove && <th />}</tr></thead><tbody>{rows.map((row, index) => onRemove ? <React.Fragment key={index}><ValueRow {...row} /><tr className="ws-row-tools"><td colSpan={4}><button type="button" onClick={() => onRemove(index)}>Usuń „{row.name}”</button></td></tr></React.Fragment> : <ValueRow key={`${row.name}${index}`} {...row} />)}</tbody></table>{footer}</div> }

function ContextMenu({ x, y, entries, onClose }) {
  const ref = useRef(null)
  const [position, setPosition] = useState({ left: x, top: y })
  useLayoutEffect(() => { const box = ref.current.getBoundingClientRect(); setPosition({ left: Math.min(x, window.innerWidth - box.width - 4), top: Math.min(y, window.innerHeight - box.height - 4) }) }, [x, y])
  useEffect(() => { const close = (event) => { if (!ref.current?.contains(event.target)) onClose() }; window.addEventListener('pointerdown', close, true); return () => window.removeEventListener('pointerdown', close, true) }, [onClose])
  return <div className="ws-menu ws-context" role="menu" ref={ref} style={position}>{entries.map((entry, index) => entry === '-' ? <hr key={index} /> : <button type="button" role="menuitem" key={entry.label} disabled={entry.disabled} onClick={() => { onClose(); entry.run() }}><span />{entry.label}{entry.keys && <kbd>{entry.keys}</kbd>}</button>)}</div>
}

const SHORTCUTS = [['F5', 'Uruchom / kontynuuj'], ['Ctrl+F5', 'Uruchom bez debugowania'], ['Shift+F5', 'Zatrzymaj'], ['Ctrl+Shift+F5', 'Uruchom ponownie'], ['F9', 'Punkt przerwania'], ['F10', 'Przekrocz nad'], ['F11', 'Wkrocz'], ['Shift+F11', 'Wyjdź'], ['Ctrl+Shift+B', 'Kompiluj'], ['F7', 'Kod / projektant'], ['F12', 'Przejdź do definicji'], ['Shift+F12', 'Znajdź odwołania'], ['F2', 'Zmień nazwę'], ['Ctrl+.', 'Szybkie poprawki'], ['Ctrl+Spacja', 'Podpowiedzi'], ['Ctrl+F / Ctrl+H', 'Znajdź / zamień'], ['Ctrl+K, Ctrl+D', 'Formatuj dokument'], ['Ctrl+K, Ctrl+C / U', 'Zakomentuj / odkomentuj'], ['Ctrl+D', 'Powiel wiersz lub kontrolkę'], ['Alt+↑ / ↓', 'Przenieś wiersz'], ['Strzałki', 'Przesuń kontrolkę o 1 px (Shift: 10 px)'], ['Alt podczas przeciągania', 'Wyłącz przyciąganie'], ['Ctrl+kółko', 'Powiększenie projektanta'], ['prop, ctor, cw + Tab', 'Fragmenty kodu']]

function StudioDialog({ dialog, onClose, onAdd, onLine, dotnet }) {
  const [type, setType] = useState(dialog.type || 'class')
  const [name, setName] = useState(TEMPLATES[dialog.type || 'class'].file)
  const [error, setError] = useState('')
  const ref = useRef(null)
  useEffect(() => { const previous = document.activeElement; (ref.current.querySelector('input, [data-first]') || ref.current.querySelector('button'))?.focus(); return () => previous?.focus?.() }, [])
  const submit = (event) => { event.preventDefault(); if (dialog.kind === 'new') { const problem = onAdd(type, name); if (problem) { setError(problem); return } } if (dialog.kind === 'line') onLine(Number(event.target.elements.line.value) || 1); if (dialog.kind === 'confirm') dialog.run(); onClose() }
  const titles = { new: 'Dodaj nowy element', line: 'Przejdź do wiersza', keys: 'Skróty klawiszowe', about: 'Co obsługuje symulacja', confirm: dialog.title }
  return <div className="ws-dialog-layer" onPointerDown={(event) => { if (event.target === event.currentTarget) onClose() }}><form ref={ref} className="ws-dialog" role="dialog" aria-modal="true" aria-label={titles[dialog.kind]} onSubmit={submit} onKeyDown={(event) => { event.stopPropagation(); if (event.key === 'Escape') onClose() }}>
    <h2>{titles[dialog.kind]}</h2>
    {dialog.kind === 'new' && <><div className="ws-templates" role="radiogroup" aria-label="Rodzaj elementu">{Object.entries(TEMPLATES).map(([kind, template]) => <label key={kind}><input type="radio" name="template" checked={type === kind} onChange={() => { setType(kind); setName(template.file); setError('') }} />{template.label}</label>)}</div><label>Nazwa<input value={name} onChange={(event) => setName(event.target.value)} spellCheck={false} /></label>{error && <p className="ws-dialog-error" role="alert">{error}</p>}</>}
    {dialog.kind === 'line' && <label>Numer wiersza<input name="line" type="number" min="1" /></label>}
    {dialog.kind === 'confirm' && <p>{dialog.text}</p>}
    {dialog.kind === 'keys' && <dl className="ws-shortcuts">{SHORTCUTS.map(([keys, text]) => <React.Fragment key={keys}><dt>{keys}</dt><dd>{text}</dd></React.Fragment>)}</dl>}
    {dialog.kind === 'about' && <div className="ws-about"><p><b>Przeglądarka (symulacja)</b> wykonuje C# we własnym interpreterze: klasy, dziedziczenie, rekordy, kolekcje, LINQ, wyjątki, async/await, zdarzenia. Z WPF działają popularne kontrolki, style, szablony, zasoby, wiązania danych, polecenia, wiele okien i timery. Punkty przerwania i praca krokowa działają tylko tutaj.</p><p>Symulacja nie obsługuje między innymi: animacji Storyboard, MultiBinding, RoutedCommand, bibliotek NuGet, baz danych i sieci. Pliki istnieją tylko w pamięci karty przeglądarki.</p><p><b>Windows (.NET)</b> kompiluje projekt prawdziwym SDK i otwiera prawdziwe okno. {dotnet.canRun ? `Wykryto SDK ${dotnet.sdk}.` : dotnet.reason}</p></div>}
    <div className="ws-dialog-buttons">{['new', 'line', 'confirm'].includes(dialog.kind) && <button type="submit" className="ws-primary" data-first>{dialog.kind === 'new' ? 'Dodaj' : dialog.kind === 'line' ? 'Przejdź' : dialog.action}</button>}<button type="button" onClick={onClose}>{['keys', 'about'].includes(dialog.kind) ? 'Zamknij' : 'Anuluj'}</button></div>
  </form></div>
}

