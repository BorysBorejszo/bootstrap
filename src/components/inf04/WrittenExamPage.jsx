// Część pisemna bez wchodzenia do kursu: egzamin, powtórki, fiszki, ściągi, raport i plan.
import React, { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { SearchButton, SettingsMenu } from '../WorkspaceComponents.jsx'
import { writtenExams } from '../../features/inf04/index.js'

const QuizWorkspace = lazy(() => import('./QuizWorkspace.jsx'))
const StudyPage = lazy(() => import('./StudyPages.jsx'))

export default function WrittenExamPage({ task, start, completed, markCompleted, settings, goHome, openWritten, open, openSearch }) {
  const [description, setDescription] = useState(true)
  const active = useRef(null)
  useEffect(() => { active.current?.scrollIntoView({ block: 'nearest', inline: 'center' }) }, [task])
  const tasks = writtenExams.map((entry) => entry.task).filter((entry) => !entry.page)
  return <main className="ide-shell">
    <header className="workspace-bar written-bar"><button type="button" className="sidebar-trigger" onClick={goHome} aria-label="Strona główna"><span aria-hidden="true">←</span> Strona główna</button>
      <nav aria-label="Egzamin pisemny">{writtenExams.map((entry) => <button type="button" key={entry.path} ref={entry.task === task ? active : undefined} aria-current={entry.task === task ? 'page' : undefined} onClick={() => { if (entry.task !== task) openWritten(entry.task) }}>{entry.tab}</button>)}</nav>
      <SearchButton onClick={openSearch} /><SettingsMenu {...settings} /></header>
    <Suspense fallback={<div className="workspace-loading" role="status">Wczytywanie…</div>}>
      {task.page ? <StudyPage task={task} start={start} completed={completed} open={open} openWritten={openWritten} />
        : <QuizWorkspace item={task} itemIndex={tasks.indexOf(task)} itemList={tasks} categoryTitle="INF.04" passed={completed.includes(task.id)} markCompleted={markCompleted} taskDescriptionOpen={description} setTaskDescriptionOpen={setDescription} />}
    </Suspense>
  </main>
}
