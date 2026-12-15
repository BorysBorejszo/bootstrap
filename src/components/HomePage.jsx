import React from 'react'
import { SearchButton, SettingsMenu } from './WorkspaceComponents.jsx'
import WrittenExamCard from './inf04/WrittenExamCard.jsx'

export default function HomePage({ paths, chooseTrack, openWritten, openSearch, settings }) {
  return <main className="home-page">
    <div className="home-settings"><SearchButton onClick={openSearch} /><SettingsMenu {...settings} /></div>
    <header className="home-hero">
      <div className="home-eyebrow"><span /> PROGRAMMING STUDY STUDIO</div>
      <h1>Wybierz swoją ścieżkę nauki</h1>
      <p>Wybierz język i wróć do zapisanych ćwiczeń. Każdy kurs zawiera też pełne przygotowanie do egzaminu INF.04.</p>
    </header>
    <WrittenExamCard openWritten={openWritten} />
    <section className="home-course-grid" aria-label="Dostępne ścieżki nauki">
      {paths.map((path) => <article className={`home-course-card home-course-${path.id}`} key={path.id}>
        <div className="home-course-heading"><span className="home-course-icon" aria-hidden="true">{path.icon}</span><h2>{path.name}</h2></div>
        <p>{path.description}</p>
        <div className="home-course-meta"><span>Zadania kursu: {path.done - path.examDone} z {path.taskCount - path.examCount}</span><span>INF.04: {path.examDone} z {path.examCount}</span><span>Lekcje: {path.lessonCount}</span></div>
        <div className="home-progress-track" role="progressbar" aria-label={`Postęp w nauce ${path.name}`} aria-valuemin={0} aria-valuemax={path.taskCount} aria-valuenow={path.done}>
          <span style={{ width: `${path.percent}%` }} />
        </div>
        <button className="home-course-button" onClick={(event) => chooseTrack(path.id, event)}>
          {path.done === path.taskCount ? 'Powtórz materiał' : path.started ? 'Kontynuuj naukę' : 'Rozpocznij naukę'} <span aria-hidden="true">→</span>
        </button>
      </article>)}
    </section>
    <footer className="home-footer">Postęp zapisuje się automatycznie tylko w tej przeglądarce. Kopię pobierzesz w Ustawieniach.</footer>
  </main>
}
