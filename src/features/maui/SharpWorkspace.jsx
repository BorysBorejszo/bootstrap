// Stanowisko do zadań C#: program konsolowy albo aplikacja mobilna .NET MAUI z podglądem telefonu.
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useSplit } from '../../components/useSplit.js'
import { LessonBrief, Requirements } from '../../components/WorkspaceComponents.jsx'
import CodeEditor from '../../components/jsx/CodeEditor.jsx'
import { analyzeProject } from '../wpf/studio/analysis.js'
import { checkApp, checkConsole, consoleDriver, ConsoleProgram } from './harness.js'
import { MauiRuntime } from './runtime.js'
import { mauiDialect } from './types.js'
import { helpEditor } from './editorHelp.js'
import Phone from './MauiView.jsx'
import './maui.css'

const FILES = { maui: [['MainPage.xaml', '', 'xml'], ['MainPage.xaml.cs', 'cs', 'csharp']], csharp: [['Program.cs', '', 'csharp']] }

function Terminal({ program, lines, ended, failed, onAnswer }) {
  const input = useRef(null)
  const box = useRef(null)
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight }, [lines, ended])
  const waiting = Boolean(program?.answer) && !ended
  return <div className="cs-terminal" ref={box} onClick={() => { if (!String(window.getSelection())) input.current?.focus() }} aria-label="Konsola programu">
    <pre>{lines || (program ? '' : 'Naciśnij „Uruchom”, żeby zobaczyć wynik.')}</pre>
    {waiting && <form onSubmit={(event) => { event.preventDefault(); const { value } = input.current; input.current.value = ''; onAnswer(value) }}><span aria-hidden="true">›</span><input ref={input} autoFocus autoComplete="off" aria-label="Dane dla programu" /></form>}
    {ended && <pre className={failed ? 'cs-failed' : 'cs-ended'}>{failed || 'Program zakończył działanie.'}</pre>}
  </div>
}

export default function SharpWorkspace({ track, mode, item, code, updateCode, codeOf, saveCode, passed, markCompleted, report, theme, autocompleteEnabled, syntaxEnabled, ...brief }) {
  const kind = item.workspace
  const list = useMemo(() => [...FILES[kind], ...(item.support || []).filter((file) => !file.hidden).map((file) => [file.name, 'gotowy', 'csharp', file.content])], [kind, item])
  const [active, setActive] = useState(0)
  const [problems, setProblems] = useState([])
  const [requirements, setRequirements] = useState([])
  const [app, setApp] = useState(null)
  const [output, setOutput] = useState('')
  const [consoleRun, setConsoleRun] = useState({ program: null, ended: false, failed: '' })
  const [caret, setCaret] = useState({ line: 1, column: 1 })
  const [split, setSplit] = useSplit(50, 28, 72)
  const [jump, setJump] = useState(null)
  const panels = useRef(null)
  const codeBehind = codeOf(item, 'cs')
  const files = useMemo(() => [...FILES[kind].map(([name, part]) => ({ name, content: part ? codeBehind : code })), ...(item.support || [])], [kind, item, code, codeBehind])
  const complete = useRef(null)
  complete.current = { markCompleted, report }
  const running = useRef(null)
  const opened = useRef('')

  useEffect(() => { setActive(0); setRequirements([]); setConsoleRun({ program: null, ended: false, failed: '' }); setOutput('') }, [item])
  const launch = (sources) => {
    running.current?.exit()
    setOutput('')
    const runtime = new MauiRuntime(sources, { hooks: { output: (message, newline) => setOutput((current) => (current + message + (newline ? '\n' : '')).slice(-6000)), pause: (state) => { if (state.exception) { setOutput((current) => `${current}Wyjątek ${state.exception.name}: ${state.exception.message}\n`); setProblems([{ severity: 'error', file: state.frame.file, line: state.node.line, column: 1, message: `${state.exception.name}: ${state.exception.message}` }]) } } } })
    running.current = runtime
    runtime.start()
    setApp(runtime)
  }
  useEffect(() => {
    const timer = setTimeout(() => {
      const found = analyzeProject(files, kind === 'maui' ? mauiDialect : null).problems.filter((entry) => entry.severity === 'error')
      setProblems(found)
      if (kind === 'maui' && !found.length) launch(files)
      if (mode !== 'tasks') return
      const result = kind === 'maui' ? checkApp(files, item.appChecks, 'maui') : checkConsole(files, item.appChecks)
      setRequirements(result)
      complete.current.report?.(item.id, result)
      if (result.every((entry) => entry.ok)) complete.current.markCompleted(item.id)
    }, opened.current === item.id ? 450 : 0)
    opened.current = item.id
    return () => clearTimeout(timer)
  }, [files, item, kind, mode])
  useEffect(() => () => { running.current?.exit(); running.current = null }, [])
  useEffect(() => () => consoleRun.program?.stop?.(), [consoleRun.program])
  useEffect(() => { helpEditor({ files, kind }) }, [files, kind])

  const runConsole = () => {
    setOutput('')
    if (item.runTests) {
      try {
        const { methods, failed, errors } = consoleDriver(files).tests(item.runTests)
        setOutput(methods.map((method) => failed.includes(method) ? `✕ ${method}\n    ${errors.get(method).replace(/^Nieobsłużony wyjątek AssertFailedException: /, '')}\n` : `✓ ${method}\n`).join('') + `\nTesty: ${methods.length}, nieudane: ${failed.length}\n`)
        setConsoleRun({ program: {}, ended: false, failed: '' })
      } catch (error) { setConsoleRun({ program: null, ended: true, failed: error.message }) }
      return
    }
    const program = new ConsoleProgram(files, { slice: 40, onOutput: (text) => setOutput((current) => (current + text).slice(-20000)), onWait: () => setConsoleRun((current) => ({ ...current })) })
    setConsoleRun({ program, ended: false, failed: '' })
    if (program.interp.errors.length) { setConsoleRun({ program, ended: true, failed: program.interp.errors[0].message }); return }
    try { program.start((failed) => setConsoleRun({ program, ended: true, failed })) } catch (error) { setConsoleRun({ program, ended: true, failed: error.message }) }
  }
  const answer = (line) => { setOutput((current) => `${current}${line}\n`); consoleRun.program.answer?.(line) }
  const drag = (event) => {
    event.preventDefault()
    const bounds = panels.current.getBoundingClientRect()
    const move = (next) => setSplit(Math.max(28, Math.min(72, ((next.clientX - bounds.left) / bounds.width) * 100)))
    const stop = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', stop); document.body.classList.remove('lab-dragging') }
    document.body.classList.add('lab-dragging')
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', stop)
  }

  const [name, part, language, ready] = list[Math.min(active, list.length - 1)]
  const value = ready ?? (part ? codeBehind : code)
  const save = (next) => saveCode(item, part, next)
  const starter = ready ?? (part ? item.codeBehind : item.code)
  const here = useMemo(() => problems.find((entry) => entry.file === name) || null, [problems, name])
  const show = (problem) => { setActive(Math.max(0, list.findIndex(([file]) => file === problem.file))); setJump({ ...problem }) }

  return <>
    <LessonBrief {...brief} mode={mode} track={track} item={item} passed={passed} compileError={problems.length ? problems[0].message : ''} />
    <section className={`lab-panels ${kind === 'maui' ? 'mv-panels' : ''}`} ref={panels} style={{ '--lab-split': `${split}%` }}>
      <div className="pane lab-preview">
        <div className="pane-title"><div><strong>{kind === 'maui' ? 'Telefon' : item.runTests ? 'Wyniki testów' : 'Konsola'}</strong></div>{kind === 'maui' ? <div className="lab-devices"><button type="button" onClick={() => launch(files)} disabled={problems.length > 0 && !app}>Uruchom ponownie</button></div> : <button type="button" className="cs-run" onClick={runConsole}>▶ {item.runTests ? 'Uruchom testy' : 'Uruchom'}</button>}</div>
        {mode === 'study' && <details className="lesson-notes" open><summary>Jak to działa</summary><p>{item.explanation}</p><small>{item.hint}</small></details>}
        {kind === 'maui' ? <div className="mv-stage"><Phone rt={app} token={app ? `${item.id}-${app.app.id}` : item.id} /></div> : <Terminal program={consoleRun.program} lines={output} ended={consoleRun.ended} failed={consoleRun.failed} onAnswer={answer} />}
        {kind === 'maui' && output.trim() && <details className="lab-console" open><summary>Dane wyjściowe</summary><div><code>{output}</code></div></details>}
        {mode === 'tasks' && <Requirements list={requirements} />}
      </div>
      <div className="lab-splitter" role="separator" aria-orientation="vertical" aria-label="Podział podglądu i edytora" aria-valuenow={Math.round(split)} tabIndex={0} onPointerDown={drag} onKeyDown={(event) => { const step = { ArrowLeft: -3, ArrowRight: 3 }[event.key]; if (step) setSplit((current) => Math.max(28, Math.min(72, current + step))) }} />
      <div className="pane editor-pane cs-editor-pane">
        <div className="pane-title"><div className="cs-tabs" role="tablist" aria-label="Pliki">{list.map(([file], index) => { const count = problems.filter((entry) => entry.file === file).length; return <button type="button" role="tab" key={file} aria-selected={index === active} onClick={() => setActive(index)}>{file}{count > 0 && <b title="Liczba błędów">{count}</b>}</button> })}</div><div className="editor-actions"><button type="button" onClick={() => save(starter)} disabled={value === starter} title="Przywróć początkowy kod (można cofnąć: Ctrl+Z)" aria-label="Przywróć początkowy kod">↺</button></div></div>
        <CodeEditor readOnly={ready !== undefined} id={`${item.id}-${name}`} language={language} value={value} onChange={save} problem={here} jump={jump?.file === name ? jump : null} autocomplete={autocompleteEnabled} syntax={syntaxEnabled} theme={theme} onCaret={setCaret} />
        {problems.length > 0 && <div className="cs-problems" role="alert">{problems.slice(0, 12).map((problem, index) => <button type="button" key={index} onClick={() => show(problem)}><i aria-hidden="true">✕</i><span>{problem.message}</span><small>{problem.file}, wiersz {problem.line}</small></button>)}</div>}
        <footer className="editor-statusbar"><span>{kind === 'maui' ? '.NET MAUI' : 'C#'}</span><span>Wiersz {caret.line}, kolumna {caret.column}</span></footer>
      </div>
    </section>
  </>
}
