// Edytor kodu kursów Bootstrap i React oraz zadań C# i MAUI. Każde zadanie ma własną historię cofania.
import React, { useEffect, useRef, useState } from 'react'

export default function CodeEditor({ id, value, onChange, problem, autocomplete, syntax, theme, onCaret, language = 'lab-jsx', jump = null, readOnly = false }) {
  const host = useRef(null)
  const editor = useRef(null)
  const change = useRef(onChange)
  change.current = onChange
  const caret = useRef(onCaret)
  caret.current = onCaret
  const applying = useRef(false)
  const [api, setApi] = useState(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState('')

  useEffect(() => { let alive = true; import('./monacoSetup.js').then((loaded) => { if (alive) setApi(loaded) }, (error) => { if (alive) setFailed(error.message) }); return () => { alive = false } }, [])
  useEffect(() => {
    if (!api || !host.current) return undefined
    const { monaco, closeTags } = api
    const instance = monaco.editor.create(host.current, {
      model: null, automaticLayout: true, fontFamily: '"JetBrains Mono", "Cascadia Code", Consolas, monospace', fontSize: 13.5, lineHeight: 23, minimap: { enabled: false }, scrollBeyondLastLine: false, tabSize: 2, insertSpaces: true, detectIndentation: false, wordWrap: 'on', wrappingIndent: 'indent', fixedOverflowWidgets: true, padding: { top: 10, bottom: 10 }, bracketPairColorization: { enabled: false }, suggest: { showWords: false }, stickyScroll: { enabled: false }, unicodeHighlight: { nonBasicASCII: false, ambiguousCharacters: false, invisibleCharacters: false }, lineNumbersMinChars: 3, ariaLabel: 'Edytor kodu',
    })
    editor.current = instance
    closeTags(instance)
    instance.onDidChangeModelContent(() => { if (!applying.current) change.current(instance.getValue()) })
    instance.onDidChangeCursorPosition(({ position }) => caret.current?.({ line: position.lineNumber, column: position.column }))
    setReady(true)
    return () => { instance.dispose(); editor.current = null; monaco.editor.getModels().filter((model) => model.uri.scheme === 'lab').forEach((model) => model.dispose()) }
  }, [api])
  useEffect(() => {
    if (!ready) return
    const { monaco } = api
    const uri = monaco.Uri.from({ scheme: 'lab', path: `/${id}.${language === 'lab-jsx' ? 'jsx' : language}` })
    const model = monaco.editor.getModel(uri) || monaco.editor.createModel(value, language, uri)
    if (editor.current.getModel() !== model) { editor.current.setModel(model); caret.current?.({ line: 1, column: 1 }) }
  }, [ready, api, id, language]) // eslint-disable-line react-hooks/exhaustive-deps -- treść początkowa jest potrzebna tylko przy tworzeniu modelu
  const latest = useRef(value)
  useEffect(() => {
    latest.current = value
    const model = editor.current?.getModel()
    if (!ready || !model || model.getValue() === value) return
    // Zmiana spoza edytora (przywrócenie, rozwiązanie) trafia do historii, więc można ją cofnąć.
    applying.current = true
    model.pushStackElement()
    model.pushEditOperations([], [{ range: model.getFullModelRange(), text: value }], () => null)
    model.pushStackElement()
    applying.current = false
  }, [ready, value, id, language])
  useEffect(() => { if (ready) api.monaco.editor.setTheme(`lab-${theme}`) }, [ready, api, theme])
  useEffect(() => { if (ready) api.monaco.editor.setModelLanguage(editor.current.getModel(), syntax ? language : 'plaintext') }, [ready, api, syntax, id, language])
  useEffect(() => { if (ready) editor.current.updateOptions({ quickSuggestions: autocomplete ? { other: true, comments: false, strings: true } : false, suggestOnTriggerCharacters: autocomplete }) }, [ready, autocomplete])
  useEffect(() => {
    if (!ready) return
    const { monaco } = api
    const model = editor.current.getModel()
    const line = Math.min(problem?.line || 0, model.getLineCount())
    monaco.editor.setModelMarkers(model, 'lab', line ? [{ severity: monaco.MarkerSeverity.Error, message: problem.message, startLineNumber: line, startColumn: Math.min(problem.column || 1, model.getLineMaxColumn(line) - 1) || 1, endLineNumber: line, endColumn: model.getLineMaxColumn(line) }] : [])
  }, [ready, api, problem, id, language])

  useEffect(() => { if (ready && jump) { editor.current.setPosition({ lineNumber: jump.line, column: jump.column || 1 }); editor.current.revealLineInCenterIfOutsideViewport(jump.line); editor.current.focus() } }, [ready, jump, id])

  useEffect(() => { if (ready) editor.current.updateOptions({ readOnly }) }, [ready, readOnly])

  if (failed) return <textarea className="lab-editor-fallback" aria-label="Edytor kodu" spellCheck="false" readOnly={readOnly} value={value} onChange={(event) => onChange(event.target.value)} />
  return <div className="lab-editor" ref={host}>{!ready && <div className="lab-editor-loading" role="status">Wczytywanie edytora…</div>}</div>
}
