import React, { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { LessonBrief, Requirements } from '../../components/WorkspaceComponents.jsx'

// Środowisko z edytorem i emulatorem jest duże, więc ładuje się dopiero po wejściu do kursu Android.
const AndroidStudio = lazy(() => import('./AndroidStudio.jsx'))

export default function AndroidWorkspace({ mode, item, code, updateCode, passed, markCompleted, report, autocompleteEnabled, ...brief }) {
  const [files, setFiles] = useState(null)
  const [checked, setChecked] = useState([])
  const tasks = mode === 'tasks'
  const receive = useCallback((list) => setFiles(list), [])
  // Sprawdzenie uruchamia aplikację w tle i obsługuje jej widoki.
  useEffect(() => {
    if (!tasks || !files) return undefined
    let alive = true
    const timer = setTimeout(async () => { const { checkApp } = await import('./harness.js'); if (alive) setChecked(checkApp(files, item.appChecks)) }, 600)
    return () => { alive = false; clearTimeout(timer) }
  }, [tasks, files, item])
  useEffect(() => { if (checked.length) report?.(item.id, checked) }, [checked, item.id, report])
  const ready = checked.length > 0 && checked.every((entry) => entry.ok)
  useEffect(() => { if (ready) markCompleted(item.id) }, [ready, item.id, markCompleted])
  return <>
    <LessonBrief {...brief} mode={mode} track="android" item={item} passed={passed} />
    {tasks ? <Requirements list={checked} /> : <section className="wpf-lesson-notes"><strong>{item.explanation}</strong>{item.steps && <ol>{item.steps.map((step) => <li key={step}>{step}</li>)}</ol>}<span>{item.hint}</span></section>}
    <Suspense fallback={<div className="workspace-loading" role="status">Wczytywanie środowiska Android…</div>}><AndroidStudio item={item} code={code} updateCode={updateCode} onFiles={receive} autocomplete={autocompleteEnabled} /></Suspense>
  </>
}
