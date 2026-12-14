import React from 'react'
import { LessonBrief } from '../../components/WorkspaceComponents.jsx'
import WpfStudio from './WpfStudio.jsx'

function WpfWorkspace({ mode, item, itemIndex, itemList, categoryTitle, taskDescriptionOpen, setTaskDescriptionOpen, passed, code, updateCode, compileError, compileLoading }) {
  return <>
    <LessonBrief mode={mode} track="wpf" itemIndex={itemIndex} itemList={itemList} categoryTitle={categoryTitle} item={item}
      taskDescriptionOpen={taskDescriptionOpen} setTaskDescriptionOpen={setTaskDescriptionOpen} pythonSources=""
      passed={passed} compileError={compileError} compileLoading={compileLoading} />
    {mode === 'study' && <section className="wpf-lesson-notes"><strong>{item.explanation}</strong><span>✦ {item.hint}</span></section>}
    <WpfStudio item={item} mode={mode} xaml={code} onXamlChange={updateCode} />
  </>
}

export function WpfTasks(props) {
  return <WpfWorkspace {...props} mode="tasks" />
}

export function WpfLessons(props) {
  return <WpfWorkspace {...props} mode="study" />
}
