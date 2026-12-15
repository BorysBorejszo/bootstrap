// Samodzielna strona egzaminu pisemnego, bez wchodzenia do kursu.
import React, { lazy, Suspense, useState } from 'react'
import { SettingsMenu } from '../WorkspaceComponents.jsx'
import { writtenExams } from '../../features/inf04/index.js'

const QuizWorkspace = lazy(() => import('./QuizWorkspace.jsx'))
const NAMES = ['Egzamin', 'Powtórka błędów']

export default function WrittenExamPage({ task, completed, markCompleted, settings, goHome, openWritten }) {
  const [description, setDescription] = useState(true)
  const tasks = writtenExams.map((entry) => entry.task)
  return <main className="ide-shell">
    <header className="workspace-bar written-bar"><button type="button" className="sidebar-trigger" onClick={goHome} aria-label="Strona główna"><span aria-hidden="true">←</span> Strona główna</button>
      <nav aria-label="Egzamin pisemny">{tasks.map((entry, index) => <button type="button" key={entry.id} aria-current={entry === task ? 'page' : undefined} onClick={() => { if (entry !== task) openWritten(entry) }}>{NAMES[index]}</button>)}</nav>
      <SettingsMenu {...settings} /></header>
    <Suspense fallback={<div className="workspace-loading" role="status">Wczytywanie…</div>}>
      <QuizWorkspace item={task} itemIndex={tasks.indexOf(task)} itemList={tasks} categoryTitle="INF.04" passed={completed.includes(task.id)} markCompleted={markCompleted} taskDescriptionOpen={description} setTaskDescriptionOpen={setDescription} />
    </Suspense>
  </main>
}
