import React, { lazy, Suspense } from 'react'
import { LessonBrief } from '../../components/WorkspaceComponents.jsx'

// Studio z edytorem i symulacją jest duże, więc ładuje się dopiero po wejściu do kursu WPF.
const WpfStudio = lazy(() => import('./WpfStudio.jsx'))

function WpfWorkspace({ mode, item, itemIndex, itemList, categoryTitle, taskDescriptionOpen, setTaskDescriptionOpen, passed, code, updateCode, compileError, compileLoading }) {
  return <>
    <LessonBrief mode={mode} track="wpf" itemIndex={itemIndex} itemList={itemList} categoryTitle={categoryTitle} item={item}
      taskDescriptionOpen={taskDescriptionOpen} setTaskDescriptionOpen={setTaskDescriptionOpen} pythonSources=""
      passed={passed} compileError={compileError} compileLoading={compileLoading} />
    {mode === 'study' && <section className="wpf-lesson-notes"><strong>{item.explanation}</strong><span>✦ {item.hint}</span></section>}
    <Suspense fallback={<div className="wpf-studio-loading" role="status">Wczytywanie WPF Studio…</div>}><WpfStudio item={item} mode={mode} xaml={code} onXamlChange={updateCode} /></Suspense>
  </>
}

export function WpfTasks(props) {
  return <WpfWorkspace {...props} mode="tasks" />
}

export function WpfLessons(props) {
  return <WpfWorkspace {...props} mode="study" />
}
