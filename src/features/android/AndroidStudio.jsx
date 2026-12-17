// Środowisko kursu w układzie Android Studio: projekt, edytor, projektant układu, emulator, Logcat i debugger.
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useSplitterValue } from '../../components/useSplitterValue.js'
import './studio/studio.css'
import { AndroidApp, DEVICES, parseFile } from './studio/androidCore.js'
import { analyze, addImport } from './studio/analysis.js'
import { Debugger } from './studio/debugger.js'
import { Emulator, measureText } from './studio/AndroidView.jsx'
import Designer from './studio/Designer.jsx'
import { Icon } from './studio/icons.jsx'
import Attributes from './studio/AttributesPanel.jsx'
import ContextMenu from './studio/ContextMenu.jsx'
import ResourcePicker, { resourceTypes } from './studio/ResourcePicker.jsx'
import { componentMenu, constraintActions, linearActions } from './studio/designMenu.js'
import { convertToConstraint } from './studio/arrange.js'
import { PALETTE, isContainerTag, shortTag, specOf } from './studio/layoutInfo.js'
import { ComponentTree, DebugPanel, Logcat, Palette, Problems, ProjectTree, ResourceManager, Structure, baseName, paletteItem, showValue } from './studio/panels.jsx'
import { ViewMap, containerOf, ensureNamespace, forgetTargets, freeId, idOf, insertEdit, insertView, isConstraintLayout, setAttributes } from './studio/designModel.js'
import { LAYOUT, MAIN, PACKAGE, SOURCE, activity, asList, exportFiles, isImage, linear, onCreate, starterFiles } from './studio/project.js'
import { MANIFEST, ProjectResources, RES, attrOf, parseXml } from './studio/resources.js'
import { applyEdits, nodeAt, nodeAtOffset, pathOf, removeEdit, sourceOf } from '../wpf/studio/xaml.js'
import { readFiles, writeFiles } from './storage.js'
import { download, makeZip } from '../wpf/studio/project.js'

const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback } }
const write = (key, value) => { try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(value)); return true } catch { return false } }
const clean = (text) => String(text ?? '').replace(/\r\n?/g, '\n')
const LAYOUT_KEY = 'android-studio-layout-v1'
const DEFAULTS = { left: 220, right: 330, bottom: 190, split: 46, attributes: 290, palette: 190, autoconnect: false, margin: 0, showAll: false, showMargins: true, fade: false, leftTab: 'project', bottomTab: 'logcat', showLeft: true, showRight: true, showBottom: true, tree: 'android', view: 'split', surface: 'design', device: 'pixel8', dark: false, minimap: false }
const KIND = { class: 'Klasa Kotlina', data: 'Klasa danych', activity: 'Empty Views Activity', layout: 'Plik układu', menu: 'Plik menu', shape: 'Kształt (drawable)', dimens: 'dimens.xml' }
const language = (name) => /\.kts?$/.test(name) ? 'kotlin' : name.endsWith('.xml') ? 'xml' : 'plaintext'
const isLayout = (name) => /\/res\/layout[^/]*\//.test(name)

function loadFiles(item, code) {
  const { changed, removed } = readFiles(item)
  const files = { ...starterFiles(item), ...changed }
  for (const name of removed) delete files[name]
  files[item.main || MAIN] = clean(code)
  return files
}

function Splitter({ direction, onDrag, label }) {
  const start = (event) => { event.preventDefault(); let last = direction === 'x' ? event.clientX : event.clientY; const move = (next) => { const now = direction === 'x' ? next.clientX : next.clientY; onDrag(now - last); last = now }; const stop = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', stop); document.body.classList.remove('as-dragging') }; document.body.classList.add('as-dragging'); window.addEventListener('pointermove', move); window.addEventListener('pointerup', stop) }
  const own = useSplitterValue(direction)
  return <div ref={own} className={`as-splitter as-splitter-${direction}`} role="separator" aria-label={label} aria-orientation={direction === 'x' ? 'vertical' : 'horizontal'} tabIndex={0} onPointerDown={start} onKeyDown={(event) => { const step = { ArrowLeft: -16, ArrowUp: -16, ArrowRight: 16, ArrowDown: 16 }[event.key]; if (step) { event.preventDefault(); onDrag(step) } }} />
}
function Menus({ menus }) {
  const [open, setOpen] = useState(null)
  const ref = useRef(null)
  useEffect(() => { if (open === null) return undefined; const close = (event) => { if (event.key === 'Escape' || (event.type === 'pointerdown' && !ref.current?.contains(event.target))) setOpen(null) }; window.addEventListener('pointerdown', close); window.addEventListener('keydown', close); return () => { window.removeEventListener('pointerdown', close); window.removeEventListener('keydown', close) } }, [open])
  return <nav className="as-menus" ref={ref} aria-label="Menu">{menus.map(([label, entries]) => <div key={label}><button type="button" aria-haspopup="true" aria-expanded={open === label} onClick={() => setOpen(open === label ? null : label)} onMouseEnter={() => open !== null && setOpen(label)}>{label}</button>{open === label && <div className="as-menu" role="menu">{entries.map((entry, index) => entry === '-' ? <hr key={index} /> : <button type="button" role="menuitem" key={entry.label} disabled={entry.disabled} onClick={() => { setOpen(null); entry.run() }}><span>{entry.label}{entry.note && <small>{entry.note}</small>}</span>{entry.keys && <kbd>{entry.keys}</kbd>}</button>)}</div>}</div>)}</nav>
}

export default function AndroidStudio({ item, code, updateCode, onFiles, autocomplete = true }) {
  const main = item.main || MAIN
  const [files, setFiles] = useState(() => loadFiles(item, code))
  const [layout, setLayoutState] = useState(() => ({ ...DEFAULTS, ...read(LAYOUT_KEY, {}) }))
  const opening = item.open?.length ? item.open : [main, ...(isLayout(main) ? [MAIN] : [LAYOUT])]
  const [tabs, setTabs] = useState(() => opening.filter((name) => name in starterFiles(item)))
  const [active, setActive] = useState(main)
  const [analysis, setAnalysis] = useState(null)
  const [editorApi, setEditorApi] = useState(null)
  const [editorError, setEditorError] = useState('')
  const [editorReady, setEditorReady] = useState(false)
  const [caret, setCaret] = useState([1, 1])
  const [selection, setSelection] = useState([])
  const [constraint, setConstraint] = useState(null)
  const [baseline, setBaseline] = useState(null)
  const [designHost, setDesignHost] = useState(null)
  const [zoom, setZoom] = useState(0)
  const [landscape, setLandscape] = useState(false)
  const [breakpoints, setBreakpoints] = useState(() => read(`android-breakpoints-${item.id}`, []))
  const [watches, setWatches] = useState([])
  const [logs, setLogs] = useState([])
  const [output, setOutput] = useState([])
  const [session, setSession] = useState(null)
  const [paused, setPaused] = useState(null)
  const [frame, setFrame] = useState(0)
  const [, setTick] = useState(0)
  const [saved, setSaved] = useState(true)
  const [dialog, setDialog] = useState(null)
  const [context, setContext] = useState(null)
  const [fullscreen, setFullscreen] = useState(false)
  const [notice, setNotice] = useState('')
  const [library, setLibrary] = useState(null)

  const root = useRef(null)
  const host = useRef(null)
  const editor = useRef(null)
  const models = useRef(new Map())
  const views = useRef(new Map())
  const marks = useRef(null)
  const reveal = useRef(null)
  const latest = useRef({})
  const clipboard = useRef('')
  const stage = useRef(null)
  const phone = useRef(null)
  const [stageSize, setStageSize] = useState([400, 500])
  const [phoneSize, setPhoneSize] = useState([300, 600])

  const setLayout = useCallback((change) => setLayoutState((current) => { const next = { ...current, ...(typeof change === 'function' ? change(current) : change) }; write(LAYOUT_KEY, next); return next }), [])
  const list = useMemo(() => asList(files), [files])
  const device = DEVICES.find((entry) => entry.id === layout.device) || DEVICES[0]
  const text = files[active] ?? ''
  const designing = isLayout(active)
  const parsed = useMemo(() => designing ? parseXml(text) : null, [designing, text])
  const problems = analysis?.problems || []
  const errors = problems.filter((entry) => entry.severity === 'error')
  const res = analysis?.res || null

  // --- pliki ---
  const store = useCallback((next) => {
    const base = starterFiles(item)
    const changed = Object.fromEntries(Object.entries(next).filter(([name, content]) => name !== main && base[name] !== content))
    const removed = Object.keys(base).filter((name) => !(name in next))
    setSaved(writeFiles(item, { changed, removed }))
  }, [item, main])
  // Źródłem prawdy jest ref, bo szybkie pisanie wyprzedza stan Reacta.
  const change = useCallback((name, content) => {
    const current = latest.current.files
    if (current[name] === content) return
    const next = { ...current, [name]: content }
    latest.current.files = next
    setFiles(next)
    if (name === main) updateCode(content); else store(next)
  }, [main, store, updateCode])
  const replaceAll = useCallback((next) => { latest.current.files = next; setFiles(next); store(next); if (next[main] !== undefined) updateCode(next[main]) }, [main, store, updateCode])
  if (latest.current.files === undefined) latest.current.files = files
  useEffect(() => { onFiles?.(list) }, [list, onFiles])
  useEffect(() => { let live = true; const timer = setTimeout(() => { if (live) { try { setAnalysis(analyze(list)) } catch (error) { console.error(error) } } }, analysis ? 250 : 0); return () => { live = false; clearTimeout(timer) } }, [list]) // eslint-disable-line react-hooks/exhaustive-deps -- tylko po zmianie plików
  useEffect(() => { write(`android-breakpoints-${item.id}`, breakpoints.length ? breakpoints : null) }, [breakpoints, item.id])

  // --- edytor ---
  useEffect(() => { let live = true; import('./studio/monacoSetup.js').then((module) => { if (live) setEditorApi(module) }, (error) => { if (live) setEditorError(error.message) }); return () => { live = false } }, [])
  const themeName = () => `android-${['light', 'oled'].includes(document.documentElement.dataset.theme) ? document.documentElement.dataset.theme : 'dark'}`
  useEffect(() => {
    if (!editorApi || !host.current) return undefined
    const { monaco } = editorApi
    const instance = monaco.editor.create(host.current, { theme: themeName(), automaticLayout: true, fontFamily: '"JetBrains Mono", "Cascadia Mono", Consolas, monospace', fontSize: 13, lineHeight: 20, glyphMargin: true, tabSize: 4, insertSpaces: true, detectIndentation: false, minimap: { enabled: false }, scrollBeyondLastLine: false, fixedOverflowWidgets: true, suggestSelection: 'first', wordBasedSuggestions: 'off', renderLineHighlight: 'all', linkedEditing: true, bracketPairColorization: { enabled: false }, quickSuggestions: { other: true, strings: true, comments: false }, lightbulb: { enabled: 'on' }, ariaLabel: 'Edytor kodu', 'semanticHighlighting.enabled': false, colorDecorators: true, links: false, padding: { top: 6 } })
    editor.current = instance
    marks.current = instance.createDecorationsCollection()
    const { KeyMod: M, KeyCode: C } = monaco
    const bind = (id, label, keybindings, run) => instance.addAction({ id, label, keybindings, run })
    bind('as.format', 'Reformat Code', [M.CtrlCmd | M.Alt | C.KeyL], () => latest.current.format())
    bind('as.duplicate', 'Duplicate Line', [M.CtrlCmd | C.KeyD], (own) => own.trigger('as', 'editor.action.copyLinesDownAction'))
    bind('as.delete', 'Delete Line', [M.CtrlCmd | C.KeyY], (own) => own.trigger('as', 'editor.action.deleteLines'))
    bind('as.rename', 'Rename…', [M.Shift | C.F6], (own) => own.trigger('as', 'editor.action.rename'))
    bind('as.fix', 'Show Context Actions', [M.Alt | C.Enter], (own) => own.trigger('as', 'editor.action.quickFix'))
    bind('as.definition', 'Go to Declaration', [M.CtrlCmd | C.KeyB], (own) => own.trigger('as', 'editor.action.revealDefinition'))
    bind('as.usages', 'Find Usages', [M.Alt | C.F7], (own) => own.trigger('as', 'editor.action.goToReferences'))
    bind('as.params', 'Parameter Info', [M.CtrlCmd | C.KeyP], (own) => own.trigger('as', 'editor.action.triggerParameterHints'))
    instance.onDidChangeCursorPosition((event) => { setCaret([event.position.lineNumber, event.position.column]); if (event.source !== 'api') latest.current.caretMoved?.(event.position) })
    instance.onMouseDown((event) => { if ([monaco.editor.MouseTargetType.GUTTER_GLYPH_MARGIN, monaco.editor.MouseTargetType.GUTTER_LINE_NUMBERS].includes(event.target.type)) latest.current.toggleBreakpoint(event.target.position.lineNumber) })
    // Zamykający znacznik po wpisaniu „>”.
    instance.onDidType((typed) => { const model = instance.getModel(); if (typed !== '>' || model?.getLanguageId() !== 'xml') return; const position = instance.getPosition(); const offset = model.getOffsetAt(position); const value = model.getValue(); const match = /<([\w.]+)(?:"[^"]*"|[^"<>])*[^/]?>$/.exec(value.slice(0, offset)); if (match && !/\/>$/.test(match[0]) && parseXml(value).errors.length) { instance.executeEdits('as', [{ range: new monaco.Range(position.lineNumber, position.column, position.lineNumber, position.column), text: `</${match[1]}>` }]); instance.setPosition(position) } })
    const observer = new MutationObserver(() => monaco.editor.setTheme(themeName()))
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    // Zmiana nazwy może objąć plik, którego nie ma w edytorze, dlatego modele mają wszystkie pliki tekstowe.
    const own = models.current
    setEditorReady(true)
    return () => { setEditorReady(false); observer.disconnect(); instance.dispose(); editor.current = null; for (const entry of own.values()) entry.model.dispose(); own.clear() }
  }, [editorApi]) // eslint-disable-line react-hooks/exhaustive-deps -- edytor powstaje raz
  useEffect(() => { editor.current?.updateOptions({ minimap: { enabled: layout.minimap }, quickSuggestions: autocomplete ? { other: true, strings: true, comments: false } : false, suggestOnTriggerCharacters: autocomplete }) }, [editorReady, layout.minimap, autocomplete])
  useLayoutEffect(() => {
    if (!editorReady) return
    const { monaco } = editorApi
    for (const [name, content] of Object.entries(files)) {
      if (isImage(name)) continue
      let entry = models.current.get(name)
      if (!entry) {
        const uri = monaco.Uri.from({ scheme: 'android', path: `/${item.id}/${name}` })
        monaco.editor.getModel(uri)?.dispose()
        const model = monaco.editor.createModel(content, language(name), uri)
        model.setEOL(0)
        model.updateOptions({ bracketColorizationOptions: { enabled: false, independentColorPoolPerBracketType: false } })
        entry = { model, last: content }
        model.onDidChangeContent((event) => { entry.last = model.getValue(); latest.current.shift?.(name, event); change(name, entry.last) })
        models.current.set(name, entry)
      } else if (content !== entry.last) { entry.model.pushEditOperations([], [{ range: entry.model.getFullModelRange(), text: content }], () => null) }
    }
    for (const [name, entry] of models.current) if (!(name in files)) { entry.model.dispose(); models.current.delete(name) }
    const instance = editor.current
    const current = models.current.get(active)?.model || null
    if (instance.getModel() !== current) { const previous = instance.getModel(); if (previous && !previous.isDisposed()) views.current.set(previous.uri.toString(), instance.saveViewState()); instance.setModel(current); const state = current && views.current.get(current.uri.toString()); if (state) instance.restoreViewState(state) }
    if (reveal.current?.file === active && current) { const { line, column = 1 } = reveal.current; reveal.current = null; instance.setPosition({ lineNumber: line, column }); instance.revealLineInCenterIfOutsideViewport(line); instance.focus() }
  }, [editorReady, editorApi, files, active, item.id, change])
  useEffect(() => {
    if (!editorReady) return
    const { monaco, studio } = editorApi
    Object.assign(studio, { files: list, problems, fixes: fixesFor, open: ({ library: own }) => setLibrary(own), evaluate: paused ? (word) => { try { return showValue(paused.rt, paused.rt.evaluate(word, [...paused.frames].reverse()[frame])) } catch { return null } } : null })
    for (const [name, entry] of models.current) monaco.editor.setModelMarkers(entry.model, 'android', problems.filter((problem) => problem.file === name).map((problem) => ({ severity: problem.severity === 'error' ? monaco.MarkerSeverity.Error : monaco.MarkerSeverity.Warning, message: problem.message, startLineNumber: problem.line, startColumn: problem.column, endLineNumber: problem.end.line, endColumn: problem.end.column, tags: ['UNUSED_VARIABLE', 'UNREACHABLE_CODE'].includes(problem.code) ? [1] : [] })))
  })
  useEffect(() => {
    if (!editorReady || !marks.current) return
    const { monaco } = editorApi
    const own = breakpoints.filter((entry) => entry.file === active).map((entry) => ({ range: new monaco.Range(entry.line, 1, entry.line, 1), options: { isWholeLine: true, className: 'as-line-breakpoint', glyphMarginClassName: `as-glyph ${entry.enabled === false ? 'as-glyph-off' : ''}`, glyphMarginHoverMessage: { value: entry.condition ? `Warunek: ${entry.condition}` : 'Punkt przerwania' } } }))
    if (paused && baseName(active) === paused.file) own.push({ range: new monaco.Range(paused.line, 1, paused.line, 1), options: { isWholeLine: true, className: 'as-line-current', glyphMarginClassName: 'as-glyph-current' } })
    marks.current.set(own)
  }, [editorReady, editorApi, breakpoints, active, paused])

  const openFile = (name, position = null) => {
    if (!(name in latest.current.files)) return
    setTabs((current) => current.includes(name) ? current : [...current, name])
    if (name !== latest.current.active) setSelection([])
    if (position) { if (isLayout(name) && layout.view === 'design') setLayout({ view: 'split' }); if (name === latest.current.active && editor.current) setTimeout(() => { editor.current.setPosition({ lineNumber: position.line, column: position.column || 1 }); editor.current.revealLineInCenterIfOutsideViewport(position.line); editor.current.focus() }, 0); else reveal.current = { file: name, ...position } }
    setActive(name)
  }
  const closeTab = (name) => { const next = tabs.filter((entry) => entry !== name); setTabs(next); if (active === name) { setActive(next.at(-1) || ''); setSelection([]) } }
  const pathFor = (short) => Object.keys(latest.current.files).find((name) => baseName(name) === short)
  // Edycje z projektanta trafiają do modelu, więc Ctrl+Z cofa je jak zwykłe pisanie.
  function edit(name, edits) {
    if (!edits.length) return latest.current.files[name]
    const before = latest.current.files[name]
    const next = applyEdits(before, edits)
    const model = models.current.get(name)?.model
    if (model) { const at = (offset) => model.getPositionAt(offset); model.pushStackElement(); model.pushEditOperations([], edits.map((entry) => { const s = at(entry.s); const e = at(entry.e); return { range: { startLineNumber: s.lineNumber, startColumn: s.column, endLineNumber: e.lineNumber, endColumn: e.column }, text: entry.text } }), () => null); model.pushStackElement() } else change(name, next)
    return next
  }
  const format = () => { const formatted = editorApi?.formatText(active, text); if (formatted !== undefined && formatted !== text) edit(active, [{ s: 0, e: text.length, text: formatted }]) }

  // --- szybkie poprawki ---
  function fixesFor(problem) {
    const name = problem.file
    const own = latest.current.files[name] ?? ''
    if (problem.importPath) return [{ title: `Import ${problem.importPath}`, run: () => { const added = addImport(latest.current.files[name], problem.importPath); if (added) { const lines = latest.current.files[name].split('\n').slice(0, added.line).join('\n'); edit(name, [{ s: added.line ? lines.length + 1 : 0, e: added.line ? lines.length + 1 : 0, text: added.text }]) } } }]
    if (problem.implement) return [{ title: 'Implement members', run: () => { const { node } = problem; const at = node.bodyE ? node.bodyE - 1 : null; const base = /^[ \t]*/.exec(own.slice(own.lastIndexOf('\n', node.s - 1) + 1))[0]; const body = problem.implement.map((stub) => `\n${stub.split('\n').map((line) => `${base}    ${line}`).join('\n')}\n`).join(''); edit(name, at !== null ? [{ s: at, e: at, text: `${body}${base}` }] : [{ s: node.e, e: node.e, text: ` {${body}${base}}` }]) } }]
    if (problem.manifest) return [{ title: 'Dodaj do AndroidManifest.xml', run: () => register(problem.manifest) }]
    if (problem.missing?.type === 'string' || problem.missing?.type === 'color') return [{ title: `Utwórz @${problem.missing.type}/${problem.missing.name}`, run: () => addValue(problem.missing.type, problem.missing.name, problem.missing.type === 'color' ? '#FF6750A4' : problem.missing.name) }]
    const size = /Brakuje atrybutu android:(layout_(?:width|height))/.exec(problem.message)?.[1]
    if (size) return [{ title: `Dodaj android:${size}`, run: () => { const { root: top } = parseXml(latest.current.files[name]); const node = nodeAtOffset(top, problem.s); if (node) edit(name, setAttributes(latest.current.files[name], node, { [size]: 'wrap_content' })) } }]
    return []
  }
  function register(name) { const { root: top } = parseXml(latest.current.files[MANIFEST]); const application = top?.children.find((node) => node.name === 'application'); if (application) edit(MANIFEST, insertEdit(latest.current.files[MANIFEST], application, `<activity\n    android:name=".${name}"\n    android:exported="false" />`)) }
  function addValue(type, name, value) { const file = `${RES}values/${{ string: 'strings', color: 'colors', dimen: 'dimens' }[type]}.xml`; if (!latest.current.files[file]) { const next = { ...latest.current.files, [file]: `<resources>\n    <${type} name="${name}">${value}</${type}>\n</resources>\n` }; replaceAll(next); openFile(file); return } const { root: top } = parseXml(latest.current.files[file]); if (top) edit(file, insertEdit(latest.current.files[file], top, `<${type} name="${name}">${value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/'/g, "\\'")}</${type}>`)) }

  // --- projektant ---
  const nodes = parsed?.root && !parsed.errors.length ? selection.map((path) => nodeAt(parsed.root, path)).filter(Boolean) : []
  const [primary] = nodes
  // Zmiana układu z projektanta to jeden krok cofania, razem z brakującymi przestrzeniami nazw.
  const designEdit = (edits) => {
    let next = applyEdits(text, edits)
    const { root: top, errors: broken } = parseXml(next)
    if (top && !broken.length) next = applyEdits(next, ensureNamespace(next, top))
    if (next === text) return text
    let s = 0
    while (s < text.length && text[s] === next[s]) s += 1
    let e = 0
    while (e < text.length - s && e < next.length - s && text[text.length - 1 - e] === next[next.length - 1 - e]) e += 1
    edit(active, [{ s, e: text.length - e, text: next.slice(s, next.length - e) }])
    return next
  }
  const changeEdits = (changes) => [...changes].flatMap(([path, values]) => { const node = nodeAt(parsed.root, path); return node ? setAttributes(text, node, values) : [] })
  const applyChanges = (changes) => { if (parsed?.root && !parsed.errors.length) designEdit(changeEdits(changes)) }
  const viewMap = useMemo(() => new ViewMap(designHost), [designHost])
  const selectIn = (next, test) => { const { root: top } = parseXml(next); let found = null; const visit = (node) => { if (test(node)) found = node; node.children.forEach(visit) }; if (top) visit(top); setConstraint(null); setSelection(found ? [pathOf(found)] : []) }
  const insert = (key, place = {}) => {
    if (!parsed?.root || parsed.errors.length) { setNotice('Popraw błędy w XML, zanim dodasz widok.'); return }
    const container = place.container || containerOf(primary || parsed.root)
    if (!container) { setNotice('Ten widok nie może zawierać innych. Zaznacz kontener, np. LinearLayout.'); return }
    const view = paletteItem(key)
    // Obraz i <include> wymagają zasobu, więc najpierw otwiera się okno Pick a Resource.
    if (view.pick && !place.values?.[view.pick]) { setDialog({ type: 'resource', types: resourceTypes(view.pick, specOf(view.pick)), done: (value) => latest.current.insert(key, { ...place, container: undefined, at: pathOf(container), before: undefined, beforeAt: place.before ? pathOf(place.before) : null, values: { ...place.values, [view.pick]: value } }) }); return }
    const { edits, id } = insertView(text, place.at !== undefined ? nodeAt(parsed.root, place.at) : container, view, { ...place, before: place.beforeAt ? nodeAt(parsed.root, place.beforeAt) : place.before || null })
    const known = new Set([...text.matchAll(/android:id="@\+id\/([\w.]+)"/g)].map((match) => match[1]))
    const next = designEdit([...edits, ...(place.extra ? changeEdits(place.extra) : [])])
    const parent = place.at ?? pathOf(container)
    if (id && !known.has(id)) selectIn(next, (node) => attrOf(node, 'android:id') === `@+id/${id}`)
    else { const top = parseXml(next).root; const own = nodeAt(top, parent); const before = place.beforeAt ?? (place.before ? pathOf(place.before) : null); setConstraint(null); setSelection(own?.children.length ? [before || pathOf(own.children.at(-1))] : []) }
  }
  latest.current.insert = insert
  const command = (name, payload) => {
    const movable = nodes.filter((node) => node.parent)
    setConstraint(null)
    if (name === 'undo' || name === 'redo') { models.current.get(active)?.model[name](); setSelection([]); return }
    if (name === 'move') { const next = designEdit(payload.edits); if (payload.id) selectIn(next, (node) => attrOf(node, 'android:id') === payload.id); else setSelection([]); return }
    if (name === 'selectAll') { if (parsed?.root) setSelection(parsed.root.children.map(pathOf)); return }
    if ((name === 'copy' || name === 'cut') && movable.length) { clipboard.current = movable.map((node) => sourceOf(text, node)).join('\n'); navigator.clipboard?.writeText(clipboard.current).catch(() => {}) }
    if ((name === 'delete' || name === 'cut') && movable.length) {
      const gone = movable.filter((node) => !movable.some((other) => other !== node && other.start < node.start && other.end > node.end))
      const names = new Set(gone.map(idOf).filter(Boolean))
      // Połączenia innych widoków z usuwanym też znikają.
      const left = new Map()
      for (const container of new Set(gone.map((node) => node.parent))) if (isConstraintLayout(container)) for (const node of container.children) if (!gone.includes(node)) { const values = forgetTargets(node, viewMap.box(node) || { x: 0, y: 0 }, names); if (Object.keys(values).length) left.set(pathOf(node), values) }
      designEdit([...gone.flatMap((node) => removeEdit(text, node)), ...changeEdits(left)])
      setSelection([])
    }
    if (name === 'paste' || name === 'duplicate') {
      const snippet = name === 'duplicate' ? movable.map((node) => sourceOf(text, node)).join('\n') : clipboard.current
      const container = name === 'duplicate' ? movable[0]?.parent : containerOf(primary || parsed?.root)
      if (!snippet || !container) return
      let renamed = snippet
      if (payload !== 'ids') {
        let used = text + snippet
        const names = new Map()
        for (const [, id] of snippet.matchAll(/android:id="@\+id\/([\w.]+)"/g)) { if (!new RegExp(`android:id="@\\+id/${id}"`).test(text)) continue; const next = freeId(used, id.replace(/\d+$/, '') || id); names.set(id, next); used += ` @+id/${next}` }
        renamed = snippet.replace(/@(\+?)id\/([\w.]+)/g, (token, plus, id) => names.has(id) ? `@${plus}id/${names.get(id)}` : token)
      }
      designEdit(insertEdit(text, container, renamed))
    }
    if (name === 'wrap' && movable.length) { const [first] = movable; const inner = sourceOf(text, first); designEdit([{ s: first.start, e: first.end, text: `<${payload}\n    android:layout_width="match_parent"\n    android:layout_height="wrap_content"${payload === 'LinearLayout' ? '\n    android:orientation="vertical"' : ''}>\n${inner.split('\n').map((line) => `    ${line}`).join('\n')}\n</${payload}>`.split('\n').map((line, index) => index ? `${/^[ \t]*/.exec(text.slice(text.lastIndexOf('\n', first.start - 1) + 1))[0]}${line}` : line).join('\n') }]); setSelection([]) }
  }
  const menuContext = (paths = selection) => ({ text, nodes: parsed?.root && !parsed.errors.length ? paths.map((path) => nodeAt(parsed.root, path)).filter(Boolean) : [], map: viewMap, margin: layout.margin, apply: applyChanges, insert, baseline, setBaseline })
  // Zamiana znacznika bez zmiany atrybutów i dzieci.
  const convertView = (node) => setDialog({ type: 'prompt', title: 'Convert view', label: 'Nowy znacznik', value: node.name, action: 'Apply', options: [...new Set(PALETTE.flatMap((group) => group.items.map((entry) => entry.tag)))].filter((tag) => tag !== 'include' && tag !== node.name && (!node.children.length || isContainerTag(tag))), run: (tag) => { if (!/^[A-Za-z][\w.]*$/.test(tag)) return 'Wpisz nazwę widoku, np. Button.'; const edits = [{ s: node.nameStart, e: node.nameEnd, text: tag }]; if (!node.selfClosing) { const at = text.lastIndexOf('</', node.end); edits.push({ s: at + 2, e: at + 2 + node.name.length, text: tag }) } designEdit(edits); return '' } })
  const extractLayout = (node) => setDialog({ type: 'prompt', title: 'Extract Layout', label: 'Nazwa pliku', value: '', placeholder: 'naglowek', action: 'OK', run: (name) => {
    if (!/^[a-z][a-z0-9_]*$/.test(name)) return 'Nazwa pliku może mieć tylko małe litery, cyfry i znak _.'
    const file = `${RES}layout/${name}.xml`
    if (file in latest.current.files) return `Plik ${name}.xml już istnieje.`
    let code = sourceOf(text, node)
    const own = parseXml(code).root
    code = applyEdits(code, [{ s: own.nameEnd, e: own.nameEnd, text: ' xmlns:android="http://schemas.android.com/apk/res/android"' }])
    code = applyEdits(code, ensureNamespace(code, parseXml(code).root))
    const place = node.attrs.filter((entry) => /^(android:id|android:layout_|app:layout_|tools:layout_editor)/.test(entry.name)).map((entry) => `\n    ${entry.name}="${text.slice(entry.valueStart, entry.valueEnd)}"`).join('')
    const line = text.slice(text.lastIndexOf('\n', node.start - 1) + 1, node.start)
    const next = applyEdits(text, [{ s: node.start, e: node.end, text: `<include\n    layout="@layout/${name}"${place} />`.replace(/\n/g, `\n${/^[ \t]*/.exec(line)[0]}`) }])
    replaceAll({ ...latest.current.files, [file]: `<?xml version="1.0" encoding="utf-8"?>\n${code}\n`, [active]: next })
    return ''
  } })
  const extractStyle = (node) => setDialog({ type: 'prompt', title: 'Extract Android Style', label: 'Nazwa stylu', value: '', placeholder: 'MojStyl', action: 'OK', run: (name) => {
    if (!/^[A-Z][\w.]*$/.test(name)) return 'Nazwa stylu musi zaczynać się wielką literą i zawierać tylko litery, cyfry, kropkę i znak _.'
    const moved = node.attrs.filter((entry) => /^(android|app):/.test(entry.name) && !/:(id|text|contentDescription|onClick|layout_\w+|orientation|srcCompat|src)$/.test(entry.name))
    const file = [`${RES}values/styles.xml`, `${RES}values/themes.xml`].find((entry) => entry in latest.current.files) || `${RES}values/styles.xml`
    const source = latest.current.files[file] || '<resources>\n</resources>\n'
    const top = parseXml(source).root
    if (!top) return 'Popraw błędy w pliku stylów.'
    if (top.children.some((entry) => attrOf(entry, 'name') === name)) return `Styl ${name} już istnieje.`
    const before = attrOf(node, 'style')
    const code = `<style name="${name}"${before?.startsWith('@style/') ? ` parent="${before.slice(7)}"` : ''}>\n${moved.map((entry) => `    <item name="${entry.name.replace(/^app:/, '')}">${text.slice(entry.valueStart, entry.valueEnd)}</item>`).join('\n')}\n</style>`
    replaceAll({ ...latest.current.files, [file]: applyEdits(source, insertEdit(source, top, code)), [active]: applyEdits(text, setAttributes(text, node, { ...Object.fromEntries(moved.map((entry) => [entry.name, null])), style: `@style/${name}` })) })
    return ''
  } })
  const zoomTo = (node) => { const box = viewMap.box(node); if (!box) return; const next = Math.max(0.2, Math.min(2.5, Math.min((stageSize[0] - 60) / box.w, (stageSize[1] - 60) / box.h))); setZoom(next); setTimeout(() => stage.current?.querySelector('.as-selection')?.scrollIntoView({ block: 'center', inline: 'center' }), 60) }
  const showDesignMenu = (event, paths) => setContext({ x: event.clientX, y: event.clientY, entries: componentMenu(menuContext(paths || selection), { command, convert: convertView, toConstraint: (node) => { const next = convertToConstraint(text, node, viewMap); designEdit([{ s: 0, e: text.length, text: next }]) }, extractLayout, extractStyle, zoom: zoomTo, goToXml: (node) => { if (layout.view === 'design') setLayout({ view: 'split' }); openFile(active, { line: node.line }) }, pasted: Boolean(clipboard.current) }) })
  const showMenu = (event, entries) => { const box = event.currentTarget.getBoundingClientRect(); setContext({ x: box.left, y: box.bottom + 2, entries }) }
  latest.current.caretMoved = (position) => { if (!designing || layout.view === 'design' || !parsed?.root || parsed.errors.length) return; const model = editor.current.getModel(); const node = nodeAtOffset(parsed.root, model.getOffsetAt(position)); if (node) setSelection([pathOf(node)]) }
  const selectNodes = (paths) => { setSelection(paths); setConstraint(null); const node = paths.length === 1 && parsed?.root && !parsed.errors.length ? nodeAt(parsed.root, paths[0]) : null; if (node && layout.view === 'split') editor.current?.revealLineInCenterIfOutsideViewport(node.line) }

  // --- punkty przerwania ---
  latest.current.toggleBreakpoint = (line) => { if (!active.endsWith('.kt')) return; setBreakpoints((current) => current.some((entry) => entry.file === active && entry.line === line) ? current.filter((entry) => !(entry.file === active && entry.line === line)) : [...current, { file: active, line }]) }
  latest.current.shift = (name, event) => { for (const part of event.changes) { const added = part.text.split('\n').length - 1; const removed = part.range.endLineNumber - part.range.startLineNumber; if (added !== removed) setBreakpoints((current) => current.map((entry) => entry.file === name && entry.line > part.range.startLineNumber ? { ...entry, line: Math.max(1, entry.line + added - removed) } : entry)) } }
  useEffect(() => { session?.debugger?.set(breakpoints.map((entry) => ({ ...entry, file: baseName(entry.file) }))) }, [breakpoints, session])

  // --- uruchamianie ---
  const stop = () => { latest.current.app?.stop('stopped'); setPaused(null) }
  useEffect(() => () => { const { app } = latest.current; if (app) { app.hooks = {}; app.stop('stopped') } }, [])
  const build = () => {
    const current = asList(latest.current.files)
    const result = analyze(current)
    setAnalysis(result)
    const broken = result.problems.filter((entry) => entry.severity === 'error')
    const steps = ['> Task :app:preBuild UP-TO-DATE', '> Task :app:mergeDebugResources', '> Task :app:processDebugResources']
    if (broken.length) { setOutput([...steps, broken.some((entry) => entry.file.endsWith('.kt')) ? '> Task :app:compileDebugKotlin FAILED' : '> Task :app:processDebugResources FAILED', '', ...broken.slice(0, 30).map((entry) => `e: ${entry.file}:${entry.line}:${entry.column} ${entry.message}`), '', 'BUILD FAILED']); setLayout({ showBottom: true, bottomTab: 'build' }); return null }
    setOutput([...steps, '> Task :app:compileDebugKotlin', '> Task :app:packageDebug', '> Task :app:assembleDebug', '', 'BUILD SUCCESSFUL'])
    return current
  }
  const run = (debug = false) => {
    stop()
    const current = build()
    if (!current) return
    setLogs([])
    setFrame(0)
    let queued = false
    const render = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; setTick((value) => value + 1) }) }
    const own = debug ? new Debugger(breakpoints.map((entry) => ({ ...entry, file: baseName(entry.file) }))) : null
    const key = `android-data-${item.id}`
    try {
      const app = new AndroidApp(current, { device, dark: layout.dark, measureText, debug: own, storage: read(key, null), landscape: false, hooks: { render, log: (entry) => setLogs((before) => [...before, entry].slice(-2000)), storage: (data) => write(key, data), crash: () => { setLayout({ showBottom: true, bottomTab: 'logcat' }); render() }, exit: render, paused: (state) => { setPaused(state); setFrame(0); if (state) { setLayout({ showBottom: true, bottomTab: 'debug' }); const name = pathFor(state.file); if (name) openFile(name, { line: state.line }) } render() } } })
      latest.current.app = app
      setSession({ app, debugger: own, files: current })
      setLayout({ showRight: true, ...(debug ? {} : { bottomTab: layout.bottomTab !== 'logcat' ? 'logcat' : layout.bottomTab }) })
      app.start()
      render()
    } catch (error) { setOutput((before) => [...before, '', error.message]); setLayout({ showBottom: true, bottomTab: 'build' }) }
  }
  const running = session?.app?.state === 'running'
  const stale = running && session.files.some((file) => latest.current.files[file.name] !== file.content)
  const resume = (kind) => { if (paused) latest.current.app.resume(kind) }
  const wipe = () => { write(`android-data-${item.id}`, null); setNotice('Dane aplikacji zostały usunięte.'); if (running) run(Boolean(session.debugger)) }
  useEffect(() => { const app = latest.current.app; if (app && app.state === 'running' && app.dark !== layout.dark) { app.configure({ dark: layout.dark }) } }, [layout.dark])

  // --- pliki: nowe, usuwanie, zasoby, eksport ---
  const create = ({ kind, name }) => {
    const current = latest.current.files
    const title = name.trim()
    const kotlin = ['class', 'data', 'activity'].includes(kind)
    if (kind !== 'dimens' && !(kotlin ? /^[A-Z]\w*$/ : /^[a-z][a-z0-9_]*$/).test(title)) return kotlin ? 'Nazwa klasy musi zaczynać się wielką literą i zawierać tylko litery i cyfry.' : 'Nazwa pliku zasobu może mieć tylko małe litery, cyfry i znak _.'
    const added = {}
    if (kind === 'class') added[`${SOURCE}${title}.kt`] = `package ${PACKAGE}\n\nclass ${title} {\n}\n`
    if (kind === 'data') added[`${SOURCE}${title}.kt`] = `package ${PACKAGE}\n\ndata class ${title}(\n    val nazwa: String\n)\n`
    if (kind === 'activity') { const view = `activity_${title.replace(/Activity$/, '').replace(/([a-z\d])([A-Z])/g, '$1_$2').toLowerCase() || 'nowa'}`; added[`${SOURCE}${title}.kt`] = activity([], onCreate('', view), { name: title }); added[`${RES}layout/${view}.xml`] = linear('').replace('.MainActivity', `.${title}`) }
    if (kind === 'layout') added[`${RES}layout/${title}.xml`] = linear('').replace('\n    tools:context=".MainActivity"', '').replace('\n    xmlns:tools="http://schemas.android.com/tools"', '')
    if (kind === 'menu') added[`${RES}menu/${title}.xml`] = '<?xml version="1.0" encoding="utf-8"?>\n<menu xmlns:android="http://schemas.android.com/apk/res/android">\n    <item\n        android:id="@+id/ustawienia"\n        android:title="Ustawienia" />\n</menu>\n'
    if (kind === 'shape') added[`${RES}drawable/${title}.xml`] = '<?xml version="1.0" encoding="utf-8"?>\n<shape xmlns:android="http://schemas.android.com/apk/res/android"\n    android:shape="rectangle">\n    <solid android:color="#FFEADDFF" />\n    <corners android:radius="16dp" />\n</shape>\n'
    if (kind === 'dimens') added[`${RES}values/dimens.xml`] = '<resources>\n    <dimen name="margines">16dp</dimen>\n</resources>\n'
    const taken = Object.keys(added).find((file) => file in current)
    if (taken) return `Plik ${baseName(taken)} już istnieje.`
    replaceAll({ ...current, ...added })
    if (kind === 'activity') register(title)
    setTimeout(() => openFile(Object.keys(added)[0]), 0)
    return ''
  }
  const importImages = async (images) => { const added = {}; for (const image of images) { if (image.size > 1500000) { setNotice(`${image.name} ma ponad 1,5 MB. Zmniejsz obraz i spróbuj ponownie.`); continue } const name = image.name.replace(/\.[^.]+$/, '').toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9_]+/g, '_').replace(/^[^a-z]+/, 'obraz_'); const url = await new Promise((done) => { const reader = new FileReader(); reader.onload = () => done(reader.result); reader.readAsDataURL(image) }); added[`${RES}drawable/${name}.${image.name.split('.').pop().toLowerCase()}`] = url } if (Object.keys(added).length) replaceAll({ ...latest.current.files, ...added }) }
  const remove = (name) => { const next = { ...latest.current.files }; delete next[name]; replaceAll(next); closeTab(name) }
  const reset = () => { stop(); writeFiles(item, null); const next = starterFiles(item); latest.current.files = next; setFiles(next); updateCode(next[main]); setBreakpoints([]); setSelection([]) }
  const exportZip = () => download('MojaAplikacja.zip', makeZip(exportFiles(asList(latest.current.files))), 'application/zip')

  // --- rozmiary podglądu ---
  useEffect(() => { const observer = new ResizeObserver((entries) => { for (const entry of entries) { const size = [entry.contentRect.width, entry.contentRect.height]; if (entry.target === stage.current) setStageSize(size); if (entry.target === phone.current) setPhoneSize(size) } }); if (stage.current) observer.observe(stage.current); if (phone.current) observer.observe(phone.current); return () => observer.disconnect() }, [designing, layout.view, layout.showRight])
  const size = landscape ? { width: device.height, height: device.width } : device
  const fit = Math.max(0.15, Math.min(1.5, (stageSize[0] - 36) / (size.width * (layout.surface === 'both' ? 2.08 : 1)), (stageSize[1] - 36) / size.height))
  const scale = zoom || fit
  const screen = session?.app?.device || device
  const phoneScale = Math.max(0.2, Math.min(1.2, (phoneSize[0] - 12) / (screen.width + 20), (phoneSize[1] - 12) / (screen.height + 20)))

  // --- skróty ---
  latest.current.active = active
  latest.current.format = format
  latest.current.run = run
  latest.current.stop = stop
  latest.current.resume = resume
  useEffect(() => {
    let shift = 0
    const listen = (event) => {
      const inside = root.current?.contains(event.target) || fullscreen
      if (!inside) return
      if (event.key === 'Shift' && !event.repeat) { const now = performance.now(); if (now - shift < 320) { shift = 0; setDialog({ type: 'search' }) } else shift = now; return }
      shift = 0
      const key = `${event.ctrlKey || event.metaKey ? 'C-' : ''}${event.altKey ? 'A-' : ''}${event.shiftKey ? 'S-' : ''}${event.key?.length === 1 ? event.key.toLowerCase() : event.key}`
      const action = { 'S-F10': () => latest.current.run(false), 'S-F9': () => latest.current.run(true), 'C-F2': () => latest.current.stop(), F8: () => latest.current.resume('over'), F7: () => latest.current.resume('into'), 'S-F8': () => latest.current.resume('out'), F9: () => latest.current.resume('continue'), 'C-F8': () => latest.current.toggleBreakpoint(editor.current?.getPosition()?.lineNumber || 1), 'C-S-f': () => setDialog({ type: 'search', text: true }), 'C-F9': () => latest.current.make(), 'C-s': () => {} }[key]
      if (action) { event.preventDefault(); event.stopPropagation(); action() }
    }
    window.addEventListener('keydown', listen, true)
    return () => window.removeEventListener('keydown', listen, true)
  }, [fullscreen])
  latest.current.make = () => { build(); setLayout({ showBottom: true, bottomTab: 'build' }) }
  useEffect(() => { if (!notice) return undefined; const timer = setTimeout(() => setNotice(''), 5000); return () => clearTimeout(timer) }, [notice])
  useEffect(() => { if (!context) return undefined; const close = () => setContext(null); window.addEventListener('pointerdown', close); return () => window.removeEventListener('pointerdown', close) }, [context])
  const trigger = (id) => { editor.current?.focus(); editor.current?.trigger('as', id) }
  const openMenu = (event, target) => {
    const at = { x: event.clientX, y: event.clientY }
    const fresh = (...kinds) => kinds.map((kind) => ({ label: `New ${KIND[kind]}`, run: () => setDialog({ type: 'new', kind }) }))
    if (target.file) { setContext({ ...at, entries: [{ label: 'Otwórz', run: () => openFile(target.file) }, { label: 'Usuń', disabled: [MANIFEST, MAIN, main].includes(target.file) || target.file.endsWith('.kts'), run: () => setDialog({ type: 'confirm', title: `Usunąć ${baseName(target.file)}?`, text: 'Przywrócisz go tylko przez cofnięcie całego projektu do początku.', action: 'Usuń', run: () => remove(target.file) }) }] }); return }
    setContext({ ...at, entries: target.kind === 'kotlin' ? fresh('class', 'data', 'activity') : target.kind === 'layout' ? fresh('layout') : target.kind === 'menu' ? fresh('menu') : target.kind === 'drawable' ? fresh('shape') : target.kind === 'values' ? fresh('dimens') : fresh('class', 'data', 'activity', 'layout', 'menu', 'shape') })
  }
  const menus = [
    ['File', [...['activity', 'class', 'data', 'layout', 'menu', 'shape'].map((kind) => ({ label: `New: ${KIND[kind]}`, run: () => setDialog({ type: 'new', kind }) })), '-', { label: 'Export to Zip File…', note: 'projekt do prawdziwego Android Studio', run: exportZip }, { label: 'Przywróć pliki zadania…', run: () => setDialog({ type: 'confirm', title: 'Przywrócić pliki zadania?', text: 'Twoje zmiany w tym projekcie znikną.', action: 'Przywróć', run: reset }) }]],
    ['Edit', [{ label: 'Undo', note: 'cofnij', keys: 'Ctrl+Z', run: () => trigger('undo') }, { label: 'Redo', note: 'ponów', keys: 'Ctrl+Shift+Z', run: () => trigger('redo') }, '-', { label: 'Find…', note: 'znajdź w pliku', keys: 'Ctrl+F', run: () => trigger('actions.find') }, { label: 'Replace…', note: 'zamień', keys: 'Ctrl+H', run: () => trigger('editor.action.startFindReplaceAction') }, { label: 'Find in Files…', note: 'szukaj w projekcie', keys: 'Ctrl+Shift+F', run: () => setDialog({ type: 'search', text: true }) }, { label: 'Find Usages', note: 'miejsca użycia', keys: 'Alt+F7', run: () => trigger('editor.action.goToReferences') }]],
    ['View', [['project', 'Project'], ['resources', 'Resource Manager'], ['structure', 'Structure']].map(([key, label]) => ({ label, run: () => setLayout({ showLeft: true, leftTab: key }) })).concat(['-', { label: 'Running Devices', note: 'emulator', run: () => setLayout({ showRight: !layout.showRight }) }, { label: 'Minimapa kodu', run: () => setLayout({ minimap: !layout.minimap }) }, { label: 'Przywróć układ okien', run: () => setLayout(DEFAULTS) }])],
    ['Code', [{ label: 'Reformat Code', note: 'popraw wcięcia', keys: 'Ctrl+Alt+L', run: format }, { label: 'Comment with Line Comment', note: 'zakomentuj', keys: 'Ctrl+/', run: () => trigger('editor.action.commentLine') }, { label: 'Show Context Actions', note: 'szybkie poprawki', keys: 'Alt+Enter', run: () => trigger('editor.action.quickFix') }, { label: 'Go to Declaration', note: 'przejdź do definicji', keys: 'Ctrl+B', run: () => trigger('editor.action.revealDefinition') }]],
    ['Refactor', [{ label: 'Rename…', note: 'zmień nazwę wszędzie', keys: 'Shift+F6', run: () => trigger('editor.action.rename') }]],
    ['Build', [{ label: 'Make Project', note: 'sprawdź projekt', keys: 'Ctrl+F9', run: () => latest.current.make() }]],
    ['Run', [{ label: "Run 'app'", keys: 'Shift+F10', run: () => run(false) }, { label: "Debug 'app'", keys: 'Shift+F9', run: () => run(true) }, { label: "Stop 'app'", keys: 'Ctrl+F2', disabled: !running, run: stop }, '-', { label: 'Step Over', note: 'następny wiersz', keys: 'F8', disabled: !paused, run: () => resume('over') }, { label: 'Step Into', note: 'wejdź do funkcji', keys: 'F7', disabled: !paused, run: () => resume('into') }, { label: 'Step Out', note: 'wyjdź z funkcji', keys: 'Shift+F8', disabled: !paused, run: () => resume('out') }, { label: 'Resume Program', note: 'wznów', keys: 'F9', disabled: !paused, run: () => resume('continue') }, '-', { label: 'Toggle Line Breakpoint', note: 'punkt przerwania', keys: 'Ctrl+F8', run: () => latest.current.toggleBreakpoint(caret[0]) }, { label: 'Usuń wszystkie punkty przerwania', disabled: !breakpoints.length, run: () => setBreakpoints([]) }]],
    ['Help', [{ label: 'Keyboard Shortcuts', note: 'skróty klawiszowe', run: () => setDialog({ type: 'keys' }) }, { label: 'Co obsługuje symulacja', run: () => setDialog({ type: 'about' }) }]],
  ]

  const strip = (key, icon, label, title, pressed, run2, count = 0) => <button type="button" key={key} aria-pressed={pressed} title={title} onClick={run2}><Icon name={icon} size={17} /><span>{label}</span>{count > 0 && <b>{count}</b>}</button>
  const left = (key) => setLayout((current) => current.showLeft && current.leftTab === key ? { showLeft: false } : { showLeft: true, leftTab: key })
  const bottom = (key) => setLayout((current) => current.showBottom && current.bottomTab === key ? { showBottom: false } : { showBottom: true, bottomTab: key })
  const showCode = !designing || layout.view !== 'design'
  const showDesign = designing && layout.view !== 'code'
  const name = res?.values.string.get('app_name') || 'Moja aplikacja'
  return <section ref={root} className={`as ${fullscreen ? 'as-fullscreen' : ''}`} aria-label="Android Studio">
    <header className="as-top"><span className="as-logo" aria-hidden="true">A</span><Menus menus={menus} />
      <span className="as-run"><select aria-label="Urządzenie" title="Available devices: wybór emulatora" value={layout.device} disabled={running} onChange={(event) => setLayout({ device: event.target.value })}>{DEVICES.map((entry) => <option key={entry.id} value={entry.id}>{entry.name} API 35</option>)}</select><b className="as-config">app</b>
        <button type="button" className="as-go" title="Run 'app' (Shift+F10)" aria-label="Uruchom aplikację" onClick={() => run(false)}><Icon name={running ? 'rotate' : 'run'} /></button><button type="button" className="as-bug" title="Debug 'app' (Shift+F9)" aria-label="Debuguj aplikację" onClick={() => run(true)}><Icon name="debug" /></button><button type="button" className="as-stop" title="Stop 'app' (Ctrl+F2)" aria-label="Zatrzymaj aplikację" disabled={!running} onClick={stop}><Icon name="stop" /></button></span>
      <button type="button" title="Search Everywhere (dwa razy Shift)" aria-label="Szukaj wszędzie" onClick={() => setDialog({ type: 'search' })}><Icon name="search" /></button><button type="button" title={fullscreen ? 'Wyjdź z pełnego ekranu' : 'Pełny ekran'} aria-label={fullscreen ? 'Wyjdź z pełnego ekranu' : 'Pełny ekran'} onClick={() => setFullscreen(!fullscreen)}>⛶</button></header>
    <div className="as-body">
      <nav className="as-strip" aria-label="Okna narzędziowe">{strip('project', 'project', 'Project', 'Project: pliki projektu', layout.showLeft && layout.leftTab === 'project', () => left('project'))}{strip('resources', 'resources', 'Resources', 'Resource Manager: obrazy, kolory i teksty', layout.showLeft && layout.leftTab === 'resources', () => left('resources'))}{strip('structure', 'structure', 'Structure', 'Structure: klasy i funkcje pliku', layout.showLeft && layout.leftTab === 'structure', () => left('structure'))}<i />{strip('logcat', 'logcat', 'Logcat', 'Logcat: dziennik aplikacji', layout.showBottom && layout.bottomTab === 'logcat', () => bottom('logcat'))}{strip('build', 'hammer', 'Build', 'Build: wynik budowania', layout.showBottom && layout.bottomTab === 'build', () => bottom('build'))}{strip('problems', 'problems', 'Problems', 'Problems: błędy i ostrzeżenia', layout.showBottom && layout.bottomTab === 'problems', () => bottom('problems'), errors.length)}{strip('debug', 'debug', 'Debug', 'Debug: zmienne i stos wywołań', layout.showBottom && layout.bottomTab === 'debug', () => bottom('debug'))}</nav>
      <div className="as-main">
        <div className="as-row">
          {layout.showLeft && <><div className="as-left" style={{ width: layout.left }}>{layout.leftTab === 'project' && <ProjectTree files={list} active={active} problems={problems} onOpen={openFile} onMenu={openMenu} mode={layout.tree} setMode={(tree) => setLayout({ tree })} />}{layout.leftTab === 'resources' && <ResourceManager files={list} onOpen={openFile} onImport={importImages} onAdd={(type) => type === 'layout' || type === 'menu' ? setDialog({ type: 'new', kind: type }) : setDialog({ type: 'value', kind: type })} />}{layout.leftTab === 'structure' && <Structure file={active.endsWith('.kt') ? parseFile({ name: active, content: text }).file : null} onGo={(line) => openFile(active, { line })} />}</div><Splitter direction="x" label="Szerokość lewego panelu" onDrag={(delta) => setLayout((current) => ({ left: Math.max(140, Math.min(460, current.left + delta)) }))} /></>}
          <div className="as-center">
            <div className="as-tabs-bar"><div role="tablist" aria-label="Otwarte pliki">{tabs.filter((entry) => entry in files).map((entry) => <span key={entry} className={entry === active ? 'as-active-tab' : ''}><button type="button" role="tab" aria-selected={entry === active} title={entry} onClick={() => openFile(entry)} className={errors.some((problem) => problem.file === entry) ? 'as-bad' : ''}>{baseName(entry)}</button><button type="button" aria-label={`Zamknij ${baseName(entry)}`} onClick={() => closeTab(entry)}>×</button></span>)}</div>
              {designing && <span className="as-views" role="group" aria-label="Widok układu">{[['code', 'Code'], ['split', 'Split'], ['design', 'Design']].map(([key, label]) => <button type="button" key={key} aria-pressed={layout.view === key} onClick={() => setLayout({ view: key })}>{label}</button>)}</span>}</div>
            <div className="as-document">
              <div className="as-editor" style={{ display: showCode && active && !isImage(active) ? undefined : 'none', flex: showDesign ? `0 0 ${layout.split}%` : 1 }}>{!editorReady && <pre className="as-plain">{editorError ? `Nie udało się wczytać edytora: ${editorError}` : text}</pre>}<div ref={host} className="as-monaco" /></div>
              {isImage(active) && <div className="as-image"><img src={text} alt={baseName(active)} /><p>{baseName(active)}</p></div>}
              {!active && <p className="as-empty as-welcome">Otwórz plik z panelu Project albo naciśnij dwa razy Shift.</p>}
              {showDesign && showCode && <Splitter direction="x" label="Podział kodu i projektu" onDrag={(delta) => setLayout((current) => ({ split: Math.max(20, Math.min(75, current.split + delta / (root.current?.querySelector('.as-document')?.clientWidth || 800) * 100)) }))} />}
              {showDesign && <div className={`as-design ${layout.view === 'split' ? 'as-design-split' : ''}`}>
                {layout.view === 'design' && <div className="as-design-side" style={{ width: layout.palette }}><Palette onInsert={insert} /><ComponentTree root={parsed?.root && !parsed.errors.length ? parsed.root : null} selection={selection} problems={problems.filter((entry) => entry.file === active)} onSelect={selectNodes} onContext={showDesignMenu} /></div>}
                <div className="as-design-center"><div className="as-bar" role="toolbar" aria-label="Projektant"><select aria-label="Powierzchnia" value={layout.surface} onChange={(event) => setLayout({ surface: event.target.value })}><option value="design">Design</option><option value="blueprint">Blueprint</option><option value="both">Design + Blueprint</option></select><button type="button" title="Orientacja podglądu" aria-label="Obróć podgląd" aria-pressed={landscape} onClick={() => setLandscape(!landscape)}><Icon name="rotate" size={14} /></button><button type="button" title="Tryb nocny" aria-label="Tryb nocny" aria-pressed={layout.dark} onClick={() => setLayout({ dark: !layout.dark })}><Icon name="moon" size={14} /></button><span className="as-grow" /><button type="button" aria-label="Pomniejsz" onClick={() => setZoom(Math.max(0.2, scale - 0.1))}>−</button><button type="button" title="Dopasuj do okna" onClick={() => setZoom(0)}>{Math.round(scale * 100)}%</button><button type="button" aria-label="Powiększ" onClick={() => setZoom(Math.min(2.5, scale + 0.1))}>+</button></div>
                  {!parsed?.errors.length && <LayoutBar context={menuContext(selection.length ? selection : [''])} active={selection.length > 0} layout={layout} setLayout={setLayout} showMenu={showMenu} />}
                  <div className="as-stage" ref={stage}><Designer files={list} text={text} parsed={parsed} device={device} landscape={landscape} dark={layout.dark} surface={layout.surface} zoom={scale} selection={selection} autoconnect={layout.autoconnect} margin={layout.margin} options={{ showAll: layout.showAll, margins: layout.showMargins, fade: layout.fade }} constraint={constraint} setConstraint={setConstraint} baseline={baseline} onSelect={selectNodes} onChanges={applyChanges} onInsert={insert} onCommand={command} onHost={setDesignHost} onContext={showDesignMenu} onMenu={(x, y, entries) => setContext({ x, y, entries })} /></div></div>
                {(layout.view === 'design' || nodes.length > 0) && <>{layout.view === 'design' && <Splitter direction="x" label="Szerokość okna Attributes" onDrag={(delta) => setLayout((current) => ({ attributes: Math.max(220, Math.min(560, current.attributes - delta)) }))} />}<div className="as-design-attributes" style={layout.view === 'design' ? { width: layout.attributes } : undefined}><Attributes nodes={nodes} text={text} files={list} host={designHost} res={res || new ProjectResources(list)} boxOf={(node) => viewMap.box(node)} constraint={constraint} setConstraint={setConstraint} onChange={(values) => applyChanges(new Map(nodes.map((node) => [pathOf(node), values])))} onAttach={(side) => constraintActions(menuContext())?.attach(side)} /></div></>}
              </div>}
            </div>
          </div>
          {layout.showRight && <><Splitter direction="x" label="Szerokość emulatora" onDrag={(delta) => setLayout((current) => ({ right: Math.max(200, Math.min(760, current.right - delta)) }))} /><div className="as-right" style={{ width: layout.right }}><header><b>Running Devices</b><button type="button" aria-label="Ukryj emulator" onClick={() => setLayout({ showRight: false })}>×</button></header>
            <div className="as-bar" role="toolbar" aria-label="Emulator"><button type="button" title="Wstecz" aria-label="Wstecz" disabled={!running} onClick={() => session.app.back()}><Icon name="back" size={14} /></button><button type="button" title="Ekran główny" aria-label="Ekran główny" disabled={!running} onClick={() => session.app.home()}><Icon name="home" size={14} /></button><button type="button" title="Obróć urządzenie" aria-label="Obróć urządzenie" disabled={!running} onClick={() => session.app.rotate()}><Icon name="rotate" size={14} /></button><button type="button" title="Tryb nocny" aria-label="Tryb nocny urządzenia" aria-pressed={layout.dark} onClick={() => setLayout({ dark: !layout.dark })}><Icon name="moon" size={14} /></button><span className="as-grow" /><button type="button" title="Usuń preferencje i pliki zapisane przez aplikację" onClick={wipe}>Wipe Data</button></div>
            {stale && <button type="button" className="as-stale" onClick={() => run(Boolean(session.debugger))}>Kod się zmienił. Uruchom ponownie</button>}
            <div className="as-phone" ref={phone}>{session ? <Emulator app={session.app} scale={phoneScale} name={name} onRestart={() => run(Boolean(session.debugger))} /> : <div className="as-empty"><p>Aplikacja jeszcze nie działa.</p><button type="button" className="as-primary" onClick={() => run(false)}>Uruchom</button></div>}</div></div></>}
        </div>
        {layout.showBottom && <><Splitter direction="y" label="Wysokość dolnego panelu" onDrag={(delta) => setLayout((current) => ({ bottom: Math.max(90, Math.min(520, current.bottom - delta)) }))} /><section className="as-bottom" style={{ height: layout.bottom }} aria-label={layout.bottomTab}><header><b>{{ logcat: 'Logcat', build: 'Build', problems: 'Problems', debug: 'Debug' }[layout.bottomTab]}</b>{layout.bottomTab === 'debug' && <span className="as-steps">{[['continue', 'resume', 'Resume Program (F9)'], ['over', 'step', 'Step Over (F8)'], ['into', 'into', 'Step Into (F7)'], ['out', 'out', 'Step Out (Shift+F8)']].map(([kind, icon, label]) => <button type="button" key={kind} title={label} aria-label={label} disabled={!paused} onClick={() => resume(kind)}><Icon name={icon} size={15} /></button>)}{running && session.debugger && !paused && <button type="button" title="Pause Program" aria-label="Pause Program" onClick={() => session.debugger.pause()}><Icon name="pause" size={15} /></button>}</span>}<button type="button" aria-label="Ukryj panel" onClick={() => setLayout({ showBottom: false })}>×</button></header>
          {layout.bottomTab === 'logcat' && <Logcat entries={logs} running={running} clear={() => setLogs([])} onGo={(short, line) => { const own = pathFor(short); if (own) openFile(own, { line }) }} />}
          {layout.bottomTab === 'build' && <pre className="as-output" tabIndex={0}>{output.length ? output.map((line, index) => { const at = /^e: (.+?):(\d+):(\d+) (.*)$/.exec(line); return <React.Fragment key={index}>{at ? <><b className="as-error">e: </b><button type="button" className="as-link" onClick={() => openFile(at[1], { line: Number(at[2]), column: Number(at[3]) })}>{baseName(at[1])}:{at[2]}</button> {at[4]}</> : line}{'\n'}</React.Fragment> }) : 'Wynik budowania pojawi się po uruchomieniu aplikacji.'}</pre>}
          {layout.bottomTab === 'problems' && <Problems problems={problems} fixesFor={fixesFor} onGo={(entry) => openFile(entry.file, entry)} />}
          {layout.bottomTab === 'debug' && <DebugPanel paused={paused} frame={frame} setFrame={setFrame} watches={watches} setWatches={setWatches} onGo={(short, line) => { const own = pathFor(short); if (own) openFile(own, { line }) }} />}</section></>}
      </div>
    </div>
    <footer className="as-status"><span>{active.split('/').slice(-3).join(' › ')}</span><span className="as-grow" />{notice && <b role="status">{notice}</b>}{!saved && <b className="as-error">Przeglądarka nie zapisała zmian</b>}<button type="button" onClick={() => bottom('problems')}>{errors.length ? `Błędy: ${errors.length}` : 'Bez błędów'}{problems.length > errors.length ? `, ostrzeżenia: ${problems.length - errors.length}` : ''}</button><span>{caret[0]}:{caret[1]}</span><span>{active.endsWith('.xml') ? 'XML' : 'Kotlin'}</span></footer>
    {context && <ContextMenu x={context.x} y={context.y} entries={context.entries} close={() => setContext(null)} />}
    {dialog?.type === 'resource' && <ResourcePicker types={dialog.types} res={designHost?.res || res || new ProjectResources(list)} onPick={dialog.done} close={() => setDialog(null)} />}
    {dialog && dialog.type !== 'resource' && <StudioDialog key={dialog.type + (dialog.kind || '')} dialog={dialog} close={() => setDialog(null)} create={create} addValue={addValue} files={latest.current.files} open={openFile} />}
    {library && <div className="as-layer" onPointerDown={(event) => { if (event.target === event.currentTarget) setLibrary(null) }}><div className="as-window" role="dialog" aria-label={library.name}><h3>{library.name}</h3><p>Deklaracje dostępne w symulacji.</p><pre tabIndex={0}>{library.text}</pre><footer><button type="button" className="as-primary" autoFocus onClick={() => setLibrary(null)}>Zamknij</button></footer></div></div>}
  </section>

}

// Pasek zależny od zaznaczonego układu: ConstraintLayout albo LinearLayout, jak w Android Studio.
function LayoutBar({ context, active, layout, setLayout, showMenu }) {
  const constraints = constraintActions(context)
  const linear = linearActions(context)
  const view = [{ label: 'Show All Constraints', checked: layout.showAll, run: () => setLayout({ showAll: !layout.showAll }) }, { label: 'Show Margins', checked: layout.showMargins, run: () => setLayout({ showMargins: !layout.showMargins }) }, { label: 'Fade Unselected Views', checked: layout.fade, run: () => setLayout({ fade: !layout.fade }) }]
  const button = (name, icon, title, entries) => <button type="button" key={name} title={title} aria-label={name} aria-haspopup="menu" onClick={(event) => showMenu(event, entries)}><Tool name={icon} /><i>▾</i></button>
  return <div className="as-bar as-layout-bar" role="toolbar" aria-label="Układ">
    {button('View Options', 'eye', 'View Options: co pokazuje projektant', view)}
    {constraints && <><button type="button" aria-label="Autoconnect" aria-pressed={layout.autoconnect} title={layout.autoconnect ? 'Disable Autoconnection to Parent: wyłącz automatyczne łączenie' : 'Enable Autoconnection to Parent: włącz automatyczne łączenie'} onClick={() => setLayout({ autoconnect: !layout.autoconnect })}><Tool name={layout.autoconnect ? 'magnet' : 'magnetOff'} /></button>
      <button type="button" className="as-margin" title="Default Margins: margines nowych połączeń" aria-label="Default Margins" aria-haspopup="menu" onClick={(event) => showMenu(event, [0, 8, 16, 24, 32].map((value) => ({ label: `${value}dp`, checked: layout.margin === value, run: () => setLayout({ margin: value }) })))}>{layout.margin}dp</button>
      <button type="button" title="Clear All Constraints: usuń wszystkie ograniczenia" aria-label="Clear All Constraints" onClick={constraints.clearAll}><Tool name="clear" /></button>
      <button type="button" title="Infer Constraints: dodaj brakujące ograniczenia" aria-label="Infer Constraints" onClick={constraints.infer}><Tool name="infer" /></button><span className="as-line" />
      {button('Pack', 'pack', 'Pack: rozmieszczenie zaznaczonych widoków', [...constraints.organize, ...constraints.distribute])}{button('Align', 'align', 'Align: wyrównanie zaznaczonych widoków', [...constraints.align, '-', ...constraints.center.map((entry) => ({ ...entry, label: `Center ${entry.label}` }))])}{button('Guidelines', 'guide', 'Guidelines: prowadnice, bariery i grupy', constraints.helpers)}</>}
    {linear && <><span className="as-line" />{linear.items.map((entry, index) => entry === '-' ? <span key={index} className="as-line" /> : <button type="button" key={entry.label} title={entry.label} aria-label={entry.label} disabled={entry.disabled} onClick={entry.run}><Tool name={/orientation/.test(entry.label) ? linear.vertical ? 'toRow' : 'toColumn' : /baseline/.test(entry.label) ? 'baseline' : /Distribute/.test(entry.label) ? 'weights' : /Clear/.test(entry.label) ? 'noWeights' : /width/.test(entry.label) ? 'wide' : 'tall'} /></button>)}</>}
    {!active && <small>Zaznacz widok, żeby zobaczyć jego atrybuty.</small>}
  </div>
}
const TOOLS = { eye: 'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z', magnet: 'M5 4v8a7 7 0 0014 0V4h-4v8a3 3 0 01-6 0V4zM5 8h4M15 8h4', magnetOff: 'M5 4v8a7 7 0 0014 0V4h-4v8a3 3 0 01-6 0V4zM3 3l18 18', clear: 'M3 8h6M15 8h6M12 3v5M9 14l6 6M15 14l-6 6', infer: 'M5 19L16 8M14 4v4M12 6h4M19 11v4M17 13h4M6 5v3M4.5 6.5h3', pack: 'M3 4v16M21 4v16M7 8h4v8H7zM13 8h4v8h-4z', align: 'M4 3v18M7 6h12v4H7zM7 14h7v4H7z', guide: 'M12 3v3M12 8v3M12 13v3M12 18v3M4 6h4v12H4zM16 6h4v12h-4z', toRow: 'M3 6h5v12H3zM10 6h5v12h-5zM17 6h4v12h-4z', toColumn: 'M5 3h14v5H5zM5 10h14v5H5zM5 17h14v4H5z', baseline: 'M3 18h18M6 15l4-10 4 10M7.5 11h5', weights: 'M3 5v14M21 5v14M12 5v14M5 12h5M14 12h5', noWeights: 'M3 5v14M21 5v14M8 9l8 6M16 9l-8 6', wide: 'M3 5v14M21 5v14M6 12h12M9 9l-3 3 3 3M15 9l3 3-3 3', tall: 'M5 3h14M5 21h14M12 6v12M9 9l3-3 3 3M9 15l3 3 3-3' }
const Tool = ({ name }) => <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={TOOLS[name]} /></svg>
const SHORTCUTS = [['Shift+F10', 'uruchom aplikację'], ['Shift+F9', 'uruchom z debuggerem'], ['Ctrl+F2', 'zatrzymaj'], ['Ctrl+F9', 'sprawdź projekt'], ['Ctrl+F8', 'punkt przerwania w wierszu'], ['F8 / F7 / Shift+F8', 'następny wiersz / wejdź do funkcji / wyjdź z funkcji'], ['F9', 'wznów program'], ['Ctrl+Spacja', 'podpowiedzi'], ['Alt+Enter', 'szybkie poprawki, np. brakujący import'], ['Ctrl+P', 'parametry funkcji'], ['Ctrl+B', 'przejdź do definicji'], ['Alt+F7', 'miejsca użycia'], ['Shift+F6', 'zmień nazwę wszędzie'], ['Ctrl+Alt+L', 'popraw wcięcia'], ['Ctrl+D / Ctrl+Y', 'powiel wiersz / usuń wiersz'], ['Ctrl+/', 'zakomentuj'], ['Ctrl+Shift+F', 'szukaj w projekcie'], ['Shift, Shift', 'szukaj wszędzie'], ['Design: Esc, strzałki', 'zaznacz rodzica, następny lub poprzedni widok'], ['Design: Alt + strzałki', 'przesuń widok w ConstraintLayout'], ['Design: Ctrl + kliknięcie kółka', 'usuń połączenie']]

function StudioDialog({ dialog, close, create, addValue, files, open }) {
  const [name, setName] = useState(dialog.value || '')
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const [index, setIndex] = useState(0)
  const key = (event) => { if (event.key === 'Escape') { event.stopPropagation(); close() } }
  if (dialog.type === 'keys' || dialog.type === 'about') return <div className="as-layer" onKeyDown={key} onPointerDown={(event) => { if (event.target === event.currentTarget) close() }}><div className="as-window as-help" role="dialog" aria-label={dialog.type === 'keys' ? 'Skróty klawiszowe' : 'Co obsługuje symulacja'}><h3>{dialog.type === 'keys' ? 'Skróty klawiszowe' : 'Co obsługuje symulacja'}</h3>
    {dialog.type === 'keys' ? <dl>{SHORTCUTS.map(([keys, text]) => <React.Fragment key={keys}><dt>{keys}</dt><dd>{text}</dd></React.Fragment>)}</dl> : <><p><b>Działa:</b> język Kotlin, układy XML, popularne widoki i Material Design, listy (ListView, RecyclerView), Intent i wyniki ekranów, menu, okna dialogowe, Toast i Snackbar, cykl życia, ViewModel i LiveData, SharedPreferences, pliki, timery, wątki, korutyny, daty (java.time).</p><p><b>Nie działa:</b> Java, Jetpack Compose, fragmenty, bazy SQLite i Room, internet, dźwięk, wideo, czujniki, powiadomienia, rysowanie na Canvas.</p><p>Kod wykonuje interpreter w przeglądarce, a nie Android SDK. Drobne różnice w wyglądzie i komunikatach są możliwe. Projekt z menu File → Export to Zip File uruchomisz w prawdziwym Android Studio.</p></>}
    <footer><button type="button" className="as-primary" autoFocus onClick={close}>Zamknij</button></footer></div></div>
  if (dialog.type === 'prompt') return <div className="as-layer" onKeyDown={key}><form className="as-window" role="dialog" aria-label={dialog.title} onSubmit={(event) => { event.preventDefault(); const problem = dialog.run(name.trim()); if (problem) setError(problem); else close() }}><h3>{dialog.title}</h3><label>{dialog.label}<input autoFocus value={name} placeholder={dialog.placeholder} onFocus={(event) => event.target.select()} onChange={(event) => { setName(event.target.value); setError('') }} /></label>{dialog.options && <ul className="as-choices">{dialog.options.map((option) => <li key={option}><button type="button" aria-pressed={name === option} onClick={() => setName(option)}>{shortTag(option)}</button></li>)}</ul>}{error && <p className="as-error" role="alert">{error}</p>}<footer><button type="button" onClick={close}>Anuluj</button><button type="submit" className="as-primary">{dialog.action}</button></footer></form></div>
  if (dialog.type === 'confirm') return <div className="as-layer" onKeyDown={key}><div className="as-window" role="alertdialog" aria-label={dialog.title}><h3>{dialog.title}</h3><p>{dialog.text}</p><footer><button type="button" autoFocus onClick={close}>Anuluj</button><button type="button" className="as-primary" onClick={() => { close(); dialog.run() }}>{dialog.action}</button></footer></div></div>
  if (dialog.type === 'search') {
    const text = name.trim().toLowerCase()
    const results = []
    if (text) for (const [file, content] of Object.entries(files)) {
      if (!dialog.text && baseName(file).toLowerCase().includes(text)) results.push({ file, line: null, title: baseName(file), note: file.split('/').slice(0, -1).slice(-2).join('/') })
      if (isImage(file)) continue
      const rows = content.split('\n')
      if (dialog.text ? text.length > 1 : true) rows.forEach((row, at) => { const symbol = /\b(?:class|fun|object|interface)\s+(?:[\w<>.]+\.)?(\w+)|android:id="@\+id\/(\w+)"|<(?:string|color)\s+name="(\w+)"/.exec(row); if (dialog.text ? row.toLowerCase().includes(text) : symbol && (symbol[1] || symbol[2] || symbol[3]).toLowerCase().includes(text)) results.push({ file, line: at + 1, title: dialog.text ? row.trim().slice(0, 90) : symbol[1] || symbol[2] || symbol[3], note: `${baseName(file)}:${at + 1}` }) })
    }
    const shown = results.slice(0, 60)
    const go = (entry) => { close(); open(entry.file, entry.line ? { line: entry.line } : null) }
    return <div className="as-layer as-layer-top" onPointerDown={(event) => { if (event.target === event.currentTarget) close() }}><div className="as-window as-search" role="dialog" aria-label={dialog.text ? 'Szukaj w projekcie' : 'Search Everywhere'}><input autoFocus aria-label="Szukany tekst" placeholder={dialog.text ? 'Tekst w plikach projektu' : 'Plik, klasa, funkcja, id albo zasób'} value={name} onChange={(event) => { setName(event.target.value); setIndex(0) }} onKeyDown={(event) => { key(event); if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); setIndex(Math.max(0, Math.min(shown.length - 1, index + (event.key === 'ArrowDown' ? 1 : -1)))) } if (event.key === 'Enter' && shown[index]) go(shown[index]) }} /><ul>{shown.map((entry, at) => <li key={at}><button type="button" aria-current={at === index} onClick={() => go(entry)}><span>{entry.title}</span><small>{entry.note}</small></button></li>)}{text && !shown.length && <li><p>Nic nie znaleziono.</p></li>}</ul></div></div>
  }
  const resource = dialog.type === 'value'
  const submit = (event) => { event.preventDefault(); if (resource) { if (!/^[a-z][a-z0-9_]*$/.test(name)) { setError('Nazwa może mieć tylko małe litery, cyfry i znak _.'); return } addValue(dialog.kind, name, value || { color: '#FF6750A4', dimen: '16dp' }[dialog.kind] || ''); close(); return } const result = create({ kind: dialog.kind, name }); if (result) setError(result); else close() }
  return <div className="as-layer" onKeyDown={key}><form className="as-window" role="dialog" aria-label={resource ? 'Nowy zasób' : 'Nowy plik'} onSubmit={submit}><h3>{resource ? `Nowy zasób: ${dialog.kind}` : `Nowy plik: ${KIND[dialog.kind]}`}</h3>{dialog.kind !== 'dimens' && <label>Nazwa<input autoFocus value={name} placeholder={{ activity: 'DrugaActivity', class: 'Produkt', data: 'Produkt', layout: 'wiersz', menu: 'menu_glowne', shape: 'tlo' }[dialog.kind] || 'nazwa'} onChange={(event) => { setName(event.target.value); setError('') }} /></label>}{resource && <label>Wartość<input value={value} placeholder={{ color: '#FF6750A4', dimen: '16dp' }[dialog.kind] || 'Tekst'} onChange={(event) => setValue(event.target.value)} /></label>}{error && <p className="as-error" role="alert">{error}</p>}<footer><button type="button" onClick={close}>Anuluj</button><button type="submit" className="as-primary" autoFocus={dialog.kind === 'dimens'}>Utwórz</button></footer></form></div>
}
