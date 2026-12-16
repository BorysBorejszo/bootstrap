import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useSplit } from '../useSplit.js'
import { LessonBrief, Requirements } from '../WorkspaceComponents.jsx'
import { bootstrapRequirements, captureLog, reactRequirements } from './checks.js'
import { compileJsx } from './compile.js'
import { createLab, storageKey } from './lab.js'
import CodeEditor from './CodeEditor.jsx'
import Preview, { DEVICES } from './Preview.jsx'
import { reactChecks } from '../../features/react/checks.js'

const show = (value) => typeof value === 'string' ? value : value instanceof Error ? `${value.name}: ${value.message}` : (() => { try { return JSON.stringify(value) ?? String(value) } catch { return String(value) } })()

export default function JsxWorkspace({ track, mode, item, code, updateCode, passed, markCompleted, report, resetCurrentCode, theme, autocompleteEnabled, syntaxEnabled, ...brief }) {
  const [result, setResult] = useState({ id: item.id, Component: null, problem: null, requirements: [], version: 0 })
  const [runtimeError, setRuntimeError] = useState('')
  const [notice, setNotice] = useState('')
  const [lines, setLines] = useState([])
  const [device, setDevice] = useState(item.device || 'auto')
  const [caret, setCaret] = useState({ line: 1, column: 1 })
  const [split, setSplit] = useSplit(54, 25, 75)
  const panels = useRef(null)
  const version = useRef(0)
  const complete = useRef(null)
  complete.current = { markCompleted, report }

  useEffect(() => {
    let alive = true
    const timer = setTimeout(async () => {
      let Component = null
      let Checked = null
      const lab = createLab({ hold: true })
      let problem = null
      const log = (level, values) => { const text = values.map(show).join(' '); queueMicrotask(() => { if (alive) setLines((current) => [...current, { level, text }].slice(-100)) }) }
      try {
        const loaded = await import('@babel/standalone')
        if (!alive) return
        setLines([])
        const Babel = loaded.default?.transform ? loaded.default : loaded
        // Sprawdzanie ma osobny egzemplarz kodu, żeby jego żądania i komunikaty nie mieszały się z podglądem.
        if (mode === 'tasks' && !item.checks?.length) Checked = compileJsx(code, Babel, { quiet: () => true, capture: captureLog, lab })
        Component = compileJsx(code, Babel, { log, lab: createLab({ id: item.id }) })
      } catch (error) { problem = { message: error.message, line: error.line, column: error.column } }
      if (!alive) return
      const checks = item.reactChecks || reactChecks[item.id]
      const requirements = mode !== 'tasks' ? [] : item.checks?.length ? bootstrapRequirements(item, code) : Checked ? await reactRequirements(checks, Checked, code, lab) : checks.map(([label]) => ({ label, ok: false, message: '' }))
      if (!alive) return
      version.current += 1
      setRuntimeError('')
      setNotice('')
      setResult((current) => ({ id: item.id, Component: Component || (current.id === item.id ? current.Component : null), problem, requirements, version: Component ? version.current : current.version }))
      if (requirements.length) complete.current.report?.(item.id, requirements)
      if (requirements.length && !problem && requirements.every((entry) => entry.ok)) complete.current.markCompleted(item.id)
    }, result.id === item.id && result.version ? 300 : 0)
    return () => { alive = false; clearTimeout(timer) }
  }, [code, item, mode]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setDevice(item.device || 'auto'); setLines([]) }, [item])

  const current = result.id === item.id ? result : { Component: null, problem: null, requirements: [], version: 0 }
  const error = current.problem ? `${current.problem.line ? `Wiersz ${current.problem.line}: ` : ''}${current.problem.message}` : runtimeError
  const fail = useCallback((failure) => setRuntimeError(failure.message), [])
  const reload = () => { version.current += 1; setRuntimeError(''); setNotice(''); setLines([]); setResult((previous) => ({ ...previous, version: version.current })) }
  const drag = (event) => {
    event.preventDefault()
    const bounds = panels.current.getBoundingClientRect()
    const move = (next) => setSplit(Math.max(25, Math.min(75, ((next.clientX - bounds.left) / bounds.width) * 100)))
    const stop = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', stop); document.body.classList.remove('lab-dragging') }
    document.body.classList.add('lab-dragging')
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', stop)
  }

  return <>
    <LessonBrief {...brief} mode={mode} track={track} item={item} passed={passed} compileError={error} />
    <section className="lab-panels" ref={panels} style={{ '--lab-split': `${split}%` }}>
      <div className="pane lab-preview">
        <div className="pane-title"><div><strong>Podgląd strony</strong></div>
          <div className="lab-devices" role="group" aria-label="Szerokość podglądu">{DEVICES.map(([id, label, width]) => <button type="button" key={id} aria-pressed={device === id} onClick={() => setDevice(id)} title={width ? `Szerokość ${width} px` : 'Szerokość panelu'}>{label}</button>)}<button type="button" onClick={reload} title="Uruchom podgląd od nowa" aria-label="Uruchom podgląd od nowa">↻</button></div></div>
        {mode === 'study' && <details className="lesson-notes" open><summary>Jak to działa</summary><p>{item.explanation}</p><small>{item.hint}</small></details>}
        {error && <div className="lab-problem" role="alert"><strong>{current.problem ? 'Błąd w kodzie' : 'Błąd podczas działania'}</strong><span>{error}</span>{current.problem && current.Component && <small>Podgląd pokazuje ostatnią działającą wersję.</small>}</div>}
        {notice && <div className="lab-problem lab-notice" role="status"><span>{notice}</span></div>}
        <Preview Component={current.Component} device={device} full={item.id === 'page' || item.id === 'react-fullpage'} version={`${item.id}-${current.version}`} onError={fail} onNotice={setNotice} />
        {lines.length > 0 && <details className="lab-console" open><summary>Konsola ({lines.length})</summary><div>{lines.map((line, index) => <code key={index} className={`lab-console-${line.level}`}>{line.text}</code>)}</div></details>}
        {mode === 'tasks' && <Requirements list={current.requirements} />}
      </div>
      <div className="lab-splitter" role="separator" aria-orientation="vertical" aria-label="Podział podglądu i edytora" aria-valuenow={Math.round(split)} tabIndex={0} onPointerDown={drag} onKeyDown={(event) => { const step = { ArrowLeft: -3, ArrowRight: 3 }[event.key]; if (step) setSplit((value) => Math.max(25, Math.min(75, value + step))) }} />
      <div className="pane editor-pane">
        <div className="pane-title"><div><span className="pane-file-icon jsx-file">JSX</span><strong>{mode === 'tasks' ? 'App.jsx' : 'Przyklad.jsx'}</strong></div><div className="editor-actions"><button type="button" onClick={() => { try { localStorage.removeItem(storageKey(item.id)) } catch { /* Zapis ćwiczenia nie jest konieczny. */ } resetCurrentCode() }} disabled={code === item.code} title="Przywróć początkowy kod (można cofnąć: Ctrl+Z)" aria-label="Przywróć początkowy kod">↺</button></div></div>
        {item.checks?.length > 0 && <div className="editor-tip">Zmieniaj <code>className</code>. Atrybut <code>data-lab-id</code> zostaw, bo łączy element z wymaganiami.</div>}
        <CodeEditor id={item.id} value={code} onChange={updateCode} problem={current.problem} autocomplete={autocompleteEnabled} syntax={syntaxEnabled} theme={theme} onCaret={setCaret} />
        <footer className="editor-statusbar"><span>{track === 'react' ? 'React' : 'Bootstrap'} · JSX</span><span>Wiersz {caret.line}, kolumna {caret.column}</span></footer>
      </div>
    </section>
  </>
}
