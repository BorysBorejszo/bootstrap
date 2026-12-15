import React, { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { LessonBrief, Requirements } from '../../components/WorkspaceComponents.jsx'

// Studio z edytorem i symulacją jest duże, więc ładuje się dopiero po wejściu do kursu WPF.
const WpfStudio = lazy(() => import('./WpfStudio.jsx'))

function WpfWorkspace({ mode, item, code, updateCode, passed, markCompleted, report, autocompleteEnabled, ...brief }) {
  const [csharp, setCsharp] = useState({ id: '', code: '' })
  // Zadania INF.04 sprawdza uruchomione okno, a nie sam zapis XAML.
  const [checked, setChecked] = useState({ id: '', list: [] })
  const live = mode === 'tasks' && Boolean(item.appChecks)
  const codeBehind = csharp.id === item.id ? csharp.code : null
  useEffect(() => {
    if (!live || codeBehind === null) return undefined
    let alive = true
    const timer = setTimeout(async () => { const { checkApp } = await import('../maui/harness.js'); if (alive) setChecked({ id: item.id, list: checkApp([{ name: 'MainWindow.xaml', content: code }, { name: 'MainWindow.xaml.cs', content: codeBehind }], item.appChecks, 'wpf') }) }, 500)
    return () => { alive = false; clearTimeout(timer) }
  }, [live, item, code, codeBehind])
  const written = useMemo(() => mode === 'tasks' && !item.appChecks ? item.requirements(code, csharp.id === item.id ? csharp.code : '').map(([label, ok]) => ({ label, ok: Boolean(ok) })) : [], [mode, item, code, csharp])
  const requirements = useMemo(() => live ? checked.id === item.id ? checked.list : [] : written, [live, checked, item, written])
  useEffect(() => { if (requirements.length) report?.(item.id, requirements) }, [requirements, item.id, report])
  const ready = requirements.length > 0 && requirements.every((entry) => entry.ok)
  useEffect(() => { if (ready) markCompleted(item.id) }, [ready, item.id, markCompleted])
  return <>
    <LessonBrief {...brief} mode={mode} track="wpf" item={item} passed={passed} />
    {mode === 'study' ? <section className="wpf-lesson-notes"><strong>{item.explanation}</strong><span>{item.hint}</span></section> : <Requirements list={requirements} />}
    <Suspense fallback={<div className="workspace-loading" role="status">Wczytywanie WPF Studio…</div>}><WpfStudio item={item} mode={mode} xaml={code} onXamlChange={updateCode} onCodeBehindChange={setCsharp} autocomplete={autocompleteEnabled} /></Suspense>
  </>
}

export function WpfTasks(props) {
  return <WpfWorkspace {...props} mode="tasks" />
}

export function WpfLessons(props) {
  return <WpfWorkspace {...props} mode="study" />
}
