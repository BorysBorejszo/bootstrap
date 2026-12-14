import React from 'react'

export default function HomePage({ paths, chooseTrack }) {
  return <main className="home-page">
    <header className="home-hero">
      <div className="home-eyebrow"><span /> PROGRAMMING STUDY STUDIO</div>
      <h1>Wybierz swoją ścieżkę nauki</h1>
      <p>Wybierz język, wróć do zapisanych ćwiczeń i rozwijaj umiejętności we własnym tempie.</p>
    </header>
    <section className="home-course-grid" aria-label="Dostępne ścieżki nauki">
      {paths.map((path) => <article className={`home-course-card home-course-${path.id}`} key={path.id}>
        <div className="home-course-heading">
          <span className="home-course-icon" aria-hidden="true">{path.icon}</span>
          <span className="home-course-kicker">ŚCIEŻKA PROGRAMOWANIA</span>
        </div>
        <h2>{path.name}</h2>
        <p>{path.description}</p>
        <div className="home-course-meta"><span>{path.taskCount} zadań</span><span>{path.done} ukończonych</span></div>
        <div className="home-progress-track" role="progressbar" aria-label={`Postęp w nauce ${path.name}`} aria-valuemin={0} aria-valuemax={path.taskCount} aria-valuenow={path.done}>
          <span style={{ width: `${path.percent}%` }} />
        </div>
        <button className="home-course-button" onClick={(event) => chooseTrack(path.id, event)}>
          {path.done ? 'Kontynuuj naukę' : 'Rozpocznij naukę'} <span aria-hidden="true">→</span>
        </button>
      </article>)}
    </section>
    <footer className="home-footer">Twój postęp zapisuje się automatycznie w tej przeglądarce.</footer>
  </main>
}
