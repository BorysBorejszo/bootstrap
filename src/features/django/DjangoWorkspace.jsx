import React, { lazy, Suspense } from 'react'

// Edytor i Python są duże, więc ładują się dopiero po wejściu do kursu Django.
const DjangoStudio = lazy(() => import('./DjangoStudio.jsx'))

function DjangoWorkspace(props) {
  return <Suspense fallback={<div className="wpf-studio-loading" role="status">Wczytywanie środowiska Django…</div>}><DjangoStudio key={props.item.id} {...props} /></Suspense>
}

export function DjangoTasks(props) {
  return <DjangoWorkspace {...props} mode="tasks" />
}

export function DjangoLessons(props) {
  return <DjangoWorkspace {...props} mode="study" />
}
